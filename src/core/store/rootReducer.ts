import { combineReducers } from '@reduxjs/toolkit';

import { catalogReducer } from '@/features/catalog/store/catalogSlice';
import { productReducer } from '@/features/product/store/productSlice';
import { searchReducer } from '@/features/search/store/searchSlice';

export const rootReducer = combineReducers({
  product: productReducer,
  search: searchReducer,
  catalog: catalogReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
