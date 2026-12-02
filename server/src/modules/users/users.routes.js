import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import {
  createAdminUser,
  deleteStaffUser,
  listStaffUsers,
  updateAdminStatus,
  updateStaffUser,
} from './users.controller.js';

const router = Router();

// AC-029: Owner-only staff & admin account management
router.use(authenticate, requireRole('owner'));

router.get('/', listStaffUsers);
router.post('/', createAdminUser);
router.put('/:id', updateStaffUser);
router.patch('/:id/status', updateAdminStatus);
router.delete('/:id', deleteStaffUser);

export default router;
