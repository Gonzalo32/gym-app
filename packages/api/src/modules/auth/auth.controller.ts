// packages/api/src/modules/auth/auth.controller.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import { sendSuccess } from '@/shared/utils/response.util';
import { UserService } from '../user/user.service';

export class AuthController {
  private userService = new UserService();

  mockLogin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = req.body;
      
      // Validamos que el usuario "exista" en nuestro JSON repository
      const user = await this.userService.findById(userId);

      // Le firmamos un token real para que se mueva por la app
      const token = jwt.sign(
        { id: user.id, role: user.role, name: user.name }, 
        env.jwtSecret, 
        { expiresIn: String(env.jwtExpires) as any }
      );

      sendSuccess(res, { token, user });
    } catch (err) {
      next(err);
    }
  };
}
