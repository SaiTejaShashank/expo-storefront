import { userEvent } from '@testing-library/react-native';

import { renderWithProviders } from '../test/renderWithProviders';
import { DescriptionSection } from './DescriptionSection';
import { SimilarSection } from './SimilarSection';

jest.mock('expo-image', () => {
  const React = jest.requireActual('react') as typeof import('react');

  return {
    Image: (props: Record<string, unknown>) => React.createElement('ExpoImage', props),
  };
});

describe('DescriptionSection', () => {
  it('shows summary and highlights and can expand', async () => {
    const view = await renderWithProviders(
      <DescriptionSection
        collapsedLines={6}
        description={{
          summary: 'Opt for a bold look with this T-shirt.',
          highlights: ['Short-sleeved T-shirt.', 'Round neck.'],
        }}
      />,
    );

    expect(view.getByText('Description')).toBeTruthy();
    expect(view.getByText('Opt for a bold look with this T-shirt.')).toBeTruthy();
    expect(view.queryByText('Round neck.')).toBeNull();

    expect(view.getByRole('button', { name: 'Show more' })).toHaveProp('accessibilityState', {
      expanded: false,
      disabled: false,
    });

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Show more' }));

    expect(view.getByText('Round neck.')).toBeTruthy();
    expect(view.getByRole('button', { name: 'Show less' })).toHaveProp('accessibilityState', {
      expanded: true,
      disabled: false,
    });
  });
});

describe('SimilarSection', () => {
  const item = {
    id: 'tiger-tee-black',
    title: 'Tiger Medium Black',
    brand: 'Nova Label',
    categoryId: 'men',
    price: { amount: 250, currency: 'AED', compareAt: null },
    image: {
      base: 'https://cdn.example/images/tiger-tee-black',
      width: 1080,
      height: 1350,
      alt: 'Black graphic T-shirt, front view',
    },
  };

  it('renders similar cards and reports the tapped product', async () => {
    const onPress = jest.fn();
    const view = await renderWithProviders(
      <SimilarSection
        similar={{
          status: 'content',
          items: [item],
          nextCursor: null,
          hasMore: false,
        }}
        onPress={onPress}
        onEndReached={jest.fn()}
        onRetryPage={jest.fn()}
      />,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Tiger Medium Black, AED 250' }));

    expect(onPress).toHaveBeenCalledWith(item);
  });

  it('hides the rail after a first-page failure', async () => {
    const view = await renderWithProviders(
      <SimilarSection
        similar={{ status: 'hidden', items: [], nextCursor: null, hasMore: false }}
        onPress={jest.fn()}
        onEndReached={jest.fn()}
        onRetryPage={jest.fn()}
      />,
    );

    expect(view.queryByText('See more products')).toBeNull();
  });
});
