import { Router } from 'express';
import * as ctrl from './controller.js';
import { requireAuth, optionalAuth } from '../../middlewares/auth.middleware.js';
import { validateBody } from '../../middlewares/validate.js';
import { guideChatSchema } from '../../validators/guide.js';

const router = Router();

router.post('/chat', optionalAuth, validateBody(guideChatSchema), ctrl.chat);
router.get('/sessions', requireAuth, ctrl.listSessions);
router.get('/sessions/:sessionId', optionalAuth, ctrl.getSession);
router.delete('/sessions/:sessionId', requireAuth, ctrl.deleteSession);

export default router;
