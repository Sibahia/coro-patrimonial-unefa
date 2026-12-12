import { Router } from 'express';
import ctrl from './controller.js';
import { requireAuth, requireRole, optionalAuth } from '../../middlewares/auth.middleware.js';
import { validateBody, validateParams } from '../../middlewares/validate.js';
import { idParamsSchema, lookupParamsSchema } from '../../validators/common.js';
import { createPoiSchema, updatePoiSchema } from '../../validators/points-of-interest.js';

const router = Router();
const editor = [requireAuth, requireRole('editor', 'admin')];

router.get('/', optionalAuth, ctrl.list);
router.get('/:id', optionalAuth, validateParams(lookupParamsSchema), ctrl.getById);
router.post('/', ...editor, validateBody(createPoiSchema), ctrl.create);
router.put(
  '/:id',
  ...editor,
  validateParams(idParamsSchema),
  validateBody(updatePoiSchema),
  ctrl.update
);
router.delete('/:id', ...editor, validateParams(idParamsSchema), ctrl.remove);
router.post('/:id/restore', requireAuth, requireRole('admin'), validateParams(idParamsSchema), ctrl.restore);

export default router;
