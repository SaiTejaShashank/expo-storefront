import { useCallback, useEffect, useReducer, useRef, useState } from 'react';

import { useContainer } from '@/app-di/ContainerProvider';
import { isAppError } from '@/core/errors/appError';
import { resolvePdpSections } from '@/core/remote-config/sectionRegistry';

import type { ProductPreview } from '../../domain/models';
import {
  createInitialState,
  productDetailReducer,
  type ProductDetailState,
} from './productDetailReducer';

export type ProductDetailViewModelArgs = {
  productId?: string;
  preview?: ProductPreview;
};

export type ProductDetailActions = {
  retry: () => void;
  selectSize: (code: string) => void;
  addToBag: () => void;
  clearToast: () => void;
  loadMoreSimilar: () => void;
  retrySimilarPage: () => void;
  onTransitionEnd: () => void;
};

export function useProductDetailViewModel({ productId, preview }: ProductDetailViewModelArgs): {
  state: ProductDetailState;
  actions: ProductDetailActions;
} {
  const container = useContainer();
  const sections = resolvePdpSections(container.remoteConfig.getConfig().screens.pdp.sections);
  const [state, dispatch] = useReducer(
    productDetailReducer,
    createInitialState(preview ?? null, sections),
  );
  const requestIdRef = useRef(0);
  const similarRequestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const similarAbortRef = useRef<AbortController | null>(null);
  const [transitionEnded, setTransitionEnded] = useState(false);

  const loadDetail = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    abortRef.current?.abort();
    similarAbortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    dispatch({ type: 'loadStart', preview: preview ?? null });

    try {
      const product = productId
        ? await container.getProductDetail(productId, { signal: controller.signal })
        : await container.getFeaturedProduct({ signal: controller.signal });

      if (requestId !== requestIdRef.current) {
        return;
      }

      dispatch({ type: 'detailSuccess', product });
    } catch (error) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      if (isAppError(error) && error.code === 'cancelled') {
        return;
      }

      if (isAppError(error) && error.code === 'notFound') {
        dispatch({ type: 'detailNotFound' });
        return;
      }

      dispatch({ type: 'detailError' });
    }
  }, [container, preview, productId]);

  const loadSimilar = useCallback(
    async (cursor: string | null, mode: 'first' | 'more') => {
      const product = state.product;

      if (!product) {
        return;
      }

      const requestId = similarRequestIdRef.current + 1;
      similarRequestIdRef.current = requestId;
      similarAbortRef.current?.abort();
      const controller = new AbortController();
      similarAbortRef.current = controller;

      dispatch({ type: mode === 'first' ? 'similarStart' : 'similarLoadMore' });

      try {
        const page = await container.getSimilarProducts(product.id, cursor, {
          signal: controller.signal,
        });

        if (requestId !== similarRequestIdRef.current) {
          return;
        }

        const items = mode === 'more' ? [...state.similar.items, ...page.items] : page.items;
        dispatch({
          type: 'similarSuccess',
          items,
          nextCursor: page.nextCursor,
          hasMore: page.hasMore,
        });
      } catch (error) {
        if (requestId !== similarRequestIdRef.current) {
          return;
        }

        if (isAppError(error) && error.code === 'cancelled') {
          return;
        }

        dispatch({ type: mode === 'first' ? 'similarHide' : 'similarPageError' });
      }
    },
    [container, state.product, state.similar.items],
  );

  useEffect(() => {
    void loadDetail();

    return () => {
      abortRef.current?.abort();
      similarAbortRef.current?.abort();
    };
  }, [loadDetail]);

  useEffect(() => {
    let cancelled = false;

    void container
      .getCategories()
      .then((categories) => {
        if (!cancelled) {
          dispatch({ type: 'categoriesLoaded', categories });
        }
      })
      .catch(() => {
        if (!cancelled) {
          dispatch({ type: 'categoriesLoaded', categories: [] });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [container]);

  useEffect(() => {
    if (state.status === 'content' && transitionEnded && state.similar.status === 'idle') {
      void loadSimilar(null, 'first');
    }
  }, [loadSimilar, state.similar.status, state.status, transitionEnded]);

  const retry = useCallback(() => {
    void loadDetail();
  }, [loadDetail]);

  const selectSize = useCallback((code: string) => {
    dispatch({ type: 'selectSize', code });
  }, []);

  const addToBag = useCallback(() => {
    dispatch({ type: 'addToBag' });
  }, []);

  const clearToast = useCallback(() => {
    dispatch({ type: 'clearToast' });
  }, []);

  const loadMoreSimilar = useCallback(() => {
    if (
      state.similar.status === 'loadingMore' ||
      state.similar.status === 'skeleton' ||
      !state.similar.hasMore
    ) {
      return;
    }

    void loadSimilar(state.similar.nextCursor, 'more');
  }, [loadSimilar, state.similar.hasMore, state.similar.nextCursor, state.similar.status]);

  const retrySimilarPage = useCallback(() => {
    void loadSimilar(state.similar.nextCursor, 'more');
  }, [loadSimilar, state.similar.nextCursor]);

  const onTransitionEnd = useCallback(() => {
    setTransitionEnded(true);
  }, []);

  return {
    state,
    actions: {
      retry,
      selectSize,
      addToBag,
      clearToast,
      loadMoreSimilar,
      retrySimilarPage,
      onTransitionEnd,
    },
  };
}
