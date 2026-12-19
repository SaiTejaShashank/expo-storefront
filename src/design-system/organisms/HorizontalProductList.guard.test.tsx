import { ThemeProvider } from '../theme';
import { renderWithTheme } from '../test/renderWithTheme';
import { HorizontalProductList } from './HorizontalProductList';
import type { ProductCardModel, ProductCardProps } from './ProductCard';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

const received: ProductCardProps[] = [];

jest.mock('./ProductCard', () => {
  const React = jest.requireActual('react') as typeof import('react');
  const actual = jest.requireActual('./ProductCard') as typeof import('./ProductCard');

  return {
    ...actual,
    ProductCard: (props: ProductCardProps) => {
      received.push(props);
      return React.createElement(actual.ProductCard, props);
    },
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

describe('HorizontalProductList guard', () => {
  beforeEach(() => {
    received.length = 0;
  });

  it('keeps similar-rail cell props referentially stable across a parent re-render', async () => {
    const onPress = jest.fn();
    const onEndReached = jest.fn();
    const view = await renderWithTheme(
      <HorizontalProductList products={products} onPress={onPress} onEndReached={onEndReached} />,
    );

    const first = received.filter((props) => props.product.id === 'tiger-tee-red').at(-1);
    expect(first).toBeDefined();

    await view.rerender(
      <ThemeProvider>
        <HorizontalProductList products={products} onPress={onPress} onEndReached={onEndReached} />
      </ThemeProvider>,
    );

    const second = received.filter((props) => props.product.id === 'tiger-tee-red').at(-1);
    expect(second).toBeDefined();
    expect(second?.product).toBe(first?.product);
    expect(second?.onPress).toBe(first?.onPress);
    expect(second?.width).toBe(first?.width);
  });
});
