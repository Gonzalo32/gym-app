// packages/api/src/modules/exercise/exercise.service.ts
import { IExercise } from '@antigravity/shared';
import { AppError } from '@/shared/utils/appError';
import { createRepository } from '@/shared/repositories/repositoryFactory';
import { IRepository } from '@/shared/repositories/IRepository';

export class ExerciseService {
  private repo: IRepository<IExercise>;

  constructor() {
    this.repo = createRepository<IExercise>('exercises');
  }

  async findAll(search?: string, muscleGroup?: string): Promise<IExercise[]> {
    let exercises = await this.repo.findAll();

    // Filtrar inactivos
    exercises = exercises.filter((e) => e.isActive);

    // Filtrar por grupo muscular
    if (muscleGroup) {
      exercises = exercises.filter((e) => e.muscleGroup === muscleGroup);
    }

    // Búsqueda de texto en nombre y descripción
    if (search) {
      const query = search.toLowerCase();
      exercises = exercises.filter(
        (e) =>
          e.name.toLowerCase().includes(query) ||
          e.muscleGroup.toLowerCase().includes(query) ||
          (e.description?.toLowerCase().includes(query) ?? false),
      );
    }

    return exercises;
  }

  async findById(id: string): Promise<IExercise> {
    const exercise = await this.repo.findById(id);
    if (!exercise) throw new AppError('Ejercicio no encontrado', 404);
    return exercise;
  }

  async create(data: Omit<IExercise, 'id' | 'createdAt' | 'updatedAt'>): Promise<IExercise> {
    return this.repo.create(data);
  }

  async update(id: string, data: Partial<IExercise>): Promise<IExercise> {
    const updated = await this.repo.update(id, data);
    if (!updated) throw new AppError('Ejercicio no encontrado', 404);
    return updated;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    // Soft delete: solo marcar como inactivo
    const updated = await this.repo.update(id, { isActive: false });
    if (!updated) throw new AppError('Ejercicio no encontrado', 404);
    return { deleted: true };
  }
}
