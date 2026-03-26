// ============================================================
// TIPOS COMPARTIDOS — @antigravity/shared
// ============================================================

// ----- Roles ------------------------------------------------
export type UserRole = 'student' | 'professor' | 'gym_admin' | 'super_admin';

// ----- Gym --------------------------------------------------
export interface IGym {
  id: string;
  name: string;
  address: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ----- User -------------------------------------------------
export interface IUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  gymId?: string;
  publicId: string;   // ej. "AG-4821"
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ----- Exercise (catálogo base) ----------------------------
export type MuscleGroup =
  | 'Pectoral'
  | 'Espalda'
  | 'Hombro'
  | 'Biceps'
  | 'Triceps'
  | 'Cuadriceps'
  | 'Isquiotibiales'
  | 'Gluteos'
  | 'Pantorrillas'
  | 'Core'
  | 'Full Body'
  | 'Cardio';

export type Equipment =
  | 'Barra'
  | 'Mancuernas'
  | 'Máquina'
  | 'Poleas'
  | 'Peso Corporal'
  | 'Kettlebell'
  | 'Bandas';

export interface IExercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  description?: string;
  videoUrl?: string;
  gymId?: string;  // null = global; si tiene valor = custom del gimnasio
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ----- Routine (rutina asignada a un alumno) ----------------

/**
 * Un ejercicio dentro de una rutina.
 * TODOS los campos numéricos son `string` para permitir
 * notaciones libres como "80-90-100-110", "Fallo", "RIR 2"
 */
export interface IRoutineExercise {
  exerciseId: string;
  exerciseName: string;  // Denormalizado para evitar joins al renderizar
  sets: string;          // ej. "4" o "3-4 (según nivel)"
  reps: string;          // ej. "12-10-8-8" o "Fallo" o "AMRAP"
  weight: string;        // ej. "80-90-100-110" o "Peso corporal" o "RIR 2"
  restTime: string;      // ej. "90s" o "1-2 min" o "Mínimo"
  notes?: string;        // ej. "Bajar en 3 segundos, explosivo en la subida"
  order: number;         // Posición del ejercicio en el día
}

export interface IDayRoutine {
  id: string;
  dayName: string;               // ej. "Día 1 - Pecho y Tríceps"
  exercises: IRoutineExercise[];
  order: number;                 // Posición del día en la rutina
}

export interface IRoutine {
  id: string;
  name: string;                  // ej. "Hipertrofia Mes 1"
  studentId: string;
  studentName: string;           // Denormalizado
  professorId: string;
  gymId: string;
  days: IDayRoutine[];
  validFrom?: string;            // ISO date
  validUntil?: string;           // ISO date
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ----- DTOs -------------------------------------------------
export interface CreateRoutineDto {
  name: string;
  studentId: string;
  professorId: string;
  gymId: string;
  days: {
    dayName: string;
    order: number;
    exercises: Omit<IRoutineExercise, 'exerciseName'>[];
  }[];
  validFrom?: string;
  validUntil?: string;
}

export interface UpdateRoutineDto {
  name?: string;
  days?: IDayRoutine[];
  validFrom?: string;
  validUntil?: string;
  isActive?: boolean;
}

export interface CreateExerciseDto {
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  description?: string;
  videoUrl?: string;
  gymId?: string;
}

// ----- API Response Wrapper ---------------------------------
export interface ApiResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: { message: string };
}
