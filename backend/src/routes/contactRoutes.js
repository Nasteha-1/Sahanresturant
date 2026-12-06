import { Router } from 'express';
import * as contactController from '../controllers/contactController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { contactSchema } from '../validators/contactValidators.js';
import { writeLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/', writeLimiter, validate({ body: contactSchema }), contactController.submitContact);

router.get('/', authenticate, requireAdmin, contactController.listMessages);
router.patch('/:id/read', authenticate, requireAdmin, contactController.markMessageRead);

export default router;
