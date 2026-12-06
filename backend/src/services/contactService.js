import prisma from '../config/prisma.js';

export const createMessage = async (data) => {
  return prisma.contactMessage.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      subject: data.subject || null,
      message: data.message,
    },
  });
};

export const listMessages = async (query = {}) => {
  const page = Number(query.page) || 1;
  const limit = Math.min(Number(query.limit) || 50, 100);
  const [items, total] = await Promise.all([
    prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.contactMessage.count(),
  ]);
  return { items, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } };
};

export const markAsRead = async (id) => {
  return prisma.contactMessage.update({ where: { id }, data: { isRead: true } });
};
