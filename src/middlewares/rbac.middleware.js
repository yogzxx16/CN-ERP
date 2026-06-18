import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../constants/roles.js';

export const authorize = (...requiredPermissions) => (req, _res, next) => {
    if (req.user?.role === ROLES.SUPER_ADMIN) return next();

    const userPermissions = new Set(req.user?.permissions ?? []);
    const hasAll = requiredPermissions.every((p) => userPermissions.has(p));

    if (!hasAll) throw ApiError.forbidden();

    next();
};