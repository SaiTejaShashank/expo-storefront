import { userEvent } from '@testing-library/react-native';

import { renderWithProviders } from '../test/renderWithProviders';
import { ColorsSection } from './ColorsSection';
import { GallerySection } from './GallerySection';
import { SizesSection } from './SizesSection';
import { SummarySection } from './SummarySection';

const image = {
  base: 'https://cdn.example/images/tiger-tee-red',
  width: 1080,
  height: 1350,
  alt: 'Red graphic T-shirt, front view',
};

describe('PDP gallery, summary, sizes and colors', () => {
  it('opens the gallery from the zoom control', async () => {
    const onZoomPress = jest.fn();
    const view = await renderWithProviders(
      <GallerySection image={image} onZoomPress={onZoomPress} />,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Open image full screen' }));

    expect(onZoomPress).toHaveBeenCalledTimes(1);
    expect(view.getByLabelText(image.alt)).toBeTruthy();
  });

  it('shows the title and formatted price', async () => {
    const view = await renderWithProviders(
      <SummarySection
        title="Tiger Medium Red"
        price={{ amount: 250, currency: 'AED', compareAt: null }}
      />,
    );

    expect(view.getByText('Tiger Medium Red')).toBeTruthy();
    expect(view.getByLabelText('AED 250')).toBeTruthy();
  });

  it('announces that the price is updating', async () => {
    const view = await renderWithProviders(
      <SummarySection
        title="Tiger Medium Red"
        price={{ amount: 250, currency: 'AED', compareAt: null }}
        priceRefreshing
      />,
    );

    expect(view.getByLabelText('AED 250. Updating price')).toBeTruthy();
  });

  it('selects an in-stock size and disables out of stock', async () => {
    const onSelect = jest.fn();
    const view = await renderWithProviders(
      <SizesSection
        sizes={[
          { code: 'M', label: 'M', inStock: true },
          { code: 'XL', label: 'XL', inStock: false },
        ]}
        selectedSize={null}
        onSelect={onSelect}
      />,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('radio', { name: 'Size M' }));
    await user.press(view.getByRole('radio', { name: 'Size XL, out of stock' }));

    expect(onSelect).toHaveBeenCalledWith('M');
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('hides sizes when the product has none', async () => {
    const view = await renderWithProviders(
      <SizesSection sizes={[]} selectedSize={null} onSelect={jest.fn()} />,
    );

    expect(view.queryByText('Available Sizes')).toBeNull();
  });

  it('selects a colour sibling', async () => {
    const onSelect = jest.fn();
    const view = await renderWithProviders(
      <ColorsSection
        colors={[
          { name: 'Red', hex: '#C62828', productId: 'tiger-tee-red' },
          { name: 'Black', hex: '#1F1F1F', productId: 'tiger-tee-black' },
        ]}
        selectedProductId="tiger-tee-red"
        onSelect={onSelect}
      />,
    );

    expect(view.getByRole('radio', { name: 'Colour Red' })).toHaveProp('accessibilityState', {
      selected: true,
      checked: true,
      disabled: false,
    });

    const user = userEvent.setup();
    await user.press(view.getByRole('radio', { name: 'Colour Black' }));

    expect(onSelect).toHaveBeenCalledWith('tiger-tee-black');
  });
});
