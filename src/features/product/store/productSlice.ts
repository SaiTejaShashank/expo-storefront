import { createEntityAdapter, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Product, ProductCard } from '../domain/models';
import { detailKeyFor } from './productKeys';
import { fetchProductDetail, fetchSimilarProducts } from './productThunks';

export { FEATURED_DETAIL_KEY, detailKeyFor } from './productKeys';

export type ProductEntity = ProductCard & {
  sizes?: Product['sizes'];
  colors?: Product['colors'];
  description?: Product['description'];
  updatedAt?: string;
};

export type DetailRequestStatus = 'idle' | 'loading' | 'content' | 'error' | 'notFound';

export type DetailStatus = {
  status: DetailRequestStatus;
  error: string | null;
  requestId: string | null;
  productId: string | null;
  priceRefreshing: boolean;
};

export type SimilarRequestStatus = 'idle' | 'loading' | 'content' | 'hidden';
export type SimilarPageStatus = 'idle' | 'loadingMore' | 'pageError';

export type SimilarStatus = {
  ids: string[];
  nextCursor: string | null;
  hasMore: boolean;
  status: SimilarRequestStatus;
  pageStatus: SimilarPageStatus;
  requestId: string | null;
};

export const productsAdapter = createEntityAdapter<ProductEntity>();

const EMPTY_DETAIL_STATUS: DetailStatus = {
  status: 'idle',
  error: null,
  requestId: null,
  productId: null,
  priceRefreshing: false,
};

const EMPTY_SIMILAR_STATUS: SimilarStatus = {
  ids: [],
  nextCursor: null,
  hasMore: false,
  status: 'idle',
  pageStatus: 'idle',
  requestId: null,
};

const emptyDetailStatus = (): DetailStatus => EMPTY_DETAIL_STATUS;

const emptySimilarStatus = (): SimilarStatus => EMPTY_SIMILAR_STATUS;

function isFullProduct(entity: ProductEntity): entity is Product {
  return Array.isArray(entity.sizes) && typeof entity.updatedAt === 'string';
}

function shouldReplaceEntity(
  existing: ProductEntity | undefined,
  incoming: ProductEntity,
): boolean {
  if (!existing) {
    return true;
  }

  if (incoming.updatedAt) {
    if (existing.updatedAt !== incoming.updatedAt) {
      return true;
    }

    return (
      isFullProduct(incoming) &&
      (existing.price.amount !== incoming.price.amount ||
        existing.price.currency !== incoming.price.currency ||
        existing.price.compareAt !== incoming.price.compareAt)
    );
  }

  return !isFullProduct(existing);
}

export function upsertProductEntities(
  state: ReturnType<typeof productsAdapter.getInitialState>,
  entities: ProductEntity[],
): void {
  const next = entities.filter((entity) => shouldReplaceEntity(state.entities[entity.id], entity));

  if (next.length > 0) {
    productsAdapter.upsertMany(state, next);
  }
}

const initialState = productsAdapter.getInitialState({
  detailStatus: {} as Record<string, DetailStatus>,
  similar: {} as Record<string, SimilarStatus>,
});

export type ProductState = typeof initialState;

export function selectDetailStatus(state: ProductState, key: string): DetailStatus {
  return state.detailStatus[key] ?? emptyDetailStatus();
}

export function selectSimilarStatus(state: ProductState, productId: string): SimilarStatus {
  return state.similar[productId] ?? emptySimilarStatus();
}

