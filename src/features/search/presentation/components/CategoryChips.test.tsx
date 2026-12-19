import { userEvent } from '@testing-library/react-native';

import { renderWithProviders } from '@/features/product/presentation/test/renderWithProviders';

import { CategoryChips } from './CategoryChips';

const categories = [
  { id: 'men', label: 'MEN' },
  { id: 'women', label: 'WOMEN' },
];

describe('CategoryChips', () => {
  it('marks the selected chip and reports the pressed id', async () => {
    const onSelect = jest.fn();
    const view = await renderWithProviders(
      <CategoryChips categories={categories} selectedId="men" onSelect={onSelect} />,
    );

    expect(view.getByRole('tab', { name: 'MEN' })).toHaveProp('accessibilityState', {
      selected: true,
      disabled: false,
    });

    const user = userEvent.setup();
    await user.press(view.getByRole('tab', { name: 'WOMEN' }));

    expect(onSelect).toHaveBeenCalledWith('women');
  });
});
