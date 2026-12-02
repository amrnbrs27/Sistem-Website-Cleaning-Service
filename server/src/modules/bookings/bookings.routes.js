import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import {
  createManualBooking,
  createPublicBooking,
  listBookings,
  trackPublicBooking,
  updateBookingDetails,
  updateBookingStatus,
} from './bookings.controller.js';

const router = Router();

// Public customer booking & tracking routes
router.post('/public', createPublicBooking);
router.get('/track', trackPublicBooking);

// Admin & Owner booking management routes
router.use(authenticate, requireRole('owner', 'admin', 'staff'));
router.get('/', listBookings);
router.post('/', createManualBooking);
router.put('/:id', updateBookingDetails);
router.patch('/:id/status', updateBookingStatus);

export default router;
