// packages/api/src/modules/routine/routine.controller.ts
import { Request, Response, NextFunction } from 'express';
import { RoutineService } from './routine.service';
import { sendSuccess } from '@/shared/utils/response.util';

export class RoutineController {
  private service = new RoutineService();

  getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const routines = await this.service.findAll();
      sendSuccess(res, routines);
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const routine = await this.service.findById(req.params.id);
      sendSuccess(res, routine);
    } catch (err) {
      next(err);
    }
  };

  getByStudent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const routines = await this.service.findByStudent(req.params.studentId);
      sendSuccess(res, routines);
    } catch (err) {
      next(err);
    }
  };

  getByProfessor = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const routines = await this.service.findByProfessor(req.params.professorId);
      sendSuccess(res, routines);
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const routine = await this.service.create(req.body);
      sendSuccess(res, routine, 201);
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const routine = await this.service.update(req.params.id, req.body);
      sendSuccess(res, routine);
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
