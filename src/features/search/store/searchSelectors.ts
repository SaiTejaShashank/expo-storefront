import { createSelector } from '@reduxjs/toolkit';
import { shallowEqual } from 'react-redux';

import type { RootState } from '@/core/store/rootReducer';
import type { ProductCard } from '@/features/product/domain/models';
import type { ProductEntity } from '@/features/product/store/productSlice';

import { searchCacheKey } from './searchKeys';
import { selectSearchQuery } from './searchSlice';

const EMPTY_IDS: string[] = [];

export function makeSelectSearchQuery() {
  return createSelector(
    [
      (state: RootState) => state.search,
      (_state: RootState, q: string) => q,
      (_state: RootState, _q: string, category?: string | null) => category ?? null,
    ],
    (search, q, category) => selectSearchQuery(search, q, category),
  );
}

export function makeSelectSearchCards() {
  return createSelector(
    [
      (state: RootState, q: string, category?: string | null) =>
        state.search.queries[searchCacheKey(q, category)]?.ids ?? EMPTY_IDS,
      (state: RootState) => state.product.entities,
    ],
    (ids, entities) =>
      ids
        .map((id) => entities[id])
        .filter((item): item is ProductEntity => Boolean(item)) as ProductCard[],
    { memoizeOptions: { resultEqualityCheck: shallowEqual } },
  );
}
