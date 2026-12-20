import { createAsyncThunk } from '@reduxjs/toolkit';

import type { Container } from '@/app-di/types';
import type { RootState } from '@/core/store/rootReducer';

import type { Category } from '../domain/models';

export const fetchCategories = createAsyncThunk<
  Category[],
  void,
  { extra: Container; state: RootState }
>('catalog/fetchCategories', async (_arg, { extra, signal }) => extra.getCategories({ signal }));
