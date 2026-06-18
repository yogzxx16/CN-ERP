import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export const tokenManager = {
    signAccessToken(payload) {
        return jwt.sign(payload, env.jwt.accessSecret, {
            expiresIn: env.jwt.accessExpiry,
        });
    },

    signRefreshToken(payload) {
        return jwt.sign(payload, env.jwt.refreshSecret, {
            expiresIn: env.jwt.refreshExpiry,
        });
    },

    verifyAccessToken(token) {
        try {
            return jwt.verify(token, env.jwt.accessSecret);
        } catch (err) {
            if (err.name === 'TokenExpiredError') throw ApiError.unauthorized('Access token expired.');
            throw ApiError.unauthorized('Invalid access token.');
        }
    },

    verifyRefreshToken(token) {
        try {
            return jwt.verify(token, env.jwt.refreshSecret);
        } catch (err) {
            if (err.name === 'TokenExpiredError') throw ApiError.unauthorized('Refresh token expired.');
            throw ApiError.unauthorized('Invalid refresh token.');
        }
    },

    decodeToken(token) {
        return jwt.decode(token);
    },
};