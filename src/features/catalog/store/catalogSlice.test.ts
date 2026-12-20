import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';
import { createAppStore } from '@/core/store/store';

import type { Category } from '../domain/models';
import { selectCategories } from './catalogSelectors';
import { fetchCategories } from './catalogThunks';

describe('catalog slice', () => {
  it('loads categories from the container use case', async () => {
    const store = createAppStore(createContainer());

    await store.dispatch(fetchCategories());

    expect(selectCategories(store.getState()).map((category) => category.id)).toEqual([
      'men',
      'women',
      'kids',
      'ftw',
      'accessories',
    ]);
  });

  it('lets tests replace the categories source', async () => {
    const store = createAppStore(
      createContainer({
        getCategories: async () => [{ id: 'men', label: 'MEN' }],
      }),
    );

    await store.dispatch(fetchCategories());

    expect(selectCategories(store.getState())).toEqual([{ id: 'men', label: 'MEN' }]);
  });

  it('records an error when categories fail', async () => {
    const store = createAppStore(
      createContainer({
        getCategories: async () => {
          throw new AppError('server', 'Could not load categories');
        },
      }),
    );

    await store.dispatch(fetchCategories());

    expect(store.getState().catalog.status).toBe('error');
    expect(selectCategories(store.getState())).toEqual([]);
  });

  it('passes the thunk abort signal into getCategories', async () => {
    const getCategories = jest.fn(async ({ signal }: { signal?: AbortSignal } = {}) => {
      expect(signal).toBeInstanceOf(AbortSignal);
      return [{ id: 'men', label: 'MEN' }];
    });
    const store = createAppStore(createContainer({ getCategories }));

    await store.dispatch(fetchCategories());

    expect(getCategories).toHaveBeenCalledTimes(1);
  });

  it('returns to idle when the first categories request is aborted', async () => {
    const store = createAppStore(
      createContainer({
        getCategories: () => new Promise<Category[]>(() => undefined),
      }),
    );

    const pending = store.dispatch(fetchCategories());
    pending.abort();
    await pending;

    expect(store.getState().catalog.status).toBe('idle');
  });

  it('ignores a stale categories fulfilment', async () => {
    let resolveFirst: ((value: Category[]) => void) | undefined;
    let calls = 0;
    const store = createAppStore(
      createContainer({
        getCategories: () => {
          calls += 1;

          if (calls === 1) {
            return new Promise<Category[]>((resolve) => {
              resolveFirst = resolve;
            });
          }

          return Promise.resolve([{ id: 'women', label: 'WOMEN' }]);
        },
      }),
    );

    const first = store.dispatch(fetchCategories());
    await store.dispatch(fetchCategories());
    resolveFirst?.([{ id: 'men', label: 'MEN' }]);
    await first;

    expect(selectCategories(store.getState())).toEqual([{ id: 'women', label: 'WOMEN' }]);
  });
});
