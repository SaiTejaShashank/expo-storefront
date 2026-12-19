import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ContainerProvider } from '@/app-di/ContainerProvider';
import { createContainer } from '@/app-di/container';

import type { Product } from '../../domain/models';
import { useProductDetailViewModel } from './useProductDetailViewModel';

function wrapperFor(container: ReturnType<typeof createContainer>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ContainerProvider container={container}>{children}</ContainerProvider>;
  };
}

describe('useProductDetailViewModel stale responses', () => {
  it('ignores a slower earlier detail response', async () => {
    const real = createContainer();
    const featured = await real.getFeaturedProduct();
    const other = await real.getProductDetail('tiger-tee-black');
    let resolveFirst: ((product: Product) => void) | undefined;

    const container = createContainer({
      getProductDetail: (id) => {
        if (id === 'slow') {
          return new Promise<Product>((resolve) => {
            resolveFirst = resolve;
          });
        }

        return Promise.resolve({ ...other, id });
      },
    });

    const { result, rerender } = await renderHook(
      ({ productId }: { productId: string }) => useProductDetailViewModel({ productId }),
      {
        wrapper: wrapperFor(container),
        initialProps: { productId: 'slow' },
      },
    );

    await rerender({ productId: 'tiger-tee-black' });

    await waitFor(() => {
      expect(result.current.state.product?.id).toBe('tiger-tee-black');
    });

    resolveFirst?.(featured);

    await waitFor(() => {
      expect(result.current.state.product?.id).toBe('tiger-tee-black');
    });
  });
});
