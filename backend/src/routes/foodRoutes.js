import { Router } from 'express';
import * as foodController from '../controllers/foodController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createFoodSchema,
  updateFoodSchema,
  updateAvailabilitySchema,
  listFoodQuerySchema,
} from '../validators/foodValidators.js';

const router = Router();

router.get('/', validate({ query: listFoodQuerySchema }), foodController.listFoods);
router.get('/:id', foodController.getFood);

router.post(
  '/',
  authenticate,
  requireAdmin,
  validate({ body: createFoodSchema }),
  foodController.createFood
);
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validate({ body: updateFoodSchema }),
  foodController.updateFood
);
router.patch(
  '/:id/availability',
  authenticate,
  requireAdmin,
  validate({ body: updateAvailabilitySchema }),
  foodController.updateAvailability
);
router.delete('/:id', authenticate, requireAdmin, foodController.deleteFood);

export default router;
