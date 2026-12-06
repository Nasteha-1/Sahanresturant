import { asyncHandler } from '../utils/asyncHandler.js';
import * as customerService from '../services/customerService.js';

export const listCustomers = asyncHandler(async (req, res) => {
  const result = await customerService.listCustomers(req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
});

export const getCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.getCustomerById(req.params.id);
  res.json({ success: true, data: customer });
});
