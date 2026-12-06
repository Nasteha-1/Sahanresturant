import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import multer from 'multer';
import { env } from '../config/env.js';
import ApiError from '../utils/ApiError.js';

export const notFound = (req, _res, next) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;

  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    details = err.errors.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      statusCode = 409;
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : err.meta?.target;
      message = `A record with this ${target || 'value'} already exists`;
    } else if (err.code === 'P2003') {
      statusCode = 409;
      message = 'This action is blocked because the record is referenced elsewhere';
    } else if (err.code === 'P2025') {
      statusCode = 404;
      message = 'The requested record was not found';
    } else {
      statusCode = 400;
      message = 'Database request error';
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = 'Invalid database request';
  } else if (err instanceof Prisma.PrismaClientInitializationError) {
    statusCode = 503;
    message = 'Database connection failed. Check DATABASE_URL and ensure the database is accessible.';
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 5MB)' : err.message;
  } else if (!err.isOperational && err.statusCode === 500) {
    // Unexpected error: log full stack for debugging.
    console.error('[error]', err);
  }

  const payload = {
    success: false,
    message,
  };
  if (details) payload.details = details;
  if (!env.isProd && err.stack) payload.stack = err.stack;

  res.status(statusCode).json(payload);
};

export default errorHandler;
