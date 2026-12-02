import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import {
  getDashboardStats,
  getOwnerBusinessReport,
} from './dashboard.controller.js';

const router = Router();

// AC-025: Admin & Owner dashboard statistics
router.get('/stats', authenticate, requireRole('owner', 'admin', 'staff'), getDashboardStats);

// AC-030: Owner-only business reports
router.get('/reports', authenticate, requireRole('owner'), getOwnerBusinessReport);

export default router;
