// packages/api/src/modules/routine/routine.dto.ts
import { z } from 'zod';

export const RoutineExerciseSchema = z.object({
  exerciseId: z.string().min(1, 'El ID del ejercicio es requerido'),
  sets: z.string().min(1, 'Las series son requeridas'),
  reps: z.string().min(1, 'Las repeticiones son requeridas'),
  weight: z.string().min(1, 'El peso es requerido'),
  restTime: z.string().min(1, 'El tiempo de descanso es requerido'),
  notes: z.string().optional(),
  order: z.number().int().min(1),
});

export const DayRoutineSchema = z.object({
  dayName: z.string().min(1, 'El nombre del día es requerido'),
  order: z.number().int().min(1),
  exercises: z.array(RoutineExerciseSchema),
});

export const CreateRoutineDtoSchema = z.object({
  name: z.string().min(1, 'El nombre de la rutina es requerido'),
  studentId: z.string().min(1, 'El alumno es requerido'),
  professorId: z.string().min(1, 'El profesor es requerido'),
  gymId: z.string().min(1, 'El ID de gimnasio es requerido'),
  days: z.array(DayRoutineSchema).min(1, 'La rutina debe tener al menos un día'),
  validFrom: z.string().optional(),
  validUntil: z.string().optional(),
});

export const UpdateRoutineDtoSchema = z.object({
  name: z.string().min(1, 'El nombre de la rutina no puede estar vacío').optional(),
  days: z.array(DayRoutineSchema).optional(),
  validFrom: z.string().optional(),
  validUntil: z.string().optional(),
  isActive: z.boolean().optional(),
});
