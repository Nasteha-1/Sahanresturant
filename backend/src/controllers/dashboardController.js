import { asyncHandler } from '../utils/asyncHandler.js';
import * as dashboardService from '../services/dashboardService.js';

export const getStats = asyncHandler(async (_req, res) => {
  const stats = await dashboardService.getStats();
  res.json({ success: true, data: stats });
});

export const getSales = asyncHandler(async (_req, res) => {
  const sales = await dashboardService.getSales();
  res.json({ success: true, data: sales });
});
