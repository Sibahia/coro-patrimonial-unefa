import { Router } from 'express';
import * as ctrl from './controller.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { validateBody, validateParams } from '../../middlewares/validate.js';
import { createUserSchema, updateUserSchema } from '../../validators/users.js';
import { idParamsSchema } from '../../validators/common.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

router.get('/', ctrl.list);
router.post('/', validateBody(createUserSchema), ctrl.create);
router.get('/:id', validateParams(idParamsSchema), ctrl.getById);
router.put('/:id', validateParams(idParamsSchema), validateBody(updateUserSchema), ctrl.update);
router.delete('/:id', validateParams(idParamsSchema), ctrl.remove);

export default router;
