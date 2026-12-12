import { Router } from 'express';
import * as ctrl from './controller.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { authLimiter } from '../../middlewares/rateLimit.js';
import { validateBody } from '../../middlewares/validate.js';
import { loginSchema, registerSchema } from '../../validators/auth.js';

const router = Router();

router.post(
  '/register',
  requireAuth,
  requireRole('admin'),
  validateBody(registerSchema),
  ctrl.register
);
router.post('/login', authLimiter, validateBody(loginSchema), ctrl.login);
router.post('/refresh', authLimiter, ctrl.refresh);
router.post('/logout', requireAuth, ctrl.logout);
router.get('/me', requireAuth, ctrl.me);

export default router;
