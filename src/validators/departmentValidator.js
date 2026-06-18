import { body, param, query, validationResult } from 'express-validator';

const formatValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: {
                code: 'VALIDATION_FAILED',
                message: 'The payload contains invalid parameters.',
                details: errors.array().map(err => ({ field: err.path || err.param, issue: err.msg }))
            },
            timestamp: new Date().toISOString()
        });
    }

    next();
};

class DepartmentValidator {
    get validateCreate() {
        return [
            body('name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 100 }),
            body('code').trim().notEmpty().withMessage('Code is required.').isUppercase().isLength({ min: 2, max: 15 }),
            body('supervisor').optional({ checkFalsy: true }).isMongoId().withMessage('Invalid Supervisor ID.'),
            body('status').optional().isIn(['active', 'inactive']),
            formatValidationErrors
        ];
    }

    get validateUpdate() {
        return [
            param('deptId').isMongoId().withMessage('Invalid department ID.'),
            body('name').optional().trim().notEmpty().isLength({ max: 100 }),
            body('code').optional().trim().notEmpty().isUppercase().isLength({ min: 2, max: 15 }),
            body('supervisor').optional({ checkFalsy: true }).isMongoId(),
            body('status').optional().isIn(['active', 'inactive']),
            formatValidationErrors
        ];
    }

    get validateIdParam() {
        return [param('deptId').isMongoId().withMessage('Invalid department ID.'), formatValidationErrors];
    }

    get validateListQuery() {
        return [
            query('page').optional().isInt({ min: 1 }),
            query('limit').optional().isInt({ min: 1, max: 100 }),
            query('sort').optional().isString(),
            query('search').optional().isString(),
            formatValidationErrors
        ];
    }
}

export default new DepartmentValidator();