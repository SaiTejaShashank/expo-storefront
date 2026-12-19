import { combineReducers } from '@reduxjs/toolkit';

import { productReducer } from '@/features/product/store/productSlice';
import { searchReducer } from '@/features/search/store/searchSlice';

export const rootReducer = combineReducers({
  product: productReducer,
  search: searchReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
