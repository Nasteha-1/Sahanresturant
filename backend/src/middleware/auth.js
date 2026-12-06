import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import { verifyToken } from '../utils/jwt.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const extractToken = (req) => {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
};

const resolveUser = async (token) => {
  const decoded = verifyToken(token);
  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
  });
  return user;
};

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw ApiError.unauthorized('Authentication token is missing');

  try {
    const user = await resolveUser(token);
    if (!user) throw ApiError.unauthorized('Account no longer exists');
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw ApiError.unauthorized('Invalid or expired token');
  }
});

/**
 * Populates req.user when a valid token is present, but never blocks the request.
 * Used for guest checkout that can optionally attach an authenticated customer.
 */
export const optionalAuthenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const user = await resolveUser(token);
    if (user) req.user = user;
  } catch {
    // ignore invalid token for optional auth
  }
  next();
});

export const requireAdmin = (req, _res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (req.user.role !== 'ADMIN') return next(ApiError.forbidden('Admin access required'));
  next();
};
