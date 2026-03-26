// packages/api/src/modules/user/user.service.ts
import { IUser } from '@antigravity/shared';
import { AppError } from '@/shared/utils/appError';
import { createRepository } from '@/shared/repositories/repositoryFactory';
import { IRepository } from '@/shared/repositories/IRepository';

export class UserService {
  private repo: IRepository<IUser>;

  constructor() {
    this.repo = createRepository<IUser>('users');
  }

  async findAll(): Promise<IUser[]> {
    return this.repo.findAll();
  }

  async findStudentsByGym(gymId: string): Promise<IUser[]> {
    const users = await this.repo.findAll();
    return users.filter((u) => u.gymId === gymId && u.role === 'student' && u.isActive);
  }

  async findById(id: string): Promise<IUser> {
    const user = await this.repo.findById(id);
    if (!user) throw new AppError('Usuario no encontrado', 404);
    return user;
  }

  async findByPublicId(publicId: string): Promise<IUser> {
    const users = await this.repo.findWhere({ publicId } as Partial<IUser>);
    if (!users.length) throw new AppError('Alumno no encontrado con ese publicId', 404);
    return users[0];
  }
}
