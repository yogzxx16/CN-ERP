import { permissionMap } from './permissionMap.js';
import { ROLES } from '../constants/roles.js';

export const rbacEngine = {
    getPermissions(roleName) {
        return permissionMap[roleName] ?? [];
    },

    hasPermission(roleName, permission) {
        if (roleName === ROLES.SUPER_ADMIN) return true;
        return (permissionMap[roleName] ?? []).includes(permission);
    },

    hasAllPermissions(roleName, permissions) {
        if (roleName === ROLES.SUPER_ADMIN) return true;
        const rolePermissions = new Set(permissionMap[roleName] ?? []);
        return permissions.every((p) => rolePermissions.has(p));
    },

    hasAnyPermission(roleName, permissions) {
        if (roleName === ROLES.SUPER_ADMIN) return true;
        const rolePermissions = new Set(permissionMap[roleName] ?? []);
        return permissions.some((p) => rolePermissions.has(p));
    },
};