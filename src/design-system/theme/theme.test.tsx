import { render, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Text } from 'react-native';

import { colors } from '../tokens';
import { makeStyles } from './makeStyles';
import { ThemeProvider, useTheme } from './ThemeProvider';
import { themes } from './themes';

const useSampleStyles = makeStyles((theme) => ({
  box: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
  },
}));

function Sample() {
  const theme = useTheme();
  const styles = useSampleStyles();

  return (
    <Text testID="theme-id" style={styles.box}>
      {theme.id}:{theme.colors.textPrimary}
    </Text>
  );
}

describe('theme', () => {
  it('exposes a bundled default theme keyed by themeId', () => {
    expect(Object.keys(themes)).toEqual(['default', 'light', 'dark']);
    expect(themes.default.colors).toBe(colors);
    expect(themes.dark.colors.textPrimary).toBe('#FFFFFF');
  });

  it('provides the default theme through useTheme', async () => {
    const view = await render(
      <ThemeProvider>
        <Sample />
      </ThemeProvider>,
    );

    expect(view.getByTestId('theme-id')).toHaveTextContent(`light:${colors.textPrimary}`);
  });

  it('honours an explicit dark themeId', async () => {
    const view = await render(
      <ThemeProvider themeId="dark">
        <Sample />
      </ThemeProvider>,
    );

    expect(view.getByTestId('theme-id')).toHaveTextContent('dark:#FFFFFF');
  });

  it('throws when useTheme is called outside the provider', async () => {
    await expect(renderHook(() => useTheme())).rejects.toThrow(
      'useTheme must be used within ThemeProvider.',
    );
  });

  it('memoises styles for the active theme', async () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ThemeProvider>{children}</ThemeProvider>
    );
    const { result, rerender } = await renderHook(() => useSampleStyles(), { wrapper });
    const first = result.current;

    rerender({});

    expect(result.current).toBe(first);
    expect(result.current.box.padding).toBe(themes.default.spacing.md);
  });
});
