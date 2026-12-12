import { Router } from 'express';
import { upload } from './controller.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { validateBody } from '../../middlewares/validate.js';
import { uploadSchema } from '../../validators/uploads.js';

const router = Router();

router.post('/', requireAuth, requireRole('editor', 'admin'), validateBody(uploadSchema), upload);

export default router;
