import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ContainerProvider } from '@/app-di/ContainerProvider';
import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';
import type { Page, ProductCard } from '@/features/product/domain/models';

import { useSearchViewModel } from './useSearchViewModel';

const tiger: ProductCard = {
  id: 'tiger-tee-red',
  title: 'Tiger Medium Red',
  brand: 'Nova Label',
  categoryId: 'men',
  price: { amount: 250, currency: 'AED', compareAt: null },
  image: {
    base: '/images/tiger-tee-red',
    width: 1080,
    height: 1350,
    alt: 'Red graphic T-shirt, front view',
  },
};

const shoe: ProductCard = {
  ...tiger,
  id: 'ftw-running-shoe-black',
  title: 'Chunky Running Shoe',
  categoryId: 'ftw',
};

function wrapperFor(container: ReturnType<typeof createContainer>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ContainerProvider container={container}>{children}</ContainerProvider>;
  };
}

describe('useSearchViewModel stale responses', () => {
  it('ignores a slower earlier search response', async () => {
    let resolveSlow: ((page: Page<ProductCard>) => void) | undefined;
    const searchProducts = jest.fn((request: { q?: string }) => {
      if (request.q === 'slow') {
        return new Promise<Page<ProductCard>>((resolve) => {
          resolveSlow = resolve;
        });
      }

      return Promise.resolve({ items: [shoe], nextCursor: null, hasMore: false });
    });
    const container = createContainer({ searchProducts });
    const { result } = await renderHook(() => useSearchViewModel({}), {
      wrapper: wrapperFor(container),
    });

    await act(async () => {
      result.current.actions.setInput('slow');
      result.current.actions.submit();
    });

    await act(async () => {
      result.current.actions.setInput('shoe');
      result.current.actions.submit();
    });

    await waitFor(() => {
      expect(result.current.state.items[0]?.id).toBe('ftw-running-shoe-black');
    });

    resolveSlow?.({ items: [tiger], nextCursor: null, hasMore: false });

    await waitFor(() => {
      expect(result.current.state.items[0]?.id).toBe('ftw-running-shoe-black');
    });
  });

  it('does not set an error when the in-flight request is aborted', async () => {
    const searchProducts = jest.fn(
      ({ signal }: { signal?: AbortSignal }) =>
        new Promise<Page<ProductCard>>((_, reject) => {
          signal?.addEventListener('abort', () => {
            reject(new AppError('cancelled', 'Request cancelled'));
          });
        }),
    );
    const container = createContainer({ searchProducts });
    const { result, unmount } = await renderHook(() => useSearchViewModel({ q: 'tiger' }), {
      wrapper: wrapperFor(container),
    });

    await waitFor(() => {
      expect(searchProducts).toHaveBeenCalled();
    });

    unmount();

    expect(result.current.state.status).not.toBe('error');
  });
});
