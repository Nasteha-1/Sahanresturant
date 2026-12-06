import { z } from 'zod';

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'READY',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export const orderItemSchema = z.object({
  foodId: z.string().trim().min(1, 'Food id is required'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(100),
});

export const createOrderSchema = z
  .object({
    items: z.array(orderItemSchema).min(1, 'Your cart is empty'),
    customerName: z.string().trim().min(2, 'Full name is required').max(120),
    customerPhone: z.string().trim().min(6, 'Phone number is required').max(25),
    customerEmail: z
      .string()
      .trim()
      .toLowerCase()
      .email('Enter a valid email address')
      .optional()
      .or(z.literal('')),
    orderType: z.enum(['DELIVERY', 'PICKUP']),
    deliveryAddress: z.string().trim().max(500).optional().or(z.literal('')),
    notes: z.string().trim().max(1000).optional().or(z.literal('')),
    paymentMethod: z.enum(['CASH_ON_DELIVERY', 'PAY_AT_PICKUP']).optional(),
  })
  .refine(
    (data) => data.orderType !== 'DELIVERY' || (data.deliveryAddress && data.deliveryAddress.length >= 5),
    { message: 'Delivery address is required for delivery orders', path: ['deliveryAddress'] }
  );

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export const trackOrderQuerySchema = z.object({
  orderNumber: z.string().trim().min(3, 'Order number is required'),
  phone: z.string().trim().min(6, 'Phone number is required'),
});

export const listOrdersQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
