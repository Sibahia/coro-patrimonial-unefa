import { Router } from 'express';
import { recommend } from './controller.js';

const router = Router();

router.get('/', recommend);

export default router;
