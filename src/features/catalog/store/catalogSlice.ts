import { createSlice } from '@reduxjs/toolkit';

import type { Category } from '../domain/models';
import { fetchCategories } from './catalogThunks';

export type CatalogState = {
  categories: Category[];
  status: 'idle' | 'loading' | 'content' | 'error';
  requestId: string | null;
};

const initialState: CatalogState = {
  categories: [],
  status: 'idle',
  requestId: null,
};

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state, action) => {
        state.status = 'loading';
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) {
          return;
        }

        state.categories = action.payload;
        state.status = 'content';
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) {
          return;
        }

        if (action.meta.aborted) {
          state.status = state.categories.length > 0 ? 'content' : 'idle';
          return;
        }

        state.categories = [];
        state.status = 'error';
      });
  },
});

export const catalogReducer = catalogSlice.reducer;
