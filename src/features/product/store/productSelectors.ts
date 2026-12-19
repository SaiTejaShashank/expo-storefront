import { createSelector } from '@reduxjs/toolkit';
import { shallowEqual } from 'react-redux';

import type { RootState } from '@/core/store/rootReducer';

import type { Product, ProductCard } from '../domain/models';
import { detailKeyFor } from './productKeys';
import {
  productsAdapter,
  selectDetailStatus,
  selectSimilarStatus,
  type ProductEntity,
} from './productSlice';

const EMPTY_IDS: string[] = [];

const productSelectors = productsAdapter.getSelectors((state: RootState) => state.product);

export const selectProductById = productSelectors.selectById;

function isFullProduct(entity: ProductEntity | undefined): entity is Product {
  return Boolean(entity && Array.isArray(entity.sizes) && typeof entity.updatedAt === 'string');
}

export function makeSelectDetailStatus() {
  return createSelector(
    [(state: RootState) => state.product, (_state: RootState, productId?: string) => productId],
    (product, productId) => selectDetailStatus(product, detailKeyFor(productId)),
  );
}

export function makeSelectProductDetail() {
  return createSelector(
    [
      (state: RootState, productId?: string) =>
        selectDetailStatus(state.product, detailKeyFor(productId)),
      (state: RootState) => state.product.entities,
    ],
    (detail, entities) => {
      if (!detail.productId) {
        return null;
      }

      const entity = entities[detail.productId];
      return isFullProduct(entity) ? entity : null;
    },
  );
}

export function makeSelectSimilarStatus() {
  return createSelector(
    [(state: RootState) => state.product, (_state: RootState, productId: string) => productId],
    (product, productId) => selectSimilarStatus(product, productId),
  );
}

export function makeSelectSimilarCards() {
  return createSelector(
    [
      (state: RootState, productId: string) => state.product.similar[productId]?.ids ?? EMPTY_IDS,
      (state: RootState) => state.product.entities,
    ],
    (ids, entities) =>
      ids
        .map((id) => entities[id])
        .filter((item): item is ProductEntity => Boolean(item)) as ProductCard[],
    { memoizeOptions: { resultEqualityCheck: shallowEqual } },
  );
}
