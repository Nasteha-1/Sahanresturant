import { ZodError } from 'zod';
import ApiError from '../utils/ApiError.js';

/**
 * Validates request data against a zod schema.
 * Usage: validate({ body: schema, query: schema, params: schema })
 */
export const validate = (schemas = {}) => (req, _res, next) => {
  try {
    if (schemas.body) req.body = schemas.body.parse(req.body);
    if (schemas.query) req.query = schemas.query.parse(req.query);
    if (schemas.params) req.params = schemas.params.parse(req.params);
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      const details = error.errors.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));
      return next(ApiError.badRequest('Validation failed', details));
    }
    next(error);
  }
};

export default validate;
