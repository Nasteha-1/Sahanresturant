import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadImage } from '../services/storageService.js';
import ApiError from '../utils/ApiError.js';

export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Please attach an image file');
  const url = await uploadImage(req.file);
  res.status(201).json({ success: true, message: 'Image uploaded', data: { url } });
});
