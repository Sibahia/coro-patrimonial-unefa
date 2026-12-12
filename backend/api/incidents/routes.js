import { Router } from 'express';
import {
  listIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident
} from './controller.js';
import { requireAuth, requireRole, optionalAuth } from '../../middlewares/auth.middleware.js';
import {
  validateBody,
  validateId,
  incidentCreateSchema,
  incidentUpdateSchema
} from '../../middlewares/validators.js';

const router = Router();
const manager = [requireAuth, requireRole('editor', 'admin', 'guide')];
const editor = [requireAuth, requireRole('editor', 'admin')];

router.get('/', optionalAuth, listIncidents);
router.get('/:id', optionalAuth, validateId, getIncidentById);
router.post('/', optionalAuth, validateBody(incidentCreateSchema), createIncident);
router.put('/:id', ...manager, validateId, validateBody(incidentUpdateSchema), updateIncident);
router.delete('/:id', ...editor, validateId, deleteIncident);

export default router;
