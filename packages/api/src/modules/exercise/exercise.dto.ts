// packages/api/src/modules/exercise/exercise.dto.ts
import { z } from 'zod';

export const MuscleGroupEnum = z.enum([
  'Pectoral', 'Espalda', 'Hombro', 'Biceps', 'Triceps',
  'Cuadriceps', 'Isquiotibiales', 'Gluteos', 'Pantorrillas',
  'Core', 'Full Body', 'Cardio'
]);

export const EquipmentEnum = z.enum([
  'Barra', 'Mancuernas', 'Máquina', 'Poleas',
  'Peso Corporal', 'Kettlebell', 'Bandas'
]);

export const CreateExerciseDtoSchema = z.object({
  name: z.string().min(1, 'El nombre del ejercicio es requerido'),
  muscleGroup: MuscleGroupEnum,
  equipment: EquipmentEnum,
  description: z.string().optional(),
  videoUrl: z.string().url('Debe ser una URL válida').optional().or(z.literal('')),
  gymId: z.string().optional(),
});

export const UpdateExerciseDtoSchema = CreateExerciseDtoSchema.partial().extend({
  isActive: z.boolean().optional(),
});
