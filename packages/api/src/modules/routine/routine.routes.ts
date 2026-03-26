// packages/api/src/modules/routine/routine.routes.ts
import { Router } from 'express';
import { RoutineController } from './routine.controller';

const router = Router();
const controller = new RoutineController();

// GET  /api/v1/routines
router.get('/', controller.getAll);
// GET  /api/v1/routines/:id
router.get('/:id', controller.getById);
// GET  /api/v1/routines/student/:studentId
router.get('/student/:studentId', controller.getByStudent);
// GET  /api/v1/routines/professor/:professorId
router.get('/professor/:professorId', controller.getByProfessor);
// POST /api/v1/routines
router.post('/', controller.create);
// PATCH /api/v1/routines/:id
router.patch('/:id', controller.update);
// DELETE /api/v1/routines/:id
router.delete('/:id', controller.remove);

export default router;
