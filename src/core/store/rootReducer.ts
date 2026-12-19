import { combineReducers } from '@reduxjs/toolkit';

import { remoteConfigReducer } from '@/core/remote-config/slice';
import { bagReducer } from '@/features/bag/store/bagSlice';
import { catalogReducer } from '@/features/catalog/store/catalogSlice';
import { productReducer } from '@/features/product/store/productSlice';
import { searchReducer } from '@/features/search/store/searchSlice';

export const rootReducer = combineReducers({
  product: productReducer,
  search: searchReducer,
  catalog: catalogReducer,
  bag: bagReducer,
  remoteConfig: remoteConfigReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
