import { Router } from 'express';
import { list, getById, create, update, remove } from './controller.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { validateBody, validateId, registerSchema, userUpdateSchema } from '../../middlewares/validators.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

router.get('/', list);
router.get('/:id', validateId, getById);
router.post('/', validateBody(registerSchema), create);
router.put('/:id', validateId, validateBody(userUpdateSchema), update);
router.delete('/:id', validateId, remove);

export default router;
