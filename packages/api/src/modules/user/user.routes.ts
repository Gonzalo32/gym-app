// packages/api/src/modules/user/user.routes.ts
import { Router } from 'express';
import { UserController } from './user.controller';

const router = Router();
const controller = new UserController();

// GET /api/v1/users
router.get('/', controller.getAll);
// GET /api/v1/users/search?publicId=AG-1234
router.get('/search', controller.findByPublicId);
// GET /api/v1/users/:id
router.get('/:id', controller.getById);
// GET /api/v1/users/gym/:gymId/students
router.get('/gym/:gymId/students', controller.getStudentsByGym);

export default router;
