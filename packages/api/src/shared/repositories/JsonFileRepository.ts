// packages/api/src/shared/repositories/JsonFileRepository.ts
// Implementación de IRepository que persiste datos en archivos .json locales.
// Para migrar a MongoDB: crear MongoRepository<T> que implemente IRepository<T>
// y cambiar el provider en el factory.

import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { IRepository } from './IRepository';

const DATA_DIR = path.join(process.cwd(), 'data');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export class JsonFileRepository<T extends { id: string; createdAt: string; updatedAt: string }>
  implements IRepository<T>
{
  private filePath: string;

  constructor(collectionName: string) {
    ensureDataDir();
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);

    // Crea el archivo vacío si no existe
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), 'utf-8');
    }
  }

  private readAll(): T[] {
    const raw = fs.readFileSync(this.filePath, 'utf-8');
    return JSON.parse(raw) as T[];
  }

  private writeAll(data: T[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  async findAll(): Promise<T[]> {
    return this.readAll();
  }

  async findById(id: string): Promise<T | null> {
    const all = this.readAll();
    return all.find((item) => item.id === id) ?? null;
  }

  async findWhere(predicate: Partial<T>): Promise<T[]> {
    const all = this.readAll();
    return all.filter((item) =>
      Object.entries(predicate).every(
        ([key, value]) => (item as Record<string, unknown>)[key] === value,
      ),
    );
  }

  async create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
    const all = this.readAll();
    const now = new Date().toISOString();
    const newItem = {
      ...data,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    } as unknown as T;
    all.push(newItem);
    this.writeAll(all);
    return newItem;
  }

  async update(
    id: string,
    data: Partial<Omit<T, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<T | null> {
    const all = this.readAll();
    const index = all.findIndex((item) => item.id === id);
    if (index === -1) return null;
    const updated = {
      ...all[index],
      ...data,
      updatedAt: new Date().toISOString(),
    } as T;
    all[index] = updated;
    this.writeAll(all);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const all = this.readAll();
    const filtered = all.filter((item) => item.id !== id);
    if (filtered.length === all.length) return false;
    this.writeAll(filtered);
    return true;
  }
}
