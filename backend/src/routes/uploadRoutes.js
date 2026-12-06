import { Router } from 'express';
import { uploadSingleImage } from '../controllers/uploadController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { singleImage } from '../middleware/upload.js';

const router = Router();

router.post('/', authenticate, requireAdmin, singleImage, uploadSingleImage);

export default router;
