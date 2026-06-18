export class ApiError extends Error {
    constructor(statusCode, message, code, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        if (details) this.details = details;
    }

    static badRequest(message, details = null) {
        return new ApiError(400, message, 'BAD_REQUEST', details);
    }

    static unauthorized(message = 'Authentication required.') {
        return new ApiError(401, message, 'UNAUTHORIZED');
    }

    static forbidden(message = 'Access denied.') {
        return new ApiError(403, message, 'FORBIDDEN');
    }

    static notFound(message = 'Resource not found.') {
        return new ApiError(404, message, 'NOT_FOUND');
    }

    static conflict(message) {
        return new ApiError(409, message, 'CONFLICT');
    }

    static validationFailed(details) {
        return new ApiError(400, 'The payload contains invalid parameters.', 'VALIDATION_FAILED', details);
    }

    static internal(message = 'An unexpected error occurred.') {
        return new ApiError(500, message, 'INTERNAL_SERVER_ERROR');
    }
}