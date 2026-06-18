export const PERMISSIONS = Object.freeze({
    // Department
    DEPT_CREATE: 'dept:create',
    DEPT_READ: 'dept:read',
    DEPT_UPDATE: 'dept:update',
    DEPT_DELETE: 'dept:delete',

    // Role
    ROLE_CREATE: 'role:create',
    ROLE_READ: 'role:read',
    ROLE_UPDATE: 'role:update',
    ROLE_DELETE: 'role:delete',

    // Profile
    PROFILE_CREATE: 'profile:create',
    PROFILE_READ_ALL: 'profile:read-all',
    PROFILE_READ_SELF: 'profile:read-self',
    PROFILE_UPDATE_ALL: 'profile:update-all',
    PROFILE_UPDATE_SELF: 'profile:update-self',
    PROFILE_DELETE: 'profile:delete',

    // Project
    PROJECT_CREATE: 'project:create',
    PROJECT_READ_ALL: 'project:read-all',
    PROJECT_READ_ASSIGNED: 'project:read-assigned',
    PROJECT_UPDATE: 'project:update',
    PROJECT_DELETE: 'project:delete',

    // Task
    TASK_CREATE: 'task:create',
    TASK_READ_ALL: 'task:read-all',
    TASK_READ_ASSIGNED: 'task:read-assigned',
    TASK_UPDATE_STATUS: 'task:update-status',
    TASK_DELETE: 'task:delete',

    // Salary
    SALARY_CREATE: 'salary:create',
    SALARY_READ_ALL: 'salary:read-all',
    SALARY_READ_SELF: 'salary:read-self',
    SALARY_DELETE: 'salary:delete',

    // Leave
    LEAVE_REQUEST: 'leave:request',
    LEAVE_READ_ALL: 'leave:read-all',
    LEAVE_READ_ASSIGNED: 'leave:read-assigned',
    LEAVE_APPROVE: 'leave:approve',

    // Support
    TICKET_CREATE: 'ticket:create',
    TICKET_READ_ALL: 'ticket:read-all',
    TICKET_READ_SELF: 'ticket:read-self',
    TICKET_UPDATE: 'ticket:update',
    TICKET_RESOLVE: 'ticket:resolve',

    // Announcements
    ANNOUNCEMENT_CREATE: 'announcement:create',
    ANNOUNCEMENT_READ: 'announcement:read',
    ANNOUNCEMENT_DELETE: 'announcement:delete',
});