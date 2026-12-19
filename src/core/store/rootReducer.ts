import { combineReducers } from '@reduxjs/toolkit';

import { productReducer } from '@/features/product/store/productSlice';

export const rootReducer = combineReducers({
  product: productReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
