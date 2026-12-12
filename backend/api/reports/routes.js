import { Router } from 'express';
import * as ctrl from './controller.js';
import { requireAuth, requireRole, optionalAuth } from '../../middlewares/auth.middleware.js';
import { validateBody, validateParams } from '../../middlewares/validate.js';
import { idParamsSchema } from '../../validators/common.js';
import { createReportSchema, updateReportSchema } from '../../validators/reports.js';

const router = Router();
const editor = [requireAuth, requireRole('editor', 'admin')];

router.get('/', optionalAuth, ctrl.list);
router.get('/:id', optionalAuth, validateParams(idParamsSchema), ctrl.getById);
router.post('/', optionalAuth, validateBody(createReportSchema), ctrl.create);
router.put(
  '/:id',
  ...editor,
  validateParams(idParamsSchema),
  validateBody(updateReportSchema),
  ctrl.update
);
router.delete('/:id', ...editor, validateParams(idParamsSchema), ctrl.remove);
router.post('/:id/restore', requireAuth, requireRole('admin'), validateParams(idParamsSchema), ctrl.restore);

export default router;
