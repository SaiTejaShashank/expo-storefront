import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

import { container } from '@/app-di/container';
import type { Container } from '@/app-di/types';
import { readPersistedBag, startBagPersistence } from '@/features/bag/store/bagPersistence';

import { startProductAnalytics } from './analyticsListener';
import { rootReducer } from './rootReducer';
import type { RootState } from './rootReducer';

export function createAppStore(extra: Container = container) {
  const listener = createListenerMiddleware<RootState>();
  startBagPersistence(listener);
  startProductAnalytics(listener, extra.analytics);

  return configureStore({
    reducer: rootReducer,
    preloadedState: {
      bag: {
        lines: readPersistedBag(),
      },
      remoteConfig: {
        config: extra.remoteConfig.getConfig(),
      },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: extra,
        },
        serializableCheck: {
          ignoredActionPaths: ['meta.arg.signal'],
        },
      }).prepend(listener.middleware),
  });
}

export const store = createAppStore(container);

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
