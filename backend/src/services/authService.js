import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import { signToken, buildAuthPayload } from '../utils/jwt.js';

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  createdAt: user.createdAt,
});

const normalizeOptional = (value) => (value && value.length ? value : undefined);

export const registerUser = async ({ name, email, phone, password }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const cleanPhone = normalizeOptional(phone);
  if (cleanPhone) {
    const phoneTaken = await prisma.user.findUnique({ where: { phone: cleanPhone } });
    if (phoneTaken) throw ApiError.conflict('An account with this phone number already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, phone: cleanPhone, passwordHash, role: 'CUSTOMER' },
  });

  const token = signToken(buildAuthPayload(user));
  return { user: publicUser(user), token };
};

export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw ApiError.unauthorized('Invalid email or password');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw ApiError.unauthorized('Invalid email or password');

  const token = signToken(buildAuthPayload(user));
  return { user: publicUser(user), token };
};

export const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });
  if (!user) throw ApiError.notFound('User not found');
  return user;
};