const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    upsertProducts(state, action: PayloadAction<ProductEntity[]>) {
      upsertProductEntities(state, action.payload);
    },
    sizeSelected(_state, _action: PayloadAction<{ productId: string; size: string }>) {
      return;
    },
    detailPending(
      state,
      action: PayloadAction<{ key: string; requestId: string; productId: string | null }>,
    ) {
      const { key, requestId, productId } = action.payload;
      state.detailStatus[key] = {
        status: 'loading',
        error: null,
        requestId,
        productId,
        priceRefreshing: false,
      };
    },
    detailFromCache(
      state,
      action: PayloadAction<{ key: string; requestId: string; product: Product }>,
    ) {
      const current = state.detailStatus[action.payload.key];

      if (!current || current.requestId !== action.payload.requestId) {
        return;
      }

      upsertProductEntities(state, [action.payload.product]);
      state.detailStatus[action.payload.key] = {
        status: 'content',
        error: null,
        requestId: action.payload.requestId,
        productId: action.payload.product.id,
        priceRefreshing: true,
      };
    },
    detailFulfilled(
      state,
      action: PayloadAction<{ key: string; requestId: string; product: Product }>,
    ) {
      const current = state.detailStatus[action.payload.key];

      if (!current || current.requestId !== action.payload.requestId) {
        return;
      }

      upsertProductEntities(state, [action.payload.product]);
      state.detailStatus[action.payload.key] = {
        status: 'content',
        error: null,
        requestId: action.payload.requestId,
        productId: action.payload.product.id,
        priceRefreshing: false,
      };
    },
    detailRejected(
      state,
      action: PayloadAction<{
        key: string;
        requestId: string;
        status: 'error' | 'notFound';
        error: string;
      }>,
    ) {
      const current = state.detailStatus[action.payload.key];

      if (!current || current.requestId !== action.payload.requestId) {
        return;
      }

      state.detailStatus[action.payload.key] = {
        ...current,
        status: action.payload.status,
        error: action.payload.error,
        productId: null,
      };
    },
    similarPending(
      state,
      action: PayloadAction<{ productId: string; requestId: string; mode: 'first' | 'more' }>,
    ) {
      const current = selectSimilarStatus(state, action.payload.productId);
      state.similar[action.payload.productId] = {
        ...current,
        status: action.payload.mode === 'first' ? 'loading' : current.status,
        pageStatus: action.payload.mode === 'more' ? 'loadingMore' : 'idle',
        requestId: action.payload.requestId,
      };
    },
    similarFulfilled(
      state,
      action: PayloadAction<{
        productId: string;
        requestId: string;
        mode: 'first' | 'more';
        items: ProductCard[];
        nextCursor: string | null;
        hasMore: boolean;
      }>,
    ) {
      const current = state.similar[action.payload.productId];

      if (!current || current.requestId !== action.payload.requestId) {
        return;
      }

      upsertProductEntities(state, action.payload.items);
      const incomingIds = action.payload.items.map((item) => item.id);
      state.similar[action.payload.productId] = {
        ids: action.payload.mode === 'more' ? [...current.ids, ...incomingIds] : incomingIds,
        nextCursor: action.payload.nextCursor,
        hasMore: action.payload.hasMore,
        status: 'content',
        pageStatus: 'idle',
        requestId: action.payload.requestId,
      };
    },
    similarRejected(
      state,
      action: PayloadAction<{ productId: string; requestId: string; mode: 'first' | 'more' }>,
    ) {
      const current = state.similar[action.payload.productId];

      if (!current || current.requestId !== action.payload.requestId) {
        return;
      }

      if (action.payload.mode === 'first') {
        state.similar[action.payload.productId] = {
          ...emptySimilarStatus(),
          status: 'hidden',
          requestId: action.payload.requestId,
        };
        return;
      }

      state.similar[action.payload.productId] = {
        ...current,
        pageStatus: 'pageError',
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductDetail.pending, (state, action) => {
        const key = detailKeyFor(action.meta.arg.productId);
        state.detailStatus[key] = {
          status: 'loading',
          error: null,
          requestId: action.meta.requestId,
          productId: action.meta.arg.productId ?? null,
          priceRefreshing: false,
        };
      })
      .addCase(fetchProductDetail.fulfilled, (state, action) => {
        const key = detailKeyFor(action.meta.arg.productId);
        const current = state.detailStatus[key];

        if (!current || current.requestId !== action.meta.requestId) {
          return;
        }

        upsertProductEntities(state, [action.payload]);
        state.detailStatus[key] = {
          status: 'content',
          error: null,
          requestId: action.meta.requestId,
          productId: action.payload.id,
          priceRefreshing: false,
        };
      })
      .addCase(fetchProductDetail.rejected, (state, action) => {
        const key = detailKeyFor(action.meta.arg.productId);
        const current = state.detailStatus[key];

        if (!current || current.requestId !== action.meta.requestId) {
          return;
        }

        if (action.meta.aborted || action.payload?.code === 'cancelled') {
          if (current.status === 'loading') {
            state.detailStatus[key] = {
              ...current,
              status: 'idle',
              error: null,
              priceRefreshing: false,
            };
          } else if (current.priceRefreshing) {
            state.detailStatus[key] = {
              ...current,
              priceRefreshing: false,
            };
          }
          return;
        }

        if (current.status === 'content' && current.productId) {
          state.detailStatus[key] = {
            ...current,
            priceRefreshing: false,
            error: action.payload?.message ?? action.error.message ?? null,
          };
          return;
        }

        const notFound = action.payload?.code === 'notFound';
        state.detailStatus[key] = {
          ...current,
          status: notFound ? 'notFound' : 'error',
          error: action.payload?.message ?? action.error.message ?? 'Could not load this product',
          productId: null,
          priceRefreshing: false,
        };
      })
      .addCase(fetchSimilarProducts.pending, (state, action) => {
        const { productId, mode } = action.meta.arg;
        const current = selectSimilarStatus(state, productId);
        state.similar[productId] = {
          ...current,
          status: mode === 'first' ? 'loading' : current.status,
          pageStatus: mode === 'more' ? 'loadingMore' : 'idle',
          requestId: action.meta.requestId,
        };
      })
      .addCase(fetchSimilarProducts.fulfilled, (state, action) => {
        const { productId, mode } = action.meta.arg;
        const current = state.similar[productId];

        if (!current || current.requestId !== action.meta.requestId) {
          return;
        }

        upsertProductEntities(state, action.payload.items);
        const incomingIds = action.payload.items.map((item) => item.id);
        state.similar[productId] = {
          ids: mode === 'more' ? [...current.ids, ...incomingIds] : incomingIds,
          nextCursor: action.payload.nextCursor,
          hasMore: action.payload.hasMore,
          status: 'content',
          pageStatus: 'idle',
          requestId: action.meta.requestId,
        };
      })
      .addCase(fetchSimilarProducts.rejected, (state, action) => {
        const { productId, mode } = action.meta.arg;
        const current = state.similar[productId];

        if (!current || current.requestId !== action.meta.requestId) {
          return;
        }

        if (action.meta.aborted || action.payload?.code === 'cancelled') {
          state.similar[productId] = {
            ...current,
            status: mode === 'first' && current.status === 'loading' ? 'idle' : current.status,
            pageStatus: 'idle',
          };
          return;
        }

        if (mode === 'first') {
          state.similar[productId] = {
            ...emptySimilarStatus(),
            status: 'hidden',
            requestId: action.meta.requestId,
          };
          return;
        }

        state.similar[productId] = {
          ...current,
          pageStatus: 'pageError',
        };
      });
  },
});

export const {
  upsertProducts,
  sizeSelected,
  detailPending,
  detailFromCache,
  detailFulfilled,
  detailRejected,
  similarPending,
  similarFulfilled,
  similarRejected,
} = productSlice.actions;

export const productReducer = productSlice.reducer;
