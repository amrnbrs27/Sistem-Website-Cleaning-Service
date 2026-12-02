import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import {
  getCustomerDetails,
  listCustomers,
  updateCustomerNotes,
} from './customers.controller.js';

const router = Router();

router.use(authenticate, requireRole('owner', 'admin', 'staff'));

router.get('/', listCustomers);
router.get('/:id', getCustomerDetails);
router.patch('/:id', updateCustomerNotes);

export default router;
