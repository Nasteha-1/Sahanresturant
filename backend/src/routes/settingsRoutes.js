import { Router } from 'express';
import * as settingsController from '../controllers/settingsController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateSettingsSchema } from '../validators/settingsValidators.js';

const router = Router();

router.get('/', settingsController.getSettings);
router.put(
  '/',
  authenticate,
  requireAdmin,
  validate({ body: updateSettingsSchema }),
  settingsController.updateSettings
);

export default router;
