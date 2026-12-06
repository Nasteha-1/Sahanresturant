import { asyncHandler } from '../utils/asyncHandler.js';
import * as foodService from '../services/foodService.js';

export const listFoods = asyncHandler(async (req, res) => {
  const result = await foodService.listFoods(req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
});

export const getFood = asyncHandler(async (req, res) => {
  const food = await foodService.getFoodById(req.params.id);
  res.json({ success: true, data: food });
});

export const createFood = asyncHandler(async (req, res) => {
  const food = await foodService.createFood(req.body);
  res.status(201).json({ success: true, message: 'Food item created', data: food });
});

export const updateFood = asyncHandler(async (req, res) => {
  const food = await foodService.updateFood(req.params.id, req.body);
  res.json({ success: true, message: 'Food item updated', data: food });
});

export const updateAvailability = asyncHandler(async (req, res) => {
  const food = await foodService.setFoodAvailability(req.params.id, req.body.available);
  res.json({ success: true, message: 'Availability updated', data: food });
});

export const deleteFood = asyncHandler(async (req, res) => {
  const result = await foodService.deleteFood(req.params.id);
  res.json({ success: true, message: result.message || 'Food item deleted', data: result });
});
