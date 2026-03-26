// packages/api/src/shared/repositories/repositoryFactory.ts
// Factory: decide qué implementación de repositorio usar según DATA_ADAPTER.
// Para agregar Mongo: importar MongoRepository y agregarlo como case 'mongo'.

import { env } from '@/config/env';
import { IRepository } from './IRepository';
import { JsonFileRepository } from './JsonFileRepository';

export function createRepository<T extends { id: string; createdAt: string; updatedAt: string }>(
  collectionName: string,
): IRepository<T> {
  switch (env.dataAdapter) {
    case 'json':
      return new JsonFileRepository<T>(collectionName);
    // case 'mongo':
    //   return new MongoRepository<T>(collectionName);
    default:
      throw new Error(`[repositoryFactory] Adaptador desconocido: ${env.dataAdapter}`);
  }
}
