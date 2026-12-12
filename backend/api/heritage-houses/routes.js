import { Router } from 'express';
import ctrl from './controller.js';
import { requireAuth, requireRole, optionalAuth } from '../../middlewares/auth.middleware.js';
import { validateBody, validateParams } from '../../middlewares/validate.js';
import { idParamsSchema, lookupParamsSchema } from '../../validators/common.js';
import { createHouseSchema, updateHouseSchema } from '../../validators/heritage-houses.js';

const router = Router();
const editor = [requireAuth, requireRole('editor', 'admin')];

router.get('/', optionalAuth, ctrl.list);
router.get('/:id', optionalAuth, validateParams(lookupParamsSchema), ctrl.getById);
router.post('/', ...editor, validateBody(createHouseSchema), ctrl.create);
router.put(
  '/:id',
  ...editor,
  validateParams(idParamsSchema),
  validateBody(updateHouseSchema),
  ctrl.update
);
router.delete('/:id', ...editor, validateParams(idParamsSchema), ctrl.remove);
router.post('/:id/restore', requireAuth, requireRole('admin'), validateParams(idParamsSchema), ctrl.restore);

export default router;
