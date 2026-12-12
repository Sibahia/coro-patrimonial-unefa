import { Router } from 'express';
import {
  getMonuments,
  getMonumentById,
  createMonument,
  updateMonument,
  deleteMonument
} from './controller.js';
import { requireAuth, requireRole, optionalAuth } from '../../middlewares/auth.middleware.js';
import { validateBody, validateId, monumentSchema } from '../../middlewares/validators.js';

const router = Router();
const editor = [requireAuth, requireRole('editor', 'admin')];

router.get('/', optionalAuth, getMonuments);
router.get('/:id', optionalAuth, validateId, getMonumentById);
router.post('/', ...editor, validateBody(monumentSchema), createMonument);
router.put('/:id', ...editor, validateId, validateBody(monumentSchema.partial()), updateMonument);
router.delete('/:id', ...editor, validateId, deleteMonument);

export default router;
