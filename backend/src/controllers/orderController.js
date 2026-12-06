import { asyncHandler } from '../utils/asyncHandler.js';
import * as orderService from '../services/orderService.js';
import ApiError from '../utils/ApiError.js';

export const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.body, req.user || null);
  res.status(201).json({ success: true, message: 'Order placed successfully', data: order });
});

export const listOrders = asyncHandler(async (req, res) => {
  const result = await orderService.listOrders(req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id);

  const isOwner = req.user && order.customerId === req.user.id;
  const isAdmin = req.user && req.user.role === 'ADMIN';
  if (!isAdmin && !isOwner) {
    throw ApiError.forbidden('You do not have access to this order');
  }

  res.json({ success: true, data: order });
});

export const trackOrder = asyncHandler(async (req, res) => {
  const order = await orderService.trackOrder(req.query);
  res.json({ success: true, data: order });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
  res.json({ success: true, message: 'Order status updated', data: order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrder(req.params.id);
  res.json({ success: true, message: 'Order cancelled', data: order });
});

export const myOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getCustomerOrders(req.user.id);
  res.json({ success: true, data: orders });
});
