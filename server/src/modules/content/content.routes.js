import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { uploadContentImageMulter } from '../../config/upload.js';
import {
  getPublicContent,
  updateContent,
  uploadContentImage,
} from './content.controller.js';

const router = Router();

router.get('/public', getPublicContent);

// AC-027: Admin & Owner can manage website content & images
router.use(authenticate, requireRole('owner', 'admin'));
router.get('/', getPublicContent);
router.put('/', updateContent);
router.post('/upload-image', uploadContentImageMulter.single('image'), uploadContentImage);

export default router;
