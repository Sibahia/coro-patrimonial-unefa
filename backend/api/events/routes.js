import { Router } from 'express';
import ctrl from './controller.js';
import { requireAuth, requireRole, optionalAuth } from '../../middlewares/auth.middleware.js';
import { validateBody, validateId, eventSchema } from '../../middlewares/validators.js';

const router = Router();
const editor = [requireAuth, requireRole('editor', 'admin', 'guide')];

router.get('/', optionalAuth, ctrl.list);
router.get('/:id', optionalAuth, validateId, ctrl.getById);
router.post('/', ...editor, validateBody(eventSchema), ctrl.create);
router.put('/:id', ...editor, validateId, validateBody(eventSchema), ctrl.update);
router.delete('/:id', requireAuth, requireRole('editor', 'admin'), validateId, ctrl.remove);

export default router;
