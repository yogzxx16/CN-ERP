import { body, validationResult } from 'express-validator';

/**
 * Intercepts express-validator results and formats them
 * according to the enterprise Standard Error Response Format.
 */
const formatValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const details = errors.array().map(err => ({
            field: err.path || err.param,
            issue: err.msg
        }));

        return res.status(400).json({
            success: false,
            error: {
                code: 'VALIDATION_FAILED',
                message: 'The payload contains invalid parameters.',
                details
            },
            timestamp: new Date().toISOString()
        });
    }

    next();
};

class AuthValidator {
    get validateLogin() {
        return [
            body('email')
                .trim()
                .notEmpty().withMessage('Email is required.')
                .isEmail().withMessage('Please provide a valid email address.')
                .normalizeEmail(),

            body('password')
                .trim()
                .notEmpty().withMessage('Password is required.')
                .isString().withMessage('Password must be a string.'),

            formatValidationErrors
        ];
    }
}

export default new AuthValidator();