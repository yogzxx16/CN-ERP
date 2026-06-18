import { v4 as uuidv4 } from 'uuid';
import { tokenManager } from './tokenManager.js';
import redisClient from '../cache/redis/redisClient.js';
import { env } from '../config/env.js';

const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;
const SESSION_PREFIX = 'session';
const BLOCKLIST_PREFIX = 'blocklist';

export const generateTokenPair = async (user) => {
    const jti = uuidv4();

    const accessPayload = {
        sub: user._id.toString(),
        role: user.role.name,
        permissions: user.role.permissions,
    };

    const refreshPayload = {
        sub: user._id.toString(),
        jti,
    };

    const accessToken = tokenManager.signAccessToken(accessPayload);
    const refreshToken = tokenManager.signRefreshToken(refreshPayload);

    await redisClient.setex(
        `${SESSION_PREFIX}:${user._id}:${jti}`,
        REFRESH_TOKEN_TTL_SECONDS,
        JSON.stringify({ userId: user._id.toString(), jti })
    );

    return { accessToken, refreshToken, jti };
};

export const revokeRefreshToken = async (userId, jti) => {
    await redisClient.del(`${SESSION_PREFIX}:${userId}:${jti}`);
};

export const blocklistAccessToken = async (token) => {
    const decoded = tokenManager.decodeToken(token);
    if (!decoded?.exp) return;

    const ttl = decoded.exp - Math.floor(Date.now() / 1000);
    if (ttl > 0) {
        await redisClient.setex(`${BLOCKLIST_PREFIX}:${token}`, ttl, '1');
    }
};

export const isAccessTokenBlocklisted = async (token) => {
    const result = await redisClient.get(`${BLOCKLIST_PREFIX}:${token}`);
    return result !== null;
};

export const isRefreshTokenValid = async (userId, jti) => {
    const result = await redisClient.get(`${SESSION_PREFIX}:${userId}:${jti}`);
    return result !== null;
};

export const revokeAllUserSessions = async (userId) => {
    const pattern = `${SESSION_PREFIX}:${userId}:*`;
    let cursor = '0';

    do {
        const [nextCursor, keys] = await redisClient.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = nextCursor;
        if (keys.length) await redisClient.del(...keys);
    } while (cursor !== '0');
};

export const setRefreshTokenCookie = (res, refreshToken) => {
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: env.nodeEnv === 'production',
        sameSite: 'Strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
};

export const clearRefreshTokenCookie = (res) => {
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: env.nodeEnv === 'production',
        sameSite: 'Strict',
    });
};