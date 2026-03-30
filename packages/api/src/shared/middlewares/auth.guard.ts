// packages/api/src/shared/middlewares/auth.guard.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import { AppError } from '../utils/appError';

export const authGuard = (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Acceso denegado: Token no provisto o inválido', 401);
    }

    const token = authHeader.split(' ')[1];
    
    // Validate JWT
    const decoded = jwt.verify(token, env.jwtSecret);
    
    // Attach user to request (in future we'd look up full user, but JWT payload is enough for basic protection)
    req.user = decoded;
    
    next();
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      return next(new AppError('Token inválido o expirado', 401));
    }
    next(err);
  }
};
