import { userEvent } from '@testing-library/react-native';

import { renderWithTheme } from '../test/renderWithTheme';
import { HorizontalProductList } from './HorizontalProductList';
import type { ProductCardModel } from './ProductCard';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

const products: ProductCardModel[] = [
  {
    id: 'tiger-tee-red',
    title: 'Tiger Medium Red',
    price: 'AED 250',
    image: {
      base: 'https://cdn.example/images/tiger-tee-red',
      width: 1080,
      height: 1350,
    },
    alt: 'Red graphic T-shirt, front view',
  },
];

describe('HorizontalProductList', () => {
  it('renders rail cards and reports presses by id', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(
      <HorizontalProductList products={products} onPress={onPress} onEndReached={jest.fn()} />,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Tiger Medium Red, AED 250' }));

    expect(onPress).toHaveBeenCalledWith('tiger-tee-red');
  });

  it('shows an inline retry when loading more fails', async () => {
    const onRetry = jest.fn();
    const view = await renderWithTheme(
      <HorizontalProductList
        products={products}
        onPress={jest.fn()}
        onEndReached={jest.fn()}
        loadMoreError="Could not load more"
        retryLabel="Retry"
        onRetry={onRetry}
      />,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Retry' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
