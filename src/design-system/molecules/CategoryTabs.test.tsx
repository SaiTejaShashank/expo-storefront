import { userEvent } from '@testing-library/react-native';

import { renderWithTheme } from '../test/renderWithTheme';
import { CategoryTabs } from './CategoryTabs';

const tabs = [
  { id: 'men', label: 'MEN' },
  { id: 'women', label: 'WOMEN' },
];

describe('CategoryTabs', () => {
  it('marks the selected tab and reports the pressed id', async () => {
    const onSelect = jest.fn();
    const view = await renderWithTheme(
      <CategoryTabs tabs={tabs} selectedId="men" onSelect={onSelect} />,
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
