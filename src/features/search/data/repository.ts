import type { SearchRepository } from '../domain/repository';

export type { SearchRepository } from '../domain/repository';

export function createSearchRepository(source: SearchRepository): SearchRepository {
  return {
    search(request) {
      return source.search(request);
    },
  };
}
