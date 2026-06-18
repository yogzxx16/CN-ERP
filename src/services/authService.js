import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

import User from '../models/User.js';
import redisClient from '../cache/redis/redisClient.js';
import { ApiError } from '../utils/ApiError.js';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const ACCESS_EXPIRES_IN = '15m';
const REFRESH_EXPIRES_IN = '7d';
const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days in seconds

/**
 * Helper to generate an Access Token and a Refresh Token
 * @param {Object} user - User document with populated role
 * @returns {Object} { accessToken, refreshToken, jti }
 */
const generateTokens = (user) => {
    const jti = crypto.randomUUID();

    // Architecture Spec: Payload stores sub, role, permissions
    const accessPayload = {
        sub: user._id.toString(),
        role: user.role?.name || 'Employee',
        permissions: user.role?.permissions || []
    };

    const accessToken = jwt.sign(accessPayload, ACCESS_SECRET, {
        expiresIn: ACCESS_EXPIRES_IN,
    });

    const refreshToken = jwt.sign({ sub: user._id.toString() }, REFRESH_SECRET, {
        expiresIn: REFRESH_EXPIRES_IN,
        jwtid: jti,
    });

    return { accessToken, refreshToken, jti };
};

/**
 * Helper to calculate remaining TTL of an access token
 * @param {string} token - JWT Access Token
 * @returns {number} Remaining time to live in seconds
 */
const getRemainingTTL = (token) => {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) return 0;

    const currentTime = Math.floor(Date.now() / 1000);
    const remainingTime = decoded.exp - currentTime;
    return remainingTime > 0 ? remainingTime : 0;
};

class AuthService {
    /**
     * Authenticate user and issue tokens
     * @param {string} email 
     * @param {string} password 
     * @param {Object} clientMetadata - IP address and device string for session tracking
     * @returns {Object} { user, accessToken, refreshToken }
     */
    async login(email, password, clientMetadata = {}) {
        // 1. Find User
        const user = await User.findOne({ email })
            .select('+password')
            .populate('role');

        console.log("========== LOGIN DEBUG ==========");
        console.log("EMAIL RECEIVED:", email);
        console.log("USER FOUND:", user);
        console.log("================================");

        if (!user) {
            throw new ApiError(
                'Invalid credentials.',
                401,
                'AUTHENTICATION_FAILED'
            );
        }

        if (user.isDeleted) {
            throw new ApiError('Account disabled or deleted.', 403, 'ACCOUNT_DISABLED');
        }



        // 2. Verify Password
        const isMatch = await bcrypt.compare(password, user.password);
        console.log("PASSWORD HASH:", user.password);
        console.log("PASSWORD MATCH:", isMatch);
        if (!isMatch) {
            throw new ApiError('Invalid credentials.', 401, 'AUTHENTICATION_FAILED');
        }

        // 3. Generate Tokens
        const { accessToken, refreshToken, jti } = generateTokens(user);

        // 4. Track Session in Redis
        const sessionKey = `session:${user._id.toString()}:${jti}`;
        const sessionData = JSON.stringify({
            ipAddress: clientMetadata.ipAddress,
            device: clientMetadata.device,
            createdAt: new Date().toISOString()
        });

        await redisClient.set(sessionKey, sessionData, 'EX', REFRESH_TTL_SECONDS);

        // Remove sensitive data before returning
        const userObject = user.toObject();
        delete userObject.password;

        return {
            user: userObject,
            accessToken,
            refreshToken
        };
    }

    /**
     * Rotate refresh token and issue new access token
     * @param {string} oldRefreshToken 
     * @param {Object} clientMetadata 
     * @returns {Object} { accessToken, refreshToken }
     */
    async refreshAccessToken(oldRefreshToken, clientMetadata = {}) {
        let decoded;

        // 1. Verify Refresh Token Signature
        try {
            decoded = jwt.verify(oldRefreshToken, REFRESH_SECRET);
        } catch (error) {
            throw new ApiError('Invalid or expired refresh token.', 401, 'TOKEN_EXPIRED');
        }

        const userId = decoded.sub;
        const oldJti = decoded.jti;
        const sessionKey = `session:${userId}:${oldJti}`;

        // 2. Validate Session in Redis
        const sessionExists = await redisClient.get(sessionKey);

        if (!sessionExists) {
            // POSSIBLE REPLAY ATTACK: Token is valid cryptographically but not in Redis.
            // Strategy: Invalidate ALL active sessions for this user.
            const userSessionKeys = await redisClient.keys(`session:${userId}:*`);
            if (userSessionKeys.length > 0) {
                await redisClient.del(...userSessionKeys);
            }
            throw new ApiError('Session hijacked or already terminated. Please log in again.', 401, 'SESSION_INVALIDATED');
        }

        // 3. Delete Old Session (Token Rotation)
        await redisClient.del(sessionKey);

        // 4. Issue New Tokens
        const user = await User.findById(userId).populate('role');
        if (!user || user.isDeleted) {
            throw new ApiError('User no longer exists or is disabled.', 403, 'ACCOUNT_DISABLED');
        }

        const { accessToken, refreshToken, jti: newJti } = generateTokens(user);

        // 5. Store New Session in Redis
        const newSessionKey = `session:${userId}:${newJti}`;
        const sessionData = JSON.stringify({
            ipAddress: clientMetadata.ipAddress,
            device: clientMetadata.device,
            createdAt: new Date().toISOString()
        });

        await redisClient.set(newSessionKey, sessionData, 'EX', REFRESH_TTL_SECONDS);

        return { accessToken, refreshToken };
    }

    /**
     * Log out user, invalidate refresh session, blocklist access token
     * @param {string} userId 
     * @param {string} accessToken 
     * @param {string} refreshToken 
     */
    async logout(userId, accessToken, refreshToken) {
        // 1. Invalidate Refresh Token in Redis
        if (refreshToken) {
            try {
                const decodedRefresh = jwt.decode(refreshToken);
                if (decodedRefresh && decodedRefresh.jti) {
                    const sessionKey = `session:${userId}:${decodedRefresh.jti}`;
                    await redisClient.del(sessionKey);
                }
            } catch (error) {
                // Fail silently on decode errors during logout
            }
        }

        // 2. Blocklist current Access Token
        if (accessToken) {
            const remainingTTL = getRemainingTTL(accessToken);
            if (remainingTTL > 0) {
                const blocklistKey = `blocklist:${accessToken}`;
                await redisClient.set(blocklistKey, 'revoked', 'EX', remainingTTL);
            }
        }

        return { success: true };
    }
}

export default new AuthService();