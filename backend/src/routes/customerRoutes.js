import { Router } from 'express';
import * as customerController from '../controllers/customerController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/', customerController.listCustomers);
router.get('/:id', customerController.getCustomer);

export default router;
