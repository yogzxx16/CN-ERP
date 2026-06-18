import logger from '../config/logger.js';
import { env } from '../config/env.js';

export const errorMiddleware = (err, _req, res, _next) => {
    const status = err.statusCode || 500;
    const code = err.code || 'INTERNAL_SERVER_ERROR';
    const message = err.message || 'An unexpected error occurred.';

    if (status >= 500) {
        logger.error(err);
    }

    const payload = {
        success: false,
        error: {
            code,
            message: env.nodeEnv === 'production' && status === 500
                ? 'An unexpected error occurred.'
                : message,
            ...(err.details ? { details: err.details } : {}),
        },
        timestamp: new Date().toISOString(),
    };

    res.status(status).json(payload);
};