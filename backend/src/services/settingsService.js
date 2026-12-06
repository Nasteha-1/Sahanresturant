import prisma from '../config/prisma.js';

const DEFAULTS = {
  id: 'settings',
  name: 'Sahan Restaurant',
  tagline: 'Taste the Difference.',
  phone: '615048051',
  email: 'hello@sahanrestaurant.com',
  whatsapp: '615048051',
  address: 'Barmuudo, Bakaaro, Mogadishu, Somalia.',
  openingHours: 'Open 24 Hours',
};

export const getSettings = async () => {
  const settings = await prisma.restaurantSettings.findUnique({ where: { id: 'settings' } });
  if (settings) return settings;
  return prisma.restaurantSettings.create({ data: DEFAULTS });
};

export const updateSettings = async (data) => {
  const clean = { ...data };
  delete clean.id;
  return prisma.restaurantSettings.upsert({
    where: { id: 'settings' },
    create: { ...DEFAULTS, ...clean },
    update: clean,
  });
};

