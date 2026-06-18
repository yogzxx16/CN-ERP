import express from 'express';

import departmentController from '../controllers/departmentController.js';
import departmentValidator from '../validators/departmentValidator.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';

const router = express.Router();

router.use(authenticate);

router.post(
    '/',
    authorize('dept:create'),
    departmentValidator.validateCreate,
    departmentController.create
);

router.get(
    '/',
    authorize('dept:read'),
    departmentValidator.validateListQuery,
    departmentController.getAll
);

router.get(
    '/:deptId',
    authorize('dept:read'),
    departmentValidator.validateIdParam,
    departmentController.getById
);

router.put(
    '/:deptId',
    authorize('dept:update'),
    departmentValidator.validateUpdate,
    departmentController.update
);

router.delete(
    '/:deptId',
    authorize('dept:delete'),
    departmentValidator.validateIdParam,
    departmentController.delete
);

export default router;