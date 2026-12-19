import { normalizeSearchQuery } from '../domain/usecases';

export function searchCacheKey(q: string, category?: string | null): string {
  return `${normalizeSearchQuery(q)}|${category?.trim() ?? ''}`;
}
