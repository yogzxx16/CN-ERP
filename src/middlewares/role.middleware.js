import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../constants/roles.js';

export const hasRole = (...allowedRoles) => (req, _res, next) => {
    if (!req.user?.role) throw ApiError.unauthorized();

    if (!allowedRoles.includes(req.user.role)) throw ApiError.forbidden();

    next();
};

export const isSuperAdmin = (req, _res, next) => {
    if (req.user?.role !== ROLES.SUPER_ADMIN) throw ApiError.forbidden();
    next();
};