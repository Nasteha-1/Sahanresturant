import { Router } from 'express';
import * as categoryController from '../controllers/categoryController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../validators/categoryValidators.js';

const router = Router();

router.get('/', categoryController.listCategories);

router.post(
  '/',
  authenticate,
  requireAdmin,
  validate({ body: createCategorySchema }),
  categoryController.createCategory
);
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validate({ body: updateCategorySchema }),
  categoryController.updateCategory
);
router.delete('/:id', authenticate, requireAdmin, categoryController.deleteCategory);

export default router;
