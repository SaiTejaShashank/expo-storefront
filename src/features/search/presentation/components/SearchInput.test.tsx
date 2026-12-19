import { userEvent } from '@testing-library/react-native';

import { renderWithProviders } from '@/features/product/presentation/test/renderWithProviders';

import { SearchInput } from './SearchInput';

describe('SearchInput', () => {
  it('exposes back, search field and submit, and reports edits', async () => {
    const onChangeText = jest.fn();
    const onSubmit = jest.fn();
    const onBack = jest.fn();
    const view = await renderWithProviders(
      <SearchInput
        value="shoe"
        placeholder="Search"
        accessibilityLabel="Search products"
        backLabel="Back"
        submitLabel="Search"
        onChangeText={onChangeText}
        onSubmit={onSubmit}
        onBack={onBack}
      />,
    );

    const user = userEvent.setup();
    await user.press(view.getByRole('button', { name: 'Back' }));
    await user.press(view.getByRole('button', { name: 'Search' }));
    await user.clear(view.getByRole('search', { name: 'Search products' }));
    await user.type(view.getByRole('search', { name: 'Search products' }), 'tiger');

    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onChangeText).toHaveBeenCalled();
  });
});
