// packages/api/src/shared/repositories/IRepository.ts
// Contrato base que todas las implementaciones (JSON, Mongo, etc.) deben cumplir.
// Para cambiar de adaptador: solo crear una nueva clase que implemente esta interfaz.

export interface IRepository<T> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  findWhere(predicate: Partial<T>): Promise<T[]>;
  create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  update(id: string, data: Partial<Omit<T, 'id' | 'createdAt' | 'updatedAt'>>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
}
