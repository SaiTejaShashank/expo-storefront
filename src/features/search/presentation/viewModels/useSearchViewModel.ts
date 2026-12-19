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
};

export type SearchActions = {
  setInput: (value: string) => void;
  submit: () => void;
  retry: () => void;
  loadMore: () => void;
  retryPage: () => void;
};

function shouldSearch(query: string, minChars: number): boolean {
  return normalizeSearchQuery(query).length >= minChars;
}

export function useSearchViewModel({ q }: SearchViewModelArgs): {
  state: SearchState;
  actions: SearchActions;
  autoFocus: boolean;
} {
  const container = useContainer();
  const searchConfig = container.remoteConfig.getConfig().features.search;
  const [state, dispatch] = useReducer(searchReducer, createInitialSearchState({ q }));
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const runSearch = useCallback(
    async (mode: 'first' | 'more') => {
      const current = stateRef.current;
      const query = current.input;

      if (mode === 'first' && !shouldSearch(query, searchConfig.minChars)) {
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
    if (shouldSearch(state.input, searchConfig.minChars) && state.status === 'loading') {
      void runSearch('first');
    }

    return () => {
      abortRef.current?.abort();
    };
    // Initial search only. Later queries go through debounce or submit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setInput = useCallback(
    (value: string) => {
      dispatch({ type: 'inputChanged', input: value });
      stateRef.current = { ...stateRef.current, input: value };

      if (!shouldSearch(value, searchConfig.minChars)) {
        debouncedCommitRef.current.cancel();
        abortRef.current?.abort();
        dispatch({ type: 'idle' });
        return;
      }

      debouncedCommitRef.current(value);
    },
    [searchConfig.minChars],
  );

  const submit = useCallback(() => {
    debouncedCommitRef.current.cancel();
    const value = stateRef.current.input;

    if (!shouldSearch(value, searchConfig.minChars)) {
      return;
    }

    dispatch({ type: 'submitted' });
    commitQuery(value, 'results');
  }, [commitQuery, searchConfig.minChars]);

  const retry = useCallback(() => {
    void runSearch('first');
  }, [runSearch]);

  const loadMore = useCallback(() => {
    const current = stateRef.current;

    if (current.pageStatus === 'loadingMore' || current.status === 'loading' || !current.hasMore) {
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
    autoFocus: true,
    actions: {
      setInput,
      submit,
      retry,
      loadMore,
      retryPage,
    },
  };
}
