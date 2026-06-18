import { Router } from 'express';

import authController from '../controllers/authController.js';
import authValidator from '../validators/authValidator.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.post(
    '/login',
    authValidator.validateLogin,
    authController.login
);

router.post(
    '/refresh',
    authController.refresh
);

router.post(
    '/logout',
    authenticate,
    authController.logout
);

export default router;