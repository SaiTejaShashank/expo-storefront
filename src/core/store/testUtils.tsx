import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import { ContainerProvider } from '@/app-di/ContainerProvider';
import { createContainer } from '@/app-di/container';
import type { Container } from '@/app-di/types';

import { createAppStore } from './store';

export function createStoreWrapper(container: Container = createContainer()) {
  const store = createAppStore(container);

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <ContainerProvider container={container}>{children}</ContainerProvider>
      </Provider>
    );
  };
}
