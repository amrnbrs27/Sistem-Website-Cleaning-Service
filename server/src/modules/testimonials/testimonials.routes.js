import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import {
  createTestimonial,
  deleteTestimonial,
  listAllTestimonials,
  listPublicTestimonials,
  updateTestimonial,
} from './testimonials.controller.js';

const router = Router();

router.get('/public', listPublicTestimonials);

// AC-028: Admin & Owner can manage testimonials
router.use(authenticate, requireRole('owner', 'admin'));
router.get('/', listAllTestimonials);
router.post('/', createTestimonial);
router.put('/:id', updateTestimonial);
router.delete('/:id', deleteTestimonial);

export default router;
