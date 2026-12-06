import { asyncHandler } from '../utils/asyncHandler.js';
import * as settingsService from '../services/settingsService.js';

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await settingsService.getSettings();
  res.json({ success: true, data: settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateSettings(req.body);
  res.json({ success: true, message: 'Settings updated', data: settings });
});
