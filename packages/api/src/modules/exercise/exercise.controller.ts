// packages/api/src/modules/exercise/exercise.controller.ts
import { Request, Response, NextFunction } from 'express';
import { ExerciseService } from './exercise.service';
import { sendSuccess } from '@/shared/utils/response.util';

export class ExerciseController {
  private service = new ExerciseService();

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { search, muscleGroup } = req.query as Record<string, string | undefined>;
      const exercises = await this.service.findAll(search, muscleGroup);
      sendSuccess(res, exercises);
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const exercise = await this.service.findById(req.params.id);
      sendSuccess(res, exercise);
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const exercise = await this.service.create(req.body);
      sendSuccess(res, exercise, 201);
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const exercise = await this.service.update(req.params.id, req.body);
      sendSuccess(res, exercise);
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.remove(req.params.id);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  };
}
