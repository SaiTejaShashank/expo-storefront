import type { ReactElement } from 'react';
import { Text } from 'react-native';

import { Image } from './atoms/Image';
import { Pressable } from './atoms/Pressable';
import { Skeleton } from './atoms/Skeleton';
import { Button } from './molecules/Button';
import { CategoryTabs } from './molecules/CategoryTabs';
import { ColorSwatch } from './molecules/ColorSwatch';
import { ErrorState, InlineError } from './molecules/StateView';
import { SearchBarButton } from './molecules/SearchBarButton';
import { SectionTitle } from './molecules/SectionTitle';
import { SizeOption } from './molecules/SizeOption';
import { ProductCard, type ProductCardModel } from './organisms/ProductCard';
import { renderWithTheme } from './test/renderWithTheme';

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

type RoleCase = {
  name: string;
  role: string;
  label: string;
  render: () => ReactElement;
};

const cases: RoleCase[] = [
  {
    name: 'Pressable',
    role: 'button',
    label: 'Add to bag',
    render: () => (
      <Pressable accessibilityRole="button" accessibilityLabel="Add to bag">
        <Text>Add to bag</Text>
      </Pressable>
    ),
  },
  {
    name: 'Button',
    role: 'button',
    label: 'Add to bag',
    render: () => <Button label="Add to bag" onPress={jest.fn()} />,
  },
  {
    name: 'SizeOption',
    role: 'button',
    label: 'Size M',
    render: () => <SizeOption label="M" accessibilityLabel="Size M" onPress={jest.fn()} />,
  },
  {
    name: 'ColorSwatch',
    role: 'button',
    label: 'Colour Black',
    render: () => (
      <ColorSwatch color="#1F1F1F" accessibilityLabel="Colour Black" onPress={jest.fn()} />
    ),
  },
  {
    name: 'CategoryTabs',
    role: 'tab',
    label: 'MEN',
    render: () => (
      <CategoryTabs
        tabs={[
          { id: 'men', label: 'MEN' },
          { id: 'women', label: 'WOMEN' },
        ]}
        selectedId="men"
        onSelect={jest.fn()}
      />
    ),
  },
  {
    name: 'SearchBarButton',
    role: 'search',
    label: 'Search products',
    render: () => (
      <SearchBarButton
        placeholder="Search"
        accessibilityLabel="Search products"
        onPress={jest.fn()}
      />
    ),
  },
  {
    name: 'ProductCard',
    role: 'button',
    label: 'Tiger Medium Red, AED 250',
    render: () => <ProductCard product={product} width={160} onPress={jest.fn()} />,
  },
  {
    name: 'ErrorState retry',
    role: 'button',
    label: 'Retry',
    render: () => (
      <ErrorState
        title="Could not load this product"
        message="Check your connection and try again."
        retryLabel="Retry"
        onRetry={jest.fn()}
      />
    ),
  },
  {
    name: 'InlineError retry',
    role: 'button',
    label: 'Retry',
    render: () => (
      <InlineError message="Could not load more" retryLabel="Retry" onRetry={jest.fn()} />
    ),
  },
  {
    name: 'SectionTitle',
    role: 'header',
    label: 'DESCRIPTION',
    render: () => <SectionTitle>DESCRIPTION</SectionTitle>,
  },
  {
    name: 'Image',
    role: 'image',
    label: 'Red graphic T-shirt, front view',
    render: () => <Image image={product.image} width={160} alt="Red graphic T-shirt, front view" />,
  },
];

describe('design-system roles and labels', () => {
  it.each(cases)('$name exposes $role "$label"', async ({ role, label, render }) => {
    const view = await renderWithTheme(render());

    expect(view.getByRole(role, { name: label })).toBeOnTheScreen();
  });

  it('Skeleton exposes its loading label', async () => {
    const view = await renderWithTheme(
      <Skeleton width={120} height={16} accessibilityLabel="Loading" />,
    );

    expect(view.getByLabelText('Loading')).toBeOnTheScreen();
  });
});
