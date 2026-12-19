import { createContainer } from '@/app-di/container';
import { createAppStore } from '@/core/store/store';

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
});
