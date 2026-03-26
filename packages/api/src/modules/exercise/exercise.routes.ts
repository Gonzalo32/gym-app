// packages/api/src/modules/exercise/exercise.routes.ts
import { Router } from 'express';
import { ExerciseController } from './exercise.controller';

const router = Router();
const controller = new ExerciseController();

// GET  /api/v1/exercises?search=press&muscleGroup=Pectoral
router.get('/', controller.getAll);
// GET  /api/v1/exercises/:id
router.get('/:id', controller.getById);
// POST /api/v1/exercises
router.post('/', controller.create);
// PATCH /api/v1/exercises/:id
router.patch('/:id', controller.update);
// DELETE /api/v1/exercises/:id  (soft delete)
router.delete('/:id', controller.remove);

export default router;
