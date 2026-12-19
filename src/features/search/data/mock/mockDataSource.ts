import { env } from '@/core/config/env';
import { AppError } from '@/core/errors/appError';
import type { ProductCard, ProductImage } from '@/features/product/domain/models';

import { DEFAULT_SEARCH_PAGE_SIZE, type SearchRequest } from '../../domain/models';
import type { SearchRepository } from '../../domain/repository';
import type { SearchCardDto } from '../dto';
import { mapSearchPage } from '../mappers';
import searchIndexFixture from './fixtures/search-index.json';

const DEV_LATENCY_MS = 250;

type MockKnob = {
  search: 'ok' | 'error' | 'pageError';
  latencyMs: number;
};

const defaultKnob: MockKnob = {
  search: 'ok',
  latencyMs:
    typeof __DEV__ !== 'undefined' && __DEV__ && process.env.NODE_ENV !== 'test'
      ? DEV_LATENCY_MS
      : 0,
};

let knob: MockKnob = { ...defaultKnob };

export function setSearchMockKnob(next: Partial<MockKnob>): void {
  knob = { ...knob, ...next };
}

export function resetSearchMockKnob(): void {
  knob = { ...defaultKnob };
}

const catalog = (searchIndexFixture as { data: SearchCardDto[] }).data;

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new AppError('cancelled', 'Request cancelled');
  }
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) {
    throwIfAborted(signal);
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new AppError('cancelled', 'Request cancelled'));
    };

    if (signal?.aborted) {
      onAbort();
      return;
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function withHost(image: ProductImage): ProductImage {
  if (!env.apiBaseUrl || image.base.startsWith('http')) {
    return image;
  }

  return { ...image, base: `${env.apiBaseUrl}${image.base}` };
}

function withHostCard(card: ProductCard): ProductCard {
  return { ...card, image: withHost(card.image) };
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

  const needle = q.toLowerCase();
  return (
    card.searchText.toLowerCase().includes(needle) ||
    card.title.toLowerCase().includes(needle) ||
    card.brand.toLowerCase().includes(needle)
  );
}

function filteredCatalog(request: SearchRequest): SearchCardDto[] {
  const q = request.q?.trim() ?? '';
  const category = request.category?.trim();

  return catalog.filter((card) => {
    if (category && card.categoryId !== category) {
      return false;
    }

    return matchesQuery(card, q);
  });
}

export function createMockSearchDataSource(): SearchRepository {
  return {
    async search(request) {
      await delay(knob.latencyMs, request.signal);

      const cursor = request.cursor ?? null;

      if (knob.search === 'error' || (knob.search === 'pageError' && cursor)) {
        throw new AppError('server', 'Could not load search results');
      }

      const limit = request.limit && request.limit > 0 ? request.limit : DEFAULT_SEARCH_PAGE_SIZE;
      const items = filteredCatalog(request);
      const offset = decodeCursor(cursor);
      const slice = items.slice(offset, offset + limit);
      const nextOffset = offset + slice.length;
      const page = mapSearchPage(slice, {
        nextCursor: nextOffset < items.length ? encodeCursor(nextOffset) : null,
        hasMore: nextOffset < items.length,
        limit,
      });

      return {
        ...page,
        items: page.items.map(withHostCard),
      };
    },
  };
}
