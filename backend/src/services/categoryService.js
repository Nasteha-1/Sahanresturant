import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import slugify from '../utils/slugify.js';

const uniqueSlug = async (name, excludeId = null) => {
  const base = slugify(name) || `category-${Date.now()}`;
  let candidate = base;
  let suffix = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.category.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return candidate;
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
};

export const listCategories = async () => {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { foods: true } } },
  });
};

export const getCategoryById = async (id) => {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw ApiError.notFound('Category not found');
  return category;
};

export const createCategory = async (data) => {
  const slug = await uniqueSlug(data.name);
  return prisma.category.create({
    data: {
      name: data.name,
      slug,
      description: data.description || null,
      imageUrl: data.imageUrl || null,
      sortOrder: data.sortOrder ?? 0,
    },
  });
};

export const updateCategory = async (id, data) => {
  await getCategoryById(id);
  const updateData = { ...data };
  delete updateData.id;
  if (data.name) {
    updateData.slug = await uniqueSlug(data.name, id);
  }
  if ('description' in updateData) updateData.description = updateData.description || null;
  if ('imageUrl' in updateData) updateData.imageUrl = updateData.imageUrl || null;
  return prisma.category.update({ where: { id }, data: updateData });
};

export const deleteCategory = async (id) => {
  await getCategoryById(id);
  const foodCount = await prisma.food.count({ where: { categoryId: id } });
  if (foodCount > 0) {
    throw ApiError.conflict(
      `This category contains ${foodCount} food item(s). Move or delete them first.`
    );
  }
  await prisma.category.delete({ where: { id } });
  return { id };
};
