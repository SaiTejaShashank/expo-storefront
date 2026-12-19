import { createAsyncThunk } from '@reduxjs/toolkit';

import type { Container } from '@/app-di/types';
import { isAppError, type AppErrorCode } from '@/core/errors/appError';
import type { RootState } from '@/core/store/rootReducer';

import type { Page, Product, ProductCard } from '../domain/models';
import { detailKeyFor } from './productKeys';
import { detailFromCache } from './productSlice';

export type ProductThunkConfig = {
  extra: Container;
  state: RootState;
  rejectValue: { code: AppErrorCode; message: string };
};

export type FetchProductDetailArg = {
  productId?: string;
};

export type FetchSimilarProductsArg = {
  productId: string;
  cursor: string | null;
  mode: 'first' | 'more';
};

function toRejectValue(error: unknown): { code: AppErrorCode; message: string } {
  if (isAppError(error)) {
    return { code: error.code, message: error.message };
  }

  return { code: 'unknown', message: 'Something went wrong' };
}

export const fetchProductDetail = createAsyncThunk<
  Product,
  FetchProductDetailArg,
  ProductThunkConfig
>(
  'product/fetchDetail',
  async ({ productId }, { extra, signal, rejectWithValue, dispatch, requestId }) => {
    const cached = extra.peekProductDetail(productId);

    if (cached) {
      dispatch(
        detailFromCache({
          key: detailKeyFor(productId),
          requestId,
          product: cached,
        }),
      );
    }

    try {
      if (productId) {
        return await extra.getProductDetail(productId, { signal });
      }

      return await extra.getFeaturedProduct({ signal });
    } catch (error) {
      return rejectWithValue(toRejectValue(error));
    }
  },
);

export const fetchSimilarProducts = createAsyncThunk<
  Page<ProductCard>,
  FetchSimilarProductsArg,
  ProductThunkConfig
>('product/fetchSimilar', async ({ productId, cursor }, { extra, signal, rejectWithValue }) => {
  try {
    return await extra.getSimilarProducts(productId, cursor, { signal });
  } catch (error) {
    return rejectWithValue(toRejectValue(error));
  }
});
