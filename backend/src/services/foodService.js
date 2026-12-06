import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import slugify from '../utils/slugify.js';
import { serializeFood } from '../utils/serialize.js';

const uniqueSlug = async (name, excludeId = null) => {
  const base = slugify(name) || `food-${Date.now()}`;
  let candidate = base;
  let suffix = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.food.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return candidate;
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
};

export const listFoods = async (query = {}) => {
  const { category, search, featured, available, sort } = query;
  const page = Number(query.page) || 1;
  const limit = Math.min(Number(query.limit) || 60, 100);

  const where = {};

  if (category) {
    where.OR = [{ categoryId: category }, { category: { slug: category } }];
  }
  if (search) {
    where.AND = [
      ...(where.AND || []),
      {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } },
        ],
      },
    ];
  }
  if (featured === 'true') where.featured = true;
  if (available === 'true') where.available = true;
  if (available === 'false') where.available = false;

  const orderBy = (() => {
    switch (sort) {
      case 'price_asc':
        return { price: 'asc' };
      case 'price_desc':
        return { price: 'desc' };
      case 'name':
        return { name: 'asc' };
      default:
        return { createdAt: 'desc' };
    }
  })();

  const [items, total] = await Promise.all([
    prisma.food.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: { category: true },
    }),
    prisma.food.count({ where }),
  ]);

  return {
    items: items.map(serializeFood),
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getFoodById = async (id) => {
  const food = await prisma.food.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: { category: true },
  });
  if (!food) throw ApiError.notFound('Food item not found');
  return serializeFood(food);
};

const ensureCategory = async (categoryId) => {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw ApiError.badRequest('Selected category does not exist');
  return category;
};

export const createFood = async (data) => {
  await ensureCategory(data.categoryId);
  const slug = await uniqueSlug(data.name);
  const food = await prisma.food.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      price: data.price,
      categoryId: data.categoryId,
      imageUrl: data.imageUrl || null,
      available: data.available ?? true,
      availableQuantity: data.availableQuantity ?? 20,
      featured: data.featured ?? false,
    },
    include: { category: true },
  });
  return serializeFood(food);
};

export const updateFood = async (id, data) => {
  const existing = await prisma.food.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Food item not found');
  if (data.categoryId) await ensureCategory(data.categoryId);

  const updateData = { ...data };
  delete updateData.id;
  delete updateData.slug;
  if (data.name) updateData.slug = await uniqueSlug(data.name, id);
  if ('imageUrl' in updateData) updateData.imageUrl = updateData.imageUrl || null;

  const food = await prisma.food.update({
    where: { id },
    data: updateData,
    include: { category: true },
  });
  return serializeFood(food);
};

export const setFoodAvailability = async (id, available) => {
  const existing = await prisma.food.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Food item not found');
  const food = await prisma.food.update({
    where: { id },
    data: { available },
    include: { category: true },
  });
  return serializeFood(food);
};

export const deleteFood = async (id) => {
  const existing = await prisma.food.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Food item not found');
  const orderItems = await prisma.orderItem.count({ where: { foodId: id } });
  if (orderItems > 0) {
    // Preserve historical orders: just mark unavailable instead of hard delete.
    const food = await prisma.food.update({
      where: { id },
      data: { available: false },
      include: { category: true },
    });
    return {
      archived: true,
      food: serializeFood(food),
      message:
        'This food appears in existing orders, so it was marked unavailable instead of being deleted.',
    };
  }
  await prisma.food.delete({ where: { id } });
  return { archived: false, id };
};
