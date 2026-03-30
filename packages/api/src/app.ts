// packages/api/src/app.ts
import express from 'express';
import cors from 'cors';
import exerciseRoutes from './modules/exercise/exercise.routes';
import userRoutes from './modules/user/user.routes';
import routineRoutes from './modules/routine/routine.routes';
import authRoutes from './modules/auth/auth.routes';
import { errorMiddleware } from './shared/middlewares/error.middleware';

const app = express();

// ── Middlewares globales ────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Rutas API v1 ────────────────────────────────────────────
app.use('/api/v1/exercises', exerciseRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/routines', routineRoutes);
app.use('/api/v1/auth', authRoutes);

// ── Health check ────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Error handler (siempre al final) ───────────────────────
app.use(errorMiddleware);

export default app;
