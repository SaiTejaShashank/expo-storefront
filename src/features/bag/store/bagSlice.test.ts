import { createContainer } from '@/app-di/container';
import { clearAll, getJSON } from '@/core/storage/kv';
import { createAppStore } from '@/core/store/store';

import { BAG_STORAGE_KEY } from './bagPersistence';
import { selectBagCount, selectBagLines } from './bagSelectors';
import { addBagLine, removeBagLine } from './bagSlice';

describe('bag slice', () => {
  beforeEach(() => {
    clearAll();
  });

  it('adds a line and increments quantity for the same size', () => {
    const store = createAppStore(createContainer());

    store.dispatch(addBagLine({ productId: 'tiger-tee-red', size: 'M' }));
    store.dispatch(addBagLine({ productId: 'tiger-tee-red', size: 'M' }));

    expect(selectBagLines(store.getState())).toEqual([
      { productId: 'tiger-tee-red', size: 'M', qty: 2 },
    ]);
    expect(selectBagCount(store.getState())).toBe(2);
  });

  it('persists lines to MMKV and hydrates them at store creation', () => {
    const store = createAppStore(createContainer());

    store.dispatch(addBagLine({ productId: 'tiger-tee-red', size: 'M' }));

    expect(getJSON(BAG_STORAGE_KEY)).toEqual([{ productId: 'tiger-tee-red', size: 'M', qty: 1 }]);

    const hydrated = createAppStore(createContainer());

    expect(selectBagLines(hydrated.getState())).toEqual([
      { productId: 'tiger-tee-red', size: 'M', qty: 1 },
    ]);
  });

  it('decrements quantity and removes the line at zero', () => {
    const store = createAppStore(createContainer());

    store.dispatch(addBagLine({ productId: 'tiger-tee-red', size: 'M' }));
    store.dispatch(addBagLine({ productId: 'tiger-tee-red', size: 'M' }));
    store.dispatch(removeBagLine({ productId: 'tiger-tee-red', size: 'M' }));

    expect(selectBagCount(store.getState())).toBe(1);

    store.dispatch(removeBagLine({ productId: 'tiger-tee-red', size: 'M' }));

    expect(selectBagLines(store.getState())).toEqual([]);
    expect(getJSON(BAG_STORAGE_KEY)).toEqual([]);
  });
});
