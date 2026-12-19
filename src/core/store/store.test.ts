import { createAsyncThunk } from '@reduxjs/toolkit';

import { createContainer } from '@/app-di/container';
import type { Container } from '@/app-di/types';

import { createAppStore } from './store';

const readCategoryCount = createAsyncThunk<number, void, { extra: Container }>(
  'test/readCategoryCount',
  async (_arg, { extra }) => {
    const categories = await extra.getCategories();
    return categories.length;
  },
);

describe('createAppStore', () => {
  it('injects the DI container as the thunk extra argument', async () => {
    const store = createAppStore(createContainer());
    const result = await store.dispatch(readCategoryCount());

    expect(result.payload).toBe(5);
  });

  it('lets tests replace the container used by thunks', async () => {
    const store = createAppStore(
      createContainer({
        getCategories: async () => [{ id: 'men', label: 'MEN' }],
      }),
    );
    const result = await store.dispatch(readCategoryCount());

    expect(result.payload).toBe(1);
  });
});
