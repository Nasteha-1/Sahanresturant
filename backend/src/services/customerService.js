import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import { serializeOrder } from '../utils/serialize.js';

export const listCustomers = async (query = {}) => {
  const page = Number(query.page) || 1;
  const limit = Math.min(Number(query.limit) || 50, 100);
  const search = query.search;

  const where = { role: 'CUSTOMER' };
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } },
      { phone: { contains: search } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        _count: { select: { orders: true } },
        orders: {
          where: { status: { not: 'CANCELLED' } },
          orderBy: { createdAt: 'desc' },
          select: { total: true, createdAt: true },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const items = users.map((user) => {
    const totalSpent = user.orders.reduce((sum, order) => sum + Number(order.total), 0);
    const { orders, ...rest } = user;
    return {
      ...rest,
      orderCount: user._count.orders,
      totalSpent: Number(totalSpent.toFixed(2)),
      lastOrderAt: orders.length ? orders[0]?.createdAt || null : null,
    };
  });

  return {
    items,
    meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const getCustomerById = async (id) => {
  const user = await prisma.user.findFirst({
    where: { id, role: 'CUSTOMER' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      orders: {
        orderBy: { createdAt: 'desc' },
        include: { items: { include: { food: { select: { name: true, imageUrl: true } } } } },
      },
    },
  });
  if (!user) throw ApiError.notFound('Customer not found');

  const totalSpent = user.orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.total), 0);

  return {
    ...user,
    orders: user.orders.map(serializeOrder),
    orderCount: user.orders.length,
    totalSpent: Number(totalSpent.toFixed(2)),
  };
};
