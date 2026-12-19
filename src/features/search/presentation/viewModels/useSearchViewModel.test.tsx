import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ContainerProvider } from '@/app-di/ContainerProvider';
import { createContainer } from '@/app-di/container';
import { AppError } from '@/core/errors/appError';
import type { Page, ProductCard } from '@/features/product/domain/models';

import { useSearchViewModel } from './useSearchViewModel';

const shoe: ProductCard = {
  id: 'ftw-running-shoe-black',
  title: 'Chunky Running Shoe',
  brand: 'Nova Label',
  categoryId: 'ftw',
  price: { amount: 380, currency: 'AED', compareAt: 460 },
  image: {
    base: '/images/ftw-running-shoe-black',
    width: 1080,
    height: 1350,
    alt: 'Black chunky running shoe, side view',
  },
};

function wrapperFor(container = createContainer()) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ContainerProvider container={container}>{children}</ContainerProvider>;
  };
}

describe('useSearchViewModel', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('does not search on every keystroke and waits for the debounce', async () => {
    jest.useFakeTimers();
    const searchProducts = jest.fn(async () => ({
      items: [shoe],
      nextCursor: null,
      hasMore: false,
    }));
    const container = createContainer({ searchProducts });
    const { result } = await renderHook(() => useSearchViewModel({}), {
      wrapper: wrapperFor(container),
    });

    await act(async () => {
      result.current.actions.setInput('s');
      result.current.actions.setInput('sh');
      result.current.actions.setInput('shoe');
    });

    expect(searchProducts).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(299);
    });
    expect(searchProducts).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(1);
    });

    await waitFor(() => {
      expect(searchProducts).toHaveBeenCalledTimes(1);
    });
    expect(searchProducts).toHaveBeenCalledWith(expect.objectContaining({ q: 'shoe', limit: 20 }));
    expect(result.current.state.mode).toBe('suggest');
  });

  it('loads category results without a query', async () => {
    const { result } = await renderHook(() => useSearchViewModel({ category: 'men' }), {
      wrapper: wrapperFor(),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    expect(result.current.state.mode).toBe('results');
    expect(result.current.state.items.every((item) => item.categoryId === 'men')).toBe(true);
    expect(result.current.autoFocus).toBe(false);
  });

  it('returns to idle when the input is cleared', async () => {
    const { result } = await renderHook(() => useSearchViewModel({ q: 'tiger' }), {
      wrapper: wrapperFor(),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    await act(async () => {
      result.current.actions.setInput('');
    });

    expect(result.current.state.status).toBe('idle');
    expect(result.current.state.items).toEqual([]);
  });

  it('switches to the results grid on submit', async () => {
    const { result } = await renderHook(() => useSearchViewModel({}), {
      wrapper: wrapperFor(),
    });

    await act(async () => {
      result.current.actions.setInput('tiger');
    });

    await act(async () => {
      result.current.actions.submit();
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    expect(result.current.state.mode).toBe('results');
    expect(result.current.state.items.some((item) => item.id === 'tiger-tee-red')).toBe(true);
  });

  it('does not load more while a page is already loading or when there is no next page', async () => {
    const searchProducts = jest.fn(
      async (request: { cursor?: string | null }): Promise<Page<ProductCard>> => {
        if (request.cursor) {
          return { items: [{ ...shoe, id: 'page-2' }], nextCursor: null, hasMore: false };
        }

        return { items: [shoe], nextCursor: '4', hasMore: true };
      },
    );
    const container = createContainer({ searchProducts });
    const { result } = await renderHook(() => useSearchViewModel({ category: 'ftw' }), {
      wrapper: wrapperFor(container),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    await act(async () => {
      result.current.actions.loadMore();
      result.current.actions.loadMore();
    });

    await waitFor(() => {
      expect(result.current.state.items).toHaveLength(2);
    });

    expect(searchProducts).toHaveBeenCalledTimes(2);

    await act(async () => {
      result.current.actions.loadMore();
    });

    expect(searchProducts).toHaveBeenCalledTimes(2);
  });

  it('keeps the list and marks a page error when a later page fails', async () => {
    const searchProducts = jest.fn(async (request: { cursor?: string | null }) => {
      if (request.cursor) {
        throw new AppError('server', 'Could not load search results');
      }

      return { items: [shoe], nextCursor: '4', hasMore: true };
    });
    const container = createContainer({ searchProducts });
    const { result } = await renderHook(() => useSearchViewModel({ category: 'ftw' }), {
      wrapper: wrapperFor(container),
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('content');
    });

    await act(async () => {
      result.current.actions.loadMore();
    });

    await waitFor(() => {
      expect(result.current.state.pageStatus).toBe('pageError');
    });

    expect(result.current.state.items).toEqual([shoe]);
    expect(result.current.state.status).toBe('content');
  });
});
