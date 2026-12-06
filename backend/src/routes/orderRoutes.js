import { Router } from 'express';
import * as orderController from '../controllers/orderController.js';
import { authenticate, requireAdmin, optionalAuthenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createOrderSchema,
  updateOrderStatusSchema,
  trackOrderQuerySchema,
  listOrdersQuerySchema,
} from '../validators/orderValidators.js';

const router = Router();

// Public: place an order (guest or logged-in customer)
router.post(
  '/',
  optionalAuthenticate,
  validate({ body: createOrderSchema }),
  orderController.createOrder
);

// Public: order tracking by order number + phone
router.get('/track', validate({ query: trackOrderQuerySchema }), orderController.trackOrder);

// Authenticated customer's own orders
router.get('/my', authenticate, orderController.myOrders);

// Admin: list all orders
router.get(
  '/',
  authenticate,
  requireAdmin,
  validate({ query: listOrdersQuerySchema }),
  orderController.listOrders
);

// Order detail (owner or admin)
router.get('/:id', authenticate, orderController.getOrder);

// Admin: status updates
router.put(
  '/:id/status',
  authenticate,
  requireAdmin,
  validate({ body: updateOrderStatusSchema }),
  orderController.updateOrderStatus
);
router.put('/:id/cancel', authenticate, requireAdmin, orderController.cancelOrder);

export default router;
