import { Router } from 'express';
import { register, login, refresh, logout, me } from './controller.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { authLimiter } from '../../middlewares/rateLimit.js';
import { validateBody, registerSchema, loginSchema } from '../../middlewares/validators.js';

const router = Router();

router.post('/register', requireAuth, requireRole('admin'), validateBody(registerSchema), register);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, me);

export default router;
