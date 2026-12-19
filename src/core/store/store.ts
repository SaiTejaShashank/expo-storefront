import { configureStore } from '@reduxjs/toolkit';

import { container } from '@/app-di/container';
import type { Container } from '@/app-di/types';

import { rootReducer } from './rootReducer';

export function createAppStore(extra: Container = container) {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: extra,
        },
        serializableCheck: {
          ignoredActionPaths: ['meta.arg.signal'],
        },
      }),
  });
}

export const store = createAppStore(container);

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
