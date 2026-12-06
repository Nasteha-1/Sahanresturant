import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', dashboardController.getStats);
router.get('/sales', dashboardController.getSales);

export default router;
