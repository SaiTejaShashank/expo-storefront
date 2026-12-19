import { render, type RenderOptions } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';

import { ContainerProvider } from '@/app-di/ContainerProvider';
import { createContainer } from '@/app-di/container';
import type { Container } from '@/app-di/types';
import i18n from '@/core/i18n';
import { createAppStore } from '@/core/store/store';
import { ThemeProvider } from '@ds';

export async function renderWithProviders(
  ui: ReactElement,
  options?: RenderOptions & { container?: Container },
) {
  const { container = createContainer(), ...renderOptions } = options ?? {};
  const store = createAppStore(container);

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <I18nextProvider i18n={i18n}>
        <ThemeProvider>
          <Provider store={store}>
            <ContainerProvider container={container}>{children}</ContainerProvider>
          </Provider>
        </ThemeProvider>
      </I18nextProvider>
    );
  }

  return render(ui, { ...renderOptions, wrapper: Wrapper });
}
