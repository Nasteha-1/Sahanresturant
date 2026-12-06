import { z } from 'zod';

const imageUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .or(z.literal(''));

export const createFoodSchema = z.object({
  name: z.string().trim().min(2, 'Food name is required').max(120),
  description: z.string().trim().min(5, 'Description is required').max(2000),
  price: z.coerce.number().positive('Price must be greater than 0').max(100000),
  categoryId: z.string().trim().min(1, 'Category is required'),
  imageUrl,
  available: z.coerce.boolean().optional().default(true),
  availableQuantity: z.coerce.number().int().min(0).max(100000).optional().default(20),
  featured: z.coerce.boolean().optional().default(false),
});

export const updateFoodSchema = createFoodSchema.partial();

export const updateAvailabilitySchema = z.object({
  available: z.coerce.boolean(),
});

export const listFoodQuerySchema = z.object({
  category: z.string().trim().optional(),
  search: z.string().trim().max(120).optional(),
  featured: z.enum(['true', 'false']).optional(),
  available: z.enum(['true', 'false']).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'name']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
