import { createTtlLruCache } from '@/core/cache/ttlLruCache';
import { AppError } from '@/core/errors/appError';
import type { ApiClient } from '@/core/network/apiClient';
import type { ProductCard, ProductImage } from '@/features/product/domain/models';

import { DEFAULT_SEARCH_PAGE_SIZE, type SearchRequest } from '../../domain/models';
import type { SearchRepository } from '../../domain/repository';
import type { SearchCardDto, SearchIndexDto } from '../dto';
import { mapSearchPage } from '../mappers';

const SEARCH_INDEX_TTL_MS = 3_600_000;
const SEARCH_INDEX_CACHE_KEY = 'search-index';

function withHost(image: ProductImage, apiBaseUrl: string): ProductImage {
  if (!apiBaseUrl || image.base.startsWith('http')) {
    return image;
  }

  return { ...image, base: `${apiBaseUrl}${image.base}` };
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new AppError('cancelled', 'Request cancelled');
  }
}

function decodeCursor(cursor: string | null | undefined): number {
  if (!cursor) {
    return 0;
  }

  const offset = Number.parseInt(cursor, 10);
  return Number.isFinite(offset) && offset >= 0 ? offset : 0;
}

function encodeCursor(offset: number): string {
  return String(offset);
}

function matchesQuery(card: SearchCardDto, q: string): boolean {
  if (!q) {
    return true;
  }

  return card.searchText.toLowerCase().includes(q.toLowerCase());
}

function filteredCatalog(catalog: SearchCardDto[], request: SearchRequest): SearchCardDto[] {
  const q = request.q?.trim() ?? '';
  const category = request.category?.trim();

  return catalog.filter((card) => {
    if (category && card.categoryId !== category) {
      return false;
    }

    return matchesQuery(card, q);
  });
}

export function createRemoteSearchDataSource(
  client: ApiClient,
  apiBaseUrl: string,
  options: { now?: () => number } = {},
): SearchRepository {
  const cache = createTtlLruCache<SearchCardDto[]>({
    maxSize: 1,
    ttlMs: SEARCH_INDEX_TTL_MS,
    now: options.now,
  });
  let inflight: Promise<SearchCardDto[]> | null = null;

  async function loadIndex(signal?: AbortSignal): Promise<SearchCardDto[]> {
    throwIfAborted(signal);

    const cached = cache.get(SEARCH_INDEX_CACHE_KEY);

    if (cached) {
      return cached;
    }

    if (!inflight) {
      inflight = client
        .get<SearchIndexDto>('/v1/search/index.json', { signal })
        .then((payload) => {
          if (!Array.isArray(payload.data)) {
            throw new AppError('parse', 'Search index payload could not be mapped');
          }

          cache.set(SEARCH_INDEX_CACHE_KEY, payload.data);
          return payload.data;
        })
        .finally(() => {
          inflight = null;
        });
    }

    const catalog = await inflight;
    throwIfAborted(signal);
    return catalog;
  }

  return {
    async search(request) {
      const catalog = await loadIndex(request.signal);
      const limit = request.limit && request.limit > 0 ? request.limit : DEFAULT_SEARCH_PAGE_SIZE;
      const items = filteredCatalog(catalog, request);
      const offset = decodeCursor(request.cursor);
      const slice = items.slice(offset, offset + limit);
      const nextOffset = offset + slice.length;
      const page = mapSearchPage(slice, {
        nextCursor: nextOffset < items.length ? encodeCursor(nextOffset) : null,
        hasMore: nextOffset < items.length,
        limit,
      });

      return {
        ...page,
        items: page.items.map((card: ProductCard) => ({
          ...card,
          image: withHost(card.image, apiBaseUrl),
        })),
      };
    },
  };
}
