import { Router } from 'express';
import { getTouristGuideSummary } from './controller.js';

const router = Router();

router.get('/summary', getTouristGuideSummary);

export default router;
