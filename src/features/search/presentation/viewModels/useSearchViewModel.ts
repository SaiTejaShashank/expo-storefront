import { useCallback, useEffect, useReducer, useRef } from 'react';

import { useContainer } from '@/app-di/ContainerProvider';
import { isAppError } from '@/core/errors/appError';
import { debounce } from '@/core/utils/debounce';
import { normalizeSearchQuery } from '../../domain/usecases';

import {
  createInitialSearchState,
  searchReducer,
  type SearchMode,
  type SearchState,
} from './searchReducer';

export type SearchViewModelArgs = {
  q?: string;
  category?: string;
};

export type SearchActions = {
  setInput: (value: string) => void;
  submit: () => void;
  selectCategory: (id: string) => void;
  retry: () => void;
  loadMore: () => void;
  retryPage: () => void;
};

function shouldSearch(query: string, category: string | null, minChars: number): boolean {
  return Boolean(category) || normalizeSearchQuery(query).length >= minChars;
}

export function useSearchViewModel({ q, category }: SearchViewModelArgs): {
  state: SearchState;
  actions: SearchActions;
  autoFocus: boolean;
} {
  const container = useContainer();
  const searchConfig = container.remoteConfig.getConfig().features.search;
  const [state, dispatch] = useReducer(searchReducer, createInitialSearchState({ q, category }));
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const runSearch = useCallback(
    async (mode: 'first' | 'more') => {
      const current = stateRef.current;
      const query = current.input;
      const selectedCategory = current.category;

      if (mode === 'first' && !shouldSearch(query, selectedCategory, searchConfig.minChars)) {
        abortRef.current?.abort();
        dispatch({ type: 'idle' });
        return;
      }

      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      dispatch({ type: mode === 'first' ? 'loadStart' : 'loadMoreStart' });

      try {
        const page = await container.searchProducts({
          q: query,
          category: selectedCategory ?? undefined,
          cursor: mode === 'more' ? current.nextCursor : null,
          limit: searchConfig.pageSize,
          signal: controller.signal,
        });

        if (requestId !== requestIdRef.current) {
          return;
        }

        if (mode === 'first') {
          if (page.items.length === 0) {
            dispatch({ type: 'loadEmpty' });
            return;
          }

          dispatch({
            type: 'loadSuccess',
            items: page.items,
            nextCursor: page.nextCursor,
            hasMore: page.hasMore,
          });
          return;
        }

        dispatch({
          type: 'loadMoreSuccess',
          items: [...current.items, ...page.items],
          nextCursor: page.nextCursor,
          hasMore: page.hasMore,
        });
      } catch (error) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        if (isAppError(error) && error.code === 'cancelled') {
          return;
        }

        dispatch({ type: mode === 'first' ? 'loadError' : 'loadMoreError' });
      }
    },
    [container, searchConfig.minChars, searchConfig.pageSize],
  );

  const commitQuery = useCallback(
    (value: string, mode: SearchMode) => {
      const normalised = normalizeSearchQuery(value);
      dispatch({ type: 'queryCommitted', query: normalised, mode });
      stateRef.current = {
        ...stateRef.current,
        input: value,
        query: normalised,
        mode,
      };
      void runSearch('first');
    },
    [runSearch],
  );

  const debouncedCommitRef = useRef(
    debounce((value: string) => {
      commitQuery(value, 'suggest');
    }, searchConfig.debounceMs),
  );

  useEffect(() => {
    debouncedCommitRef.current.cancel();
    debouncedCommitRef.current = debounce((value: string) => {
      commitQuery(value, 'suggest');
    }, searchConfig.debounceMs);

    return () => {
      debouncedCommitRef.current.cancel();
    };
  }, [commitQuery, searchConfig.debounceMs]);

  useEffect(() => {
    if (
      shouldSearch(state.input, state.category, searchConfig.minChars) &&
      state.status === 'loading'
    ) {
      void runSearch('first');
    }

    return () => {
      abortRef.current?.abort();
    };
    // Initial browse/search only. Later queries go through debounce or submit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;

    void container
      .getCategories()
      .then((categories) => {
        if (!cancelled) {
          dispatch({ type: 'categoriesLoaded', categories });
        }
      })
      .catch(() => {
        if (!cancelled) {
          dispatch({ type: 'categoriesLoaded', categories: [] });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [container]);

  const setInput = useCallback(
    (value: string) => {
      dispatch({ type: 'inputChanged', input: value });
      stateRef.current = { ...stateRef.current, input: value };

      if (!shouldSearch(value, stateRef.current.category, searchConfig.minChars)) {
        debouncedCommitRef.current.cancel();
        abortRef.current?.abort();
        if (stateRef.current.category) {
          commitQuery(value, 'results');
          return;
        }

        dispatch({ type: 'idle' });
        return;
      }

      debouncedCommitRef.current(value);
    },
    [commitQuery, searchConfig.minChars],
  );

  const submit = useCallback(() => {
    debouncedCommitRef.current.cancel();
    const value = stateRef.current.input;

    if (!shouldSearch(value, stateRef.current.category, searchConfig.minChars)) {
      return;
    }

    dispatch({ type: 'submitted' });
    commitQuery(value, 'results');
  }, [commitQuery, searchConfig.minChars]);

  const selectCategory = useCallback(
    (id: string) => {
      debouncedCommitRef.current.cancel();
      const next = stateRef.current.category === id ? null : id;
      dispatch({ type: 'categorySelected', category: next });
      stateRef.current = { ...stateRef.current, category: next, mode: 'results' };

      if (!shouldSearch(stateRef.current.input, next, searchConfig.minChars)) {
        abortRef.current?.abort();
        dispatch({ type: 'idle' });
        return;
      }

      void runSearch('first');
    },
    [runSearch, searchConfig.minChars],
  );

  const retry = useCallback(() => {
    void runSearch('first');
  }, [runSearch]);

  const loadMore = useCallback(() => {
    const current = stateRef.current;

    if (
      current.mode !== 'results' ||
      current.pageStatus === 'loadingMore' ||
      current.status === 'loading' ||
      !current.hasMore
    ) {
      return;
    }

    stateRef.current = { ...current, pageStatus: 'loadingMore' };
    void runSearch('more');
  }, [runSearch]);

  const retryPage = useCallback(() => {
    void runSearch('more');
  }, [runSearch]);

  return {
    state,
    autoFocus: !category,
    actions: {
      setInput,
      submit,
      selectCategory,
      retry,
      loadMore,
      retryPage,
    },
  };
}
