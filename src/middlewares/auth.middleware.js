import { tokenManager } from '../auth/tokenManager.js';
import { isAccessTokenBlocklisted } from '../auth/tokenHelpers.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
        throw ApiError.unauthorized('Authorization header missing or malformed.');
    }

    const token = authHeader.split(' ')[1];

    const blocklisted = await isAccessTokenBlocklisted(token);
    if (blocklisted) throw ApiError.unauthorized('Access token has been invalidated.');

    const decoded = tokenManager.verifyAccessToken(token);

    req.user = {
        id: decoded.sub,
        role: decoded.role,
        permissions: decoded.permissions ?? [],
    };

    next();
});