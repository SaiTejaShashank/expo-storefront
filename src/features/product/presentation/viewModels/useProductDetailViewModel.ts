import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useExperiment } from '@/core/experiments/useExperiment';
import { selectCategoryNavigation, selectPdpSections } from '@/core/remote-config/selectors';
import { resolvePdpSections } from '@/core/remote-config/sectionRegistry';
import { useAppDispatch, useAppSelector } from '@/core/store/hooks';

import { selectBagCount, selectBagLineQty } from '@/features/bag/store/bagSelectors';
import { addBagLine, removeBagLine } from '@/features/bag/store/bagSlice';
import { selectCategories } from '@/features/catalog/store/catalogSelectors';
import { fetchCategories } from '@/features/catalog/store/catalogThunks';
import type { ProductPreview } from '../../domain/models';
import {
  makeSelectDetailStatus,
  makeSelectProductDetail,
  makeSelectSimilarCards,
  makeSelectSimilarStatus,
} from '../../store/productSelectors';
import { sizeSelected } from '../../store/productSlice';
import { fetchProductDetail, fetchSimilarProducts } from '../../store/productThunks';
import type {
  DetailStatus,
  ProductDetailState,
  SimilarState,
  SimilarStatus,
} from './productDetailReducer';

export type ProductDetailViewModelArgs = {
  productId?: string;
  preview?: ProductPreview;
};

export type ProductDetailActions = {
  retry: () => void;
  refetchFeatured: () => void;
  selectSize: (code: string) => void;
  addToBag: () => void;
  clearToast: () => void;
  loadMoreSimilar: () => void;
  retrySimilarPage: () => void;
  onTransitionEnd: () => void;
};

function toScreenStatus(
  requestStatus: string,
  preview: ProductPreview | null,
  hasProduct: boolean,
): DetailStatus {
  if (requestStatus === 'content' && hasProduct) {
    return 'content';
  }

  if (requestStatus === 'error') {
    return 'error';
  }

  if (requestStatus === 'notFound') {
    return 'notFound';
  }

  return preview ? 'preview' : 'skeleton';
}

function toSimilarState(
  status: ReturnType<ReturnType<typeof makeSelectSimilarStatus>>,
  items: SimilarState['items'],
): SimilarState {
  let screenStatus: SimilarStatus = 'idle';

  if (status.pageStatus === 'loadingMore') {
    screenStatus = 'loadingMore';
  } else if (status.pageStatus === 'pageError') {
    screenStatus = 'pageError';
  } else if (status.status === 'loading') {
    screenStatus = 'skeleton';
  } else if (status.status === 'content') {
    screenStatus = 'content';
  } else if (status.status === 'hidden') {
    screenStatus = 'hidden';
  }

  return {
    status: screenStatus,
    items,
    nextCursor: status.nextCursor,
    hasMore: status.hasMore,
  };
}

export function useProductDetailViewModel({ productId, preview }: ProductDetailViewModelArgs): {
  state: ProductDetailState;
  actions: ProductDetailActions;
} {
  const dispatch = useAppDispatch();
  const sections = resolvePdpSections(useAppSelector(selectPdpSections));
  const categoryNavigation = useAppSelector(selectCategoryNavigation);
  const { variant: addToBagVariant } = useExperiment('pdp_add_to_bag_cta');
  const selectDetailStatus = useMemo(() => makeSelectDetailStatus(), []);
  const selectProductDetail = useMemo(() => makeSelectProductDetail(), []);
  const selectSimilarStatus = useMemo(() => makeSelectSimilarStatus(), []);
  const selectSimilarCards = useMemo(() => makeSelectSimilarCards(), []);
  const detail = useAppSelector((state) => selectDetailStatus(state, productId));
  const product = useAppSelector((state) => selectProductDetail(state, productId));
  const similarProductId = product?.id ?? '';
  const similarStatus = useAppSelector((state) => selectSimilarStatus(state, similarProductId));
  const similarItems = useAppSelector((state) => selectSimilarCards(state, similarProductId));
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const categories = useAppSelector(selectCategories);
  const bagCount = useAppSelector(selectBagCount);
  const bagSize = selectedSize ?? (product && product.sizes.length === 0 ? '' : null);
  const inBag = useAppSelector((state) =>
    product && bagSize !== null ? selectBagLineQty(state, product.id, bagSize) > 0 : false,
  );
  const [toast, setToast] = useState<string | null>(null);
  const [toastKey, setToastKey] = useState(0);
  const [transitionEnded, setTransitionEnded] = useState(false);
  const detailRequestRef = useRef<{ abort: () => void } | null>(null);
  const similarRequestRef = useRef<{ abort: () => void } | null>(null);

  const loadDetail = useCallback(() => {
    detailRequestRef.current?.abort();
    similarRequestRef.current?.abort();
    detailRequestRef.current = dispatch(fetchProductDetail({ productId }));
  }, [dispatch, productId]);

  const loadSimilar = useCallback(
    (cursor: string | null, mode: 'first' | 'more') => {
      if (!product) {
        return;
      }

      similarRequestRef.current?.abort();
      similarRequestRef.current = dispatch(
        fetchSimilarProducts({ productId: product.id, cursor, mode }),
      );
    },
    [dispatch, product],
  );

  useEffect(() => {
    setSelectedSize(null);
    loadDetail();

    return () => {
      detailRequestRef.current?.abort();
      similarRequestRef.current?.abort();
    };
  }, [loadDetail]);

  useEffect(() => {
    const request = dispatch(fetchCategories());

    return () => {
      request.abort();
    };
  }, [dispatch]);

  const categoryTabs = useMemo(() => {
    const hidden = new Set(categoryNavigation.hidden);
    return categoryNavigation.order
      .filter((id) => !hidden.has(id))
      .map((id) => categories.find((category) => category.id === id))
      .filter((category): category is { id: string; label: string } => Boolean(category));
  }, [categories, categoryNavigation.hidden, categoryNavigation.order]);
  const similar = toSimilarState(similarStatus, similarItems);
  const status = toScreenStatus(detail.status, preview ?? null, Boolean(product));

  useEffect(() => {
    if (status === 'content' && transitionEnded && similar.status === 'idle' && product) {
      loadSimilar(null, 'first');
    }
  }, [loadSimilar, product, similar.status, status, transitionEnded]);

  const retry = useCallback(() => {
    loadDetail();
  }, [loadDetail]);

  const refetchFeatured = useCallback(() => {
    detailRequestRef.current?.abort();
    similarRequestRef.current?.abort();
    detailRequestRef.current = dispatch(fetchProductDetail({}));
  }, [dispatch]);

  const selectSize = useCallback(
    (code: string) => {
      setSelectedSize(code);
      setToast(null);

      if (product) {
        dispatch(sizeSelected({ productId: product.id, size: code }));
      }
    },
    [dispatch, product],
  );

  const addToBag = useCallback(() => {
    if (!product) {
      return;
    }

    const needsSize = product.sizes.length > 0;

    if (needsSize && !selectedSize) {
      setToast('selectSize');
      setToastKey((key) => key + 1);
      return;
    }

    const size = selectedSize ?? '';

    if (inBag) {
      dispatch(removeBagLine({ productId: product.id, size }));
      setToast('removed');
      setToastKey((key) => key + 1);
      return;
    }

    dispatch(addBagLine({ productId: product.id, size }));
    setToast('added');
    setToastKey((key) => key + 1);
  }, [dispatch, inBag, product, selectedSize]);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  const loadMoreSimilar = useCallback(() => {
    if (similar.status === 'loadingMore' || similar.status === 'skeleton' || !similar.hasMore) {
      return;
    }

    loadSimilar(similar.nextCursor, 'more');
  }, [loadSimilar, similar.hasMore, similar.nextCursor, similar.status]);

  const retrySimilarPage = useCallback(() => {
    loadSimilar(similar.nextCursor, 'more');
  }, [loadSimilar, similar.nextCursor]);

  const onTransitionEnd = useCallback(() => {
    setTransitionEnded(true);
  }, []);

  return {
    state: {
      status,
      preview: preview ?? null,
      product,
      priceRefreshing: detail.priceRefreshing,
      selectedSize,
      categories,
      categoryTabs,
      similar,
      sections,
      bagCount,
      inBag,
      toast,
      toastKey,
      addToBagVariant,
    },
    actions: {
      retry,
      refetchFeatured,
      selectSize,
      addToBag,
      clearToast,
      loadMoreSimilar,
      retrySimilarPage,
      onTransitionEnd,
    },
  };
}
