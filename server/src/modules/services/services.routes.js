import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import {
  createService,
  deleteService,
  listAllServices,
  listPublicServices,
  updateService,
} from './services.controller.js';

const router = Router();

// Public route for landing page & booking flow
router.get('/public', listPublicServices);

// Admin & Owner routes (AC-026)
router.use(authenticate, requireRole('owner', 'admin'));
router.get('/', listAllServices);
router.post('/', createService);
router.put('/:id', updateService);
router.delete('/:id', deleteService);

export default router;
