import { Prisma } from '@prisma/client';
import { randomInt } from 'crypto';
import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import { serializeOrder } from '../utils/serialize.js';

export const DELIVERY_FEE = 5;
const DELIVERY_FEE_DECIMAL = new Prisma.Decimal(DELIVERY_FEE);

const orderInclude = {
  items: {
    include: { food: { select: { id: true, name: true, imageUrl: true, slug: true } } },
  },
};

const pad = (n) => String(n).padStart(2, '0');

const generateOrderNumber = async () => {
  const now = new Date();
  const datePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const random = String(randomInt(0, 100000)).padStart(5, '0');
    const candidate = `SHN-${datePart}-${random}`;
    const existing = await prisma.order.findUnique({ where: { orderNumber: candidate } });
    if (!existing) return candidate;
  }
  return `SHN-${datePart}-${Date.now().toString().slice(-6)}`;
};

const normalizePhone = (phone) => (phone || '').replace(/\D/g, '');

const phonesMatch = (a, b) => {
  const left = normalizePhone(a);
  const right = normalizePhone(b);
  if (!left || !right) return false;
  if (left === right) return true;
  if (Math.min(left.length, right.length) >= 7) {
    return left.endsWith(right) || right.endsWith(left);
  }
  return false;
};

export const createOrder = async (payload, currentUser = null) => {
  // Merge duplicate food ids so a single line per food is stored.
  const quantityByFood = new Map();
  for (const item of payload.items) {
    quantityByFood.set(item.foodId, (quantityByFood.get(item.foodId) || 0) + item.quantity);
  }
  const foodIds = [...quantityByFood.keys()];

  const orderNumber = await generateOrderNumber();
  const deliveryFee = payload.orderType === 'DELIVERY' ? DELIVERY_FEE_DECIMAL : new Prisma.Decimal(0);

  const order = await prisma.$transaction(async (tx) => {
    const foods = await tx.food.findMany({ where: { id: { in: foodIds } } });
    if (foods.length !== foodIds.length) {
      throw ApiError.badRequest('One or more food items in your cart no longer exist');
    }

    let subtotal = new Prisma.Decimal(0);
    const itemsData = [];

    for (const food of foods) {
      const quantity = quantityByFood.get(food.id);
      if (!food.available) {
        throw ApiError.conflict(`"${food.name}" is currently unavailable`);
      }
      if (food.availableQuantity < quantity) {
        throw ApiError.conflict(
          `Only ${food.availableQuantity} portion(s) of "${food.name}" are available`
        );
      }
      const price = new Prisma.Decimal(food.price);
      const lineTotal = price.mul(quantity);
      subtotal = subtotal.add(lineTotal);
      itemsData.push({
        foodId: food.id,
        name: food.name,
        price,
        quantity,
        lineTotal,
      });
    }

    const total = subtotal.add(deliveryFee);

    const created = await tx.order.create({
      data: {
        orderNumber,
        customerId: currentUser ? currentUser.id : null,
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        customerEmail: payload.customerEmail || currentUser?.email || null,
        deliveryAddress: payload.deliveryAddress || null,
        notes: payload.notes || null,
        orderType: payload.orderType,
        paymentMethod:
          payload.paymentMethod ||
          (payload.orderType === 'DELIVERY' ? 'CASH_ON_DELIVERY' : 'PAY_AT_PICKUP'),
        subtotal,
        deliveryFee,
        total,
        items: { create: itemsData },
      },
      include: orderInclude,
    });

    // Reduce stock and toggle availability when sold out.
    for (const food of foods) {
      const quantity = quantityByFood.get(food.id);
      const newQuantity = food.availableQuantity - quantity;
      await tx.food.update({
        where: { id: food.id },
        data: {
          availableQuantity: newQuantity,
          ...(newQuantity <= 0 ? { available: false } : {}),
        },
      });
    }

    return created;
  });

  return serializeOrder(order);
};

export const listOrders = async (query = {}) => {
  const page = Number(query.page) || 1;
  const limit = Math.min(Number(query.limit) || 20, 100);
  const where = {};

  if (query.status) where.status = query.status;
  if (query.search) {
    const search = query.search;
    where.OR = [
      { orderNumber: { contains: search } },
      { customerName: { contains: search } },
      { customerPhone: { contains: search } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        ...orderInclude,
        customer: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    items: items.map(serializeOrder),
    meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const getOrderById = async (id) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      ...orderInclude,
      customer: { select: { id: true, name: true, email: true, phone: true } },
    },
  });
  if (!order) throw ApiError.notFound('Order not found');
  return serializeOrder(order);
};

export const trackOrder = async ({ orderNumber, phone }) => {
  const order = await prisma.order.findFirst({
    where: {
      orderNumber: { equals: orderNumber.trim() },
    },
    include: orderInclude,
  });

  if (!order) throw ApiError.notFound('No order found with that order number');

  if (!phonesMatch(order.customerPhone, phone)) {
    throw ApiError.notFound('Order number and phone number do not match');
  }

  return serializeOrder(order);
};

export const updateOrderStatus = async (id, status) => {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw ApiError.notFound('Order not found');

  if (order.status === 'CANCELLED' && status !== 'CANCELLED') {
    throw ApiError.badRequest('A cancelled order cannot be reopened');
  }
  if (order.status === 'DELIVERED' && status !== 'DELIVERED') {
    throw ApiError.badRequest('A delivered order cannot be changed');
  }

  const updated = await prisma.order.update({
    where: { id },
    data: { status },
    include: {
      ...orderInclude,
      customer: { select: { id: true, name: true, email: true } },
    },
  });
  return serializeOrder(updated);
};

export const cancelOrder = async (id) => updateOrderStatus(id, 'CANCELLED');

export const getCustomerOrders = async (customerId) => {
  const orders = await prisma.order.findMany({
    where: { customerId },
    orderBy: { createdAt: 'desc' },
    include: orderInclude,
  });
  return orders.map(serializeOrder);
};
