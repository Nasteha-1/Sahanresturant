import { asyncHandler } from '../utils/asyncHandler.js';
import * as contactService from '../services/contactService.js';

export const submitContact = asyncHandler(async (req, res) => {
  const message = await contactService.createMessage(req.body);
  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. We will get back to you shortly.',
    data: { id: message.id },
  });
});

export const listMessages = asyncHandler(async (req, res) => {
  const result = await contactService.listMessages(req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
});

export const markMessageRead = asyncHandler(async (req, res) => {
  const message = await contactService.markAsRead(req.params.id);
  res.json({ success: true, data: message });
});
