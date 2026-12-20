import { userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';

import { renderWithProviders } from '@/features/product/presentation/test/renderWithProviders';
import { useTheme } from '@ds';

import { PreferencesSection } from './PreferencesSection';

function ThemeId() {
  const theme = useTheme();
  return <Text testID="theme-id">{theme.id}</Text>;
}

describe('PreferencesSection', () => {
  it('switches the active theme from the account radios', async () => {
    const view = await renderWithProviders(
      <>
        <PreferencesSection />
        <ThemeId />
      </>,
    );
    const user = userEvent.setup();

    expect(view.getByRole('radio', { name: 'System' })).toBeTruthy();
    expect(view.getByTestId('theme-id')).toHaveTextContent('light');

    await user.press(view.getByRole('radio', { name: 'Dark' }));

    expect(view.getByRole('radio', { name: 'Dark' })).toBeSelected();
    expect(view.getByTestId('theme-id')).toHaveTextContent('dark');
  });
});
