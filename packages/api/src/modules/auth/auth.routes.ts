// packages/api/src/modules/auth/auth.routes.ts
import { Router } from 'express';
import { AuthController } from './auth.controller';

const router = Router();
const controller = new AuthController();

// POST /api/v1/auth/mock-login
router.post('/mock-login', controller.mockLogin);

export default router;
