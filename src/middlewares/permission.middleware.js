import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../constants/roles.js';

export const hasPermission = (...requiredPermissions) => (req, _res, next) => {
    if (req.user?.role === ROLES.SUPER_ADMIN) return next();

    const userPermissions = new Set(req.user?.permissions ?? []);
    const hasAll = requiredPermissions.every((p) => userPermissions.has(p));

    if (!hasAll) throw ApiError.forbidden();

    next();
};

export const hasAnyPermission = (...requiredPermissions) => (req, _res, next) => {
    if (req.user?.role === ROLES.SUPER_ADMIN) return next();

    const userPermissions = new Set(req.user?.permissions ?? []);
    const hasAny = requiredPermissions.some((p) => userPermissions.has(p));

    if (!hasAny) throw ApiError.forbidden();

    next();
};