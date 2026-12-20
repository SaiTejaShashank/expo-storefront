import type { ListenerMiddlewareInstance } from '@reduxjs/toolkit';

import { getJSON, setJSON } from '@/core/storage/kv';
import type { RootState } from '@/core/store/rootReducer';

import { addBagLine, removeBagLine, type BagLine } from './bagSlice';

export const BAG_STORAGE_KEY = 'bag';

export function readPersistedBag(): BagLine[] {
  const stored = getJSON<BagLine[]>(BAG_STORAGE_KEY);

  if (!Array.isArray(stored)) {
    return [];
  }

  return stored.filter(
    (line) =>
      typeof line?.productId === 'string' &&
      typeof line?.size === 'string' &&
      typeof line?.qty === 'number',
  );
}

function persistBag(api: { getState: () => RootState }): void {
  setJSON(BAG_STORAGE_KEY, api.getState().bag.lines);
}

export function startBagPersistence(listener: ListenerMiddlewareInstance<RootState>): void {
  listener.startListening({
    actionCreator: addBagLine,
    effect: (_action, api) => {
      persistBag(api);
    },
  });

  listener.startListening({
    actionCreator: removeBagLine,
    effect: (_action, api) => {
      persistBag(api);
    },
  });
}
