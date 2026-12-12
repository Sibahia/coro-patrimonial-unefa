import { Router } from 'express';
import ctrl from './controller.js';
import { requireAuth, requireRole, optionalAuth } from '../../middlewares/auth.middleware.js';
import { validateBody, validateId, poiSchema } from '../../middlewares/validators.js';

const router = Router();
const editor = [requireAuth, requireRole('editor', 'admin')];

router.get('/', optionalAuth, ctrl.list);
router.get('/:id', optionalAuth, validateId, ctrl.getById);
router.post('/', ...editor, validateBody(poiSchema), ctrl.create);
router.put('/:id', ...editor, validateId, validateBody(poiSchema.partial()), ctrl.update);
router.delete('/:id', ...editor, validateId, ctrl.remove);

export default router;
