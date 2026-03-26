// packages/api/src/modules/routine/routine.service.ts
import { IRoutine, IDayRoutine, IRoutineExercise, CreateRoutineDto, UpdateRoutineDto } from '@antigravity/shared';
import { AppError } from '@/shared/utils/appError';
import { createRepository } from '@/shared/repositories/repositoryFactory';
import { IRepository } from '@/shared/repositories/IRepository';
import { UserService } from '../user/user.service';
import { ExerciseService } from '../exercise/exercise.service';
import { v4 as uuidv4 } from 'uuid';

export class RoutineService {
  private repo: IRepository<IRoutine>;
  private userService = new UserService();
  private exerciseService = new ExerciseService();

  constructor() {
    this.repo = createRepository<IRoutine>('routines');
  }

  async findAll(): Promise<IRoutine[]> {
    return this.repo.findAll();
  }

  async findByStudent(studentId: string): Promise<IRoutine[]> {
    return this.repo.findWhere({ studentId } as Partial<IRoutine>);
  }

  async findByProfessor(professorId: string): Promise<IRoutine[]> {
    return this.repo.findWhere({ professorId } as Partial<IRoutine>);
  }

  async findById(id: string): Promise<IRoutine> {
    const routine = await this.repo.findById(id);
    if (!routine) throw new AppError('Rutina no encontrada', 404);
    return routine;
  }

  async create(dto: CreateRoutineDto): Promise<IRoutine> {
    // Validar que el alumno existe
    const student = await this.userService.findById(dto.studentId);

    // Construir los días con ejercicios resueltos (denormalizando los nombres)
    const days: IDayRoutine[] = await Promise.all(
      dto.days.map(async (dayDto) => {
        const exercises: IRoutineExercise[] = await Promise.all(
          dayDto.exercises.map(async (exDto, index) => {
            const exercise = await this.exerciseService.findById(exDto.exerciseId);
            return {
              ...exDto,
              exerciseName: exercise.name,
              order: exDto.order ?? index,
            } as IRoutineExercise;
          }),
        );

        return {
          id: uuidv4(),
          dayName: dayDto.dayName,
          order: dayDto.order,
          exercises,
        };
      }),
    );

    const routineData = {
      name: dto.name,
      studentId: dto.studentId,
      studentName: student.name,
      professorId: dto.professorId,
      gymId: dto.gymId,
      days,
      validFrom: dto.validFrom,
      validUntil: dto.validUntil,
      isActive: true,
    };

    return this.repo.create(routineData);
  }

  async update(id: string, dto: UpdateRoutineDto): Promise<IRoutine> {
    const updated = await this.repo.update(id, dto);
    if (!updated) throw new AppError('Rutina no encontrada', 404);
    return updated;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const deleted = await this.repo.delete(id);
    if (!deleted) throw new AppError('Rutina no encontrada', 404);
    return { deleted: true };
  }
}
