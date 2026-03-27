// packages/api/src/shared/middlewares/validate.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../utils/appError';

export const validateDto = (schema: ZodSchema) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync(req.body);
      next();
    } catch (error: any) {
      if (error instanceof ZodError) {
        // Map Zod errors to a single readable string message
        const message = error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ');
        return next(new AppError(`Error de validación: ${message}`, 400));
      }
      next(error);
    }
  };
};
