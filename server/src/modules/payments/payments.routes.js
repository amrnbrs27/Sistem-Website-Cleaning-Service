import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { uploadPaymentProof } from '../../config/upload.js';
import {
  listPayments,
  submitPublicPayment,
  verifyPayment,
} from './payments.controller.js';

const router = Router();

// Public customer payment proof upload
router.post('/public', uploadPaymentProof.single('proof'), submitPublicPayment);

// Admin & Owner manual payment verification
router.use(authenticate, requireRole('owner', 'admin', 'staff'));
router.get('/', listPayments);
router.patch('/:id/verify', verifyPayment);

export default router;
