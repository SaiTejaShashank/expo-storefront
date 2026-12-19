import { env } from '@/core/config/env';
import { AppError } from '@/core/errors/appError';

import type { Product, ProductCard, ProductImage } from '../../domain/models';
import type { PageEnvelopeDto, ProductCardDto, ProductDetailDto } from '../dto';
import { mapPage, mapProduct, mapSimilarProducts } from '../mappers';
import type { ProductQuery, ProductRepository } from '../../domain/repository';
import featuredFixture from './fixtures/featured.json';
import notFoundFixture from './fixtures/not-found.json';
import similarNextFixture from './fixtures/similar-next.json';
import similarStartFixture from './fixtures/similar-start.json';
import toteFixture from './fixtures/acc-canvas-tote-beige.json';
import sunglassesFixture from './fixtures/acc-aviator-sunglasses-gold.json';
import tigerBlackFixture from './fixtures/tiger-tee-black.json';
import tigerRedFixture from './fixtures/tiger-tee-red.json';
import searchIndexFixture from '@/features/search/data/mock/fixtures/search-index.json';

const FEATURED_ID = 'tiger-tee-red';
const SIMILAR_PAGE_SIZE = 4;
const DEV_LATENCY_MS = 250;

type SearchCard = ProductCardDto & { searchText: string };

type MockKnob = {
  detail: 'ok' | 'error' | 'notFound';
  similar: 'ok' | 'error' | 'pageError';
  latencyMs: number;
};

const defaultKnob: MockKnob = {
  detail: 'ok',
  similar: 'ok',
  latencyMs:
    typeof __DEV__ !== 'undefined' && __DEV__ && process.env.NODE_ENV !== 'test'
      ? DEV_LATENCY_MS
      : 0,
};

let knob: MockKnob = { ...defaultKnob };

export function setMockKnob(next: Partial<MockKnob>): void {
  knob = { ...knob, ...next };
}

export function resetMockKnob(): void {
  knob = { ...defaultKnob };
}

const detailFixtures: Record<string, ProductDetailDto> = {
  [FEATURED_ID]: (tigerRedFixture as { data: ProductDetailDto }).data,
  'tiger-tee-black': (tigerBlackFixture as { data: ProductDetailDto }).data,
  'acc-canvas-tote-beige': (toteFixture as { data: ProductDetailDto }).data,
  'acc-aviator-sunglasses-gold': (sunglassesFixture as { data: ProductDetailDto }).data,
};

const catalog = (searchIndexFixture as { data: SearchCard[] }).data;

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

function withHostProduct(product: Product): Product {
  return { ...product, image: withHost(product.image) };
}

function requireProduct(product: Product | undefined, id: string): Product {
  if (!product) {
    throw new AppError('parse', `Product ${id} could not be mapped`);
  }

  return withHostProduct(product);
}

function cardWithoutSearch(card: SearchCard): ProductCardDto {
  return {
    id: card.id,
    title: card.title,
    brand: card.brand,
    categoryId: card.categoryId,
    price: card.price,
    image: card.image,
  };
}

function detailFor(id: string): ProductDetailDto | undefined {
  const fixture = detailFixtures[id];

  if (fixture) {
    return fixture;
  }

  const card = catalog.find((item) => item.id === id);

  if (!card) {
    return undefined;
  }

  const red = detailFixtures[FEATURED_ID];

  if (id.startsWith('tiger-tee-') && red) {
    return {
      ...red,
      ...cardWithoutSearch(card),
    };
  }

  return {
    ...cardWithoutSearch(card),
    sizes: [],
    colors: [],
    description: {
      summary: card.title,
      highlights: [],
    },
    updatedAt: red?.updatedAt ?? '2026-12-10T09:00:00Z',
  };
}

function decodeCursor(cursor: string | null): number {
  if (!cursor) {
    return 0;
  }

  const offset = Number.parseInt(cursor, 10);
  return Number.isFinite(offset) && offset >= 0 ? offset : 0;
}

function encodeCursor(offset: number): string {
  return String(offset);
}

function similarPage(productId: string, cursor: string | null): PageEnvelopeDto<ProductCardDto[]> {
  if (productId === FEATURED_ID && (cursor === null || cursor === 'start')) {
    return similarStartFixture as PageEnvelopeDto<ProductCardDto[]>;
  }

  if (
    productId === FEATURED_ID &&
    cursor === (similarStartFixture as PageEnvelopeDto<ProductCardDto[]>).page.nextCursor
  ) {
    return similarNextFixture as PageEnvelopeDto<ProductCardDto[]>;
  }

  const offset = decodeCursor(cursor);
  const items = catalog.filter((item) => item.id !== productId).map(cardWithoutSearch);
  const slice = items.slice(offset, offset + SIMILAR_PAGE_SIZE);
  const nextOffset = offset + slice.length;

  return {
    data: slice,
    page: {
      nextCursor: nextOffset < items.length ? encodeCursor(nextOffset) : null,
      hasMore: nextOffset < items.length,
      limit: SIMILAR_PAGE_SIZE,
    },
  };
}

async function guardDetail(query?: ProductQuery): Promise<void> {
  await delay(knob.latencyMs, query?.signal);

  if (knob.detail === 'error') {
    throw new AppError('server', 'Could not load product');
  }

  if (knob.detail === 'notFound') {
    throw new AppError('notFound', notFoundFixture.error.message);
  }
}

export function createMockProductDataSource(): ProductRepository {
  return {
    async getFeatured(query) {
      await guardDetail(query);
      const product =
        detailFor(FEATURED_ID) ?? (featuredFixture as { data: ProductDetailDto }).data;
      return requireProduct(mapProduct(product), FEATURED_ID);
    },
    async getProduct(id, query) {
      await guardDetail(query);
      const detail = detailFor(id);

      if (!detail) {
        throw new AppError('notFound', notFoundFixture.error.message);
      }

      return requireProduct(mapProduct(detail), id);
    },
    async getSimilar(id, cursor, query) {
      await delay(knob.latencyMs, query?.signal);

      if (knob.similar === 'error' || (knob.similar === 'pageError' && cursor)) {
        throw new AppError('server', 'Could not load similar products');
      }

      const page = similarPage(id, cursor);
      return mapPage(mapSimilarProducts(page.data, id).map(withHostCard), page.page);
    },
  };
}
