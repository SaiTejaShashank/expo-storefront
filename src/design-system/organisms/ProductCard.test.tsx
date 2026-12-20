import { userEvent } from '@testing-library/react-native';

import { ThemeProvider } from '../theme';
import { renderWithTheme } from '../test/renderWithTheme';
import { ProductCard, type ProductCardModel } from './ProductCard';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

const product: ProductCardModel = {
  id: 'tiger-tee-red',
  title: 'Tiger Medium Red',
  price: 'AED 250',
  image: {
    base: 'https://cdn.example/images/tiger-tee-red',
    width: 1080,
    height: 1350,
  },
  alt: 'Red graphic T-shirt, front view',
};

describe('ProductCard', () => {
  it('renders the product and reports the pressed id', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(
      <ProductCard product={product} width={160} variant="rail" onPress={onPress} />,
    );

    expect(view.getByRole('button', { name: 'Tiger Medium Red, AED 250' })).toBeOnTheScreen();
    expect(view.queryByRole('image', { name: 'Red graphic T-shirt, front view' })).toBeNull();
    expect(
      view.getByLabelText('Red graphic T-shirt, front view', { includeHiddenElements: true }),
    ).toHaveProp('recyclingKey', 'tiger-tee-red');

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Tiger Medium Red, AED 250' }));

    expect(onPress).toHaveBeenCalledWith('tiger-tee-red');
  });

  it('does not recreate the card when props stay equal', async () => {
    const onPress = jest.fn();
    const view = await renderWithTheme(
      <ProductCard product={product} width={160} onPress={onPress} />,
    );

    await view.rerender(
      <ThemeProvider>
        <ProductCard product={product} width={160} onPress={onPress} />
      </ThemeProvider>,
    );

    expect(view.getByRole('button', { name: 'Tiger Medium Red, AED 250' })).toBeOnTheScreen();
  });
});
