import { Router } from 'express';
import { getMe, login, registerCustomer } from './auth.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.post('/login', login);
router.post('/register', registerCustomer);
router.get('/me', authenticate, getMe);

export default router;
