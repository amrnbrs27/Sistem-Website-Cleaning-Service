import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const paymentUploadsRoot = path.resolve(__dirname, '../../uploads/payments');
const contentUploadsRoot = path.resolve(__dirname, '../../uploads/content');

fs.mkdirSync(paymentUploadsRoot, { recursive: true });
fs.mkdirSync(contentUploadsRoot, { recursive: true });

function makeDiskStorage(destinationDir) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, destinationDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, safeName);
    },
  });
}

const allowedPaymentMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

const allowedImageMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const uploadPaymentProof = multer({
  storage: makeDiskStorage(paymentUploadsRoot),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (allowedPaymentMimeTypes.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, PNG, WEBP, GIF, and PDF are allowed.'));
    }
  },
});

export const uploadContentImageMulter = multer({
  storage: makeDiskStorage(contentUploadsRoot),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (allowedImageMimeTypes.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid image type. Only JPG, PNG, WEBP, and GIF are allowed.'));
    }
  },
});

export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
