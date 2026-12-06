import prisma from '../config/prisma.js';
import { serializeOrder } from '../utils/serialize.js';

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const getStats = async () => {
  const [totalOrders, totalCustomers, totalFoods, revenueAgg, pendingOrders, completedOrders, cancelledOrders, recentOrders] =
    await Promise.all([
      prisma.order.count(),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.food.count(),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: 'CANCELLED' } },
      }),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.order.count({ where: { status: 'DELIVERED' } }),
      prisma.order.count({ where: { status: 'CANCELLED' } }),
      prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: {
          items: { select: { id: true, quantity: true } },
          customer: { select: { id: true, name: true } },
        },
      }),
    ]);

  const activeOrders = await prisma.order.count({
    where: {
      status: { in: ['CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY'] },
    },
  });

  return {
    totalOrders,
    totalRevenue: Number(revenueAgg._sum.total || 0),
    totalCustomers,
    totalFoods,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    activeOrders,
    recentOrders: recentOrders.map(serializeOrder),
  };
};

export const getSales = async () => {
  const days = 14;
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - (days - 1));

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: since },
      status: { not: 'CANCELLED' },
    },
    select: { createdAt: true, total: true },
  });

  const buckets = new Map();
  for (let i = 0; i < days; i += 1) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, { date: key, orders: 0, revenue: 0 });
  }

  for (const order of orders) {
    const key = new Date(order.createdAt).toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.orders += 1;
      bucket.revenue += Number(order.total);
    }
  }

  const sales = [...buckets.values()].map((b) => ({
    ...b,
    revenue: Number(b.revenue.toFixed(2)),
  }));

  const statusBreakdownRaw = await prisma.order.groupBy({
    by: ['status'],
    _count: { _all: true },
  });
  const statusBreakdown = statusBreakdownRaw.map((row) => ({
    status: row.status,
    count: row._count._all,
  }));

  const topItemsRaw = await prisma.orderItem.groupBy({
    by: ['foodId', 'name'],
    _sum: { quantity: true, lineTotal: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: 5,
  });
  const topItems = topItemsRaw.map((row) => ({
    foodId: row.foodId,
    name: row.name,
    quantity: row._sum.quantity || 0,
    revenue: Number(row._sum.lineTotal || 0),
  }));

  return { sales, statusBreakdown, topItems };
};
