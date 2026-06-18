import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../constants/roles.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const verifySelfOrRole = (...allowedRoles) =>
    asyncHandler(async (req, _res, next) => {
        if (req.user?.role === ROLES.SUPER_ADMIN) return next();

        const isSelf = req.params.employeeId === req.user.id ||
            req.params.userId === req.user.id;

        const hasRole = allowedRoles.includes(req.user.role);

        if (!isSelf && !hasRole) throw ApiError.forbidden();

        next();
    });

export const verifyResourceOwnership = (getOwnerId) =>
    asyncHandler(async (req, _res, next) => {
        if (req.user?.role === ROLES.SUPER_ADMIN) return next();

        const ownerId = await getOwnerId(req);

        if (!ownerId) throw ApiError.notFound();

        if (ownerId.toString() !== req.user.id) throw ApiError.forbidden();

        next();
    });

export const verifyManagerHierarchy = (getSubjectManagerId) =>
    asyncHandler(async (req, _res, next) => {
        if (req.user?.role === ROLES.SUPER_ADMIN) return next();

        const managerId = await getSubjectManagerId(req);

        if (!managerId) throw ApiError.notFound();

        if (managerId.toString() !== req.user.id) throw ApiError.forbidden();

        next();
    });