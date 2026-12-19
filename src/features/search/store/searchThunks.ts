import { createAsyncThunk } from '@reduxjs/toolkit';

import type { Container } from '@/app-di/types';
import { isAppError, type AppErrorCode } from '@/core/errors/appError';
import type { RootState } from '@/core/store/rootReducer';
import type { Page, ProductCard } from '@/features/product/domain/models';
import { upsertProducts } from '@/features/product/store/productSlice';

export type SearchThunkConfig = {
  extra: Container;
  state: RootState;
  rejectValue: { code: AppErrorCode; message: string };
};

export type FetchSearchArg = {
  q: string;
  category: string | null;
  cursor: string | null;
  limit: number;
  mode: 'first' | 'more';
};

function toRejectValue(error: unknown): { code: AppErrorCode; message: string } {
  if (isAppError(error)) {
    return { code: error.code, message: error.message };
  }

  return { code: 'unknown', message: 'Something went wrong' };
}

export const fetchSearchResults = createAsyncThunk<
  Page<ProductCard>,
  FetchSearchArg,
  SearchThunkConfig
>(
  'search/fetchResults',
  async ({ q, category, cursor, limit }, { extra, signal, rejectWithValue, dispatch }) => {
    try {
      const page = await extra.searchProducts({
        q,
        category: category ?? undefined,
        cursor,
        limit,
        signal,
      });
      dispatch(upsertProducts(page.items));
      return page;
    } catch (error) {
      return rejectWithValue(toRejectValue(error));
    }
  },
);
