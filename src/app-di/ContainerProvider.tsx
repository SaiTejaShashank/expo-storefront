import { createContext, useContext, type ReactNode } from 'react';

import type { Container } from './types';

const ContainerContext = createContext<Container | null>(null);

type ContainerProviderProps = {
  container: Container;
  children: ReactNode;
};

export function ContainerProvider({ container, children }: ContainerProviderProps) {
  return <ContainerContext.Provider value={container}>{children}</ContainerContext.Provider>;
}

export function useContainer(): Container {
  const container = useContext(ContainerContext);

  if (!container) {
    throw new Error('useContainer must be used within ContainerProvider.');
  }

  return container;
}
