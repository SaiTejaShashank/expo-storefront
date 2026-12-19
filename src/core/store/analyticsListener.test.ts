import { createContainer } from '@/app-di/container';
import { addBagLine } from '@/features/bag/store/bagSlice';
import { sizeSelected } from '@/features/product/store/productSlice';

import { createAppStore } from './store';

describe('product analytics listener', () => {
  it('tracks size_select and add_to_bag from store actions', () => {
    const track = jest.fn();
    const store = createAppStore(
      createContainer({
        analytics: { track },
      }),
    );

    store.dispatch(sizeSelected({ productId: 'tiger-tee-red', size: 'M' }));
    store.dispatch(addBagLine({ productId: 'tiger-tee-red', size: 'M' }));

    expect(track).toHaveBeenCalledWith({
      name: 'size_select',
      productId: 'tiger-tee-red',
      size: 'M',
    });
    expect(track).toHaveBeenCalledWith({
      name: 'add_to_bag',
      productId: 'tiger-tee-red',
      size: 'M',
    });
  });
});
