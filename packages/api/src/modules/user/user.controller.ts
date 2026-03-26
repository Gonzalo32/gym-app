// packages/api/src/modules/user/user.controller.ts
import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service';
import { sendSuccess } from '@/shared/utils/response.util';

export class UserController {
  private service = new UserService();

  getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = await this.service.findAll();
      sendSuccess(res, users);
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.service.findById(req.params.id);
      sendSuccess(res, user);
    } catch (err) {
      next(err);
    }
  };

  getStudentsByGym = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { gymId } = req.params;
      const students = await this.service.findStudentsByGym(gymId);
      sendSuccess(res, students);
    } catch (err) {
      next(err);
    }
  };

  findByPublicId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { publicId } = req.query as { publicId: string };
      const user = await this.service.findByPublicId(publicId);
      sendSuccess(res, user);
    } catch (err) {
      next(err);
    }
  };
}
