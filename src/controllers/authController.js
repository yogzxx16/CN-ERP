import authService from '../services/authService.js';
import { ApiError } from '../utils/ApiError.js';

const REFRESH_COOKIE_NAME = 'refreshToken';
const REFRESH_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
};

class AuthController {
    /**
     * Authenticates user, sets refresh cookie, and returns access token
     * Route: POST /api/v1/auth/login
     */
    async login(req, res, next) {
        try {
            const { email, password } = req.body;

            const clientMetadata = {
                ipAddress: req.ip || req.connection.remoteAddress,
                device: req.headers['user-agent'] || 'Unknown Device'
            };

            const { user, accessToken, refreshToken } = await authService.login(
                email,
                password,
                clientMetadata
            );

            // Set HTTP-only, secure cookie for the refresh token
            res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);

            return res.status(200).json({
                success: true,
                message: 'Authentication successful.',
                data: {
                    user,
                    accessToken
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Rotates refresh token, sets new cookie, and returns new access token
     * Route: POST /api/v1/auth/refresh
     */
    async refresh(req, res, next) {
        try {
            const oldRefreshToken = req.cookies[REFRESH_COOKIE_NAME];

            if (!oldRefreshToken) {
                throw new ApiError(401, 'Refresh token missing.', 'TOKEN_MISSING');
            }

            const clientMetadata = {
                ipAddress: req.ip || req.connection.remoteAddress,
                device: req.headers['user-agent'] || 'Unknown Device'
            };

            const { accessToken, refreshToken } = await authService.refreshAccessToken(
                oldRefreshToken,
                clientMetadata
            );

            // Rotate cookie with new refresh token
            res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);

            return res.status(200).json({
                success: true,
                message: 'Token refreshed successfully.',
                data: {
                    accessToken
                }
            });
        } catch (error) {
            // If refresh fails, clear the invalid cookie
            res.clearCookie(REFRESH_COOKIE_NAME, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'Strict'
            });
            next(error);
        }
    }

    /**
     * Clears refresh cookie, blocks access token, and terminates session
     * Route: POST /api/v1/auth/logout
     */
    async logout(req, res, next) {
        try {
            const userId = req.user?.sub || req.user?.id; // Assuming authMiddleware sets req.user
            const authHeader = req.headers.authorization;
            const accessToken = authHeader ? authHeader.split(' ')[1] : null;
            const refreshToken = req.cookies[REFRESH_COOKIE_NAME];

            if (userId) {
                await authService.logout(userId, accessToken, refreshToken);
            }

            res.clearCookie(REFRESH_COOKIE_NAME, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'Strict'
            });

            return res.status(200).json({
                success: true,
                message: 'Logged out successfully.',
                data: {}
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new AuthController();