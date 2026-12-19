import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { selectSearchFeatureConfig } from '@/core/remote-config/selectors';
import { useAppDispatch, useAppSelector } from '@/core/store/hooks';
import { debounce } from '@/core/utils/debounce';

import { normalizeSearchQuery } from '../../domain/usecases';
import { makeSelectSearchCards, makeSelectSearchQuery } from '../../store/searchSelectors';
import { fetchSearchResults } from '../../store/searchThunks';
import { createInitialSearchState, type SearchMode, type SearchState } from './searchReducer';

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
  const dispatch = useAppDispatch();
  const searchConfig = useAppSelector(selectSearchFeatureConfig);
  const initial = createInitialSearchState({ q });
  const [input, setInputValue] = useState(initial.input);
  const [query, setQuery] = useState(initial.query);
  const [mode, setMode] = useState<SearchMode>(initial.mode);
  const [idle, setIdle] = useState(initial.status === 'idle');
  const selectSearchQuery = useMemo(() => makeSelectSearchQuery(), []);
  const selectSearchCards = useMemo(() => makeSelectSearchCards(), []);
  const queryState = useAppSelector((state) => selectSearchQuery(state, query, null));
  const items = useAppSelector((state) => selectSearchCards(state, query, null));
  const requestRef = useRef<{ abort: () => void } | null>(null);
  const stateRef = useRef<SearchState>(initial);
  const debouncedCommitRef = useRef(
    debounce((value: string) => {
      commitQueryRef.current(value, 'suggest');
    }, searchConfig.debounceMs),
  );
  const commitQueryRef = useRef<(value: string, mode: SearchMode) => void>(() => undefined);

  const runSearch = useCallback(
    (searchMode: 'first' | 'more') => {
      const current = stateRef.current;

      if (searchMode === 'first' && !shouldSearch(current.input, searchConfig.minChars)) {
        requestRef.current?.abort();
        setIdle(true);
        return;
      }

      requestRef.current?.abort();
      requestRef.current = dispatch(
        fetchSearchResults({
          q: current.input,
          category: null,
          cursor: searchMode === 'more' ? current.nextCursor : null,
          limit: searchConfig.pageSize,
          mode: searchMode,
        }),
      );
    },
    [dispatch, searchConfig.minChars, searchConfig.pageSize],
  );

  const commitQuery = useCallback(
    (value: string, nextMode: SearchMode) => {
      const normalised = normalizeSearchQuery(value);
      setInputValue(value);
      setQuery(normalised);
      setMode(nextMode);
      setIdle(false);
      stateRef.current = {
        ...stateRef.current,
        input: value,
        query: normalised,
        mode: nextMode,
        status: 'loading',
        pageStatus: 'idle',
      };
      runSearch('first');
    },
    [runSearch],
  );
  commitQueryRef.current = commitQuery;

  const derivedStatus: SearchState['status'] = idle
    ? 'idle'
    : queryState.status === 'idle'
      ? 'loading'
      : queryState.status;

  const state: SearchState = {
    input,
    query,
    mode,
    status: derivedStatus,
    items: idle ? [] : items,
    nextCursor: idle ? null : queryState.nextCursor,
    hasMore: idle ? false : queryState.hasMore,
    pageStatus: idle ? 'idle' : queryState.pageStatus,
  };
  stateRef.current = state;

  useEffect(() => {
    debouncedCommitRef.current.cancel();
    debouncedCommitRef.current = debounce((value: string) => {
      commitQueryRef.current(value, 'suggest');
    }, searchConfig.debounceMs);

    return () => {
      debouncedCommitRef.current.cancel();
    };
  }, [searchConfig.debounceMs]);

  useEffect(() => {
    if (shouldSearch(initial.input, searchConfig.minChars)) {
      runSearch('first');
    }

    return () => {
      requestRef.current?.abort();
    };
    // Initial search only. Later queries go through debounce or submit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setInput = useCallback(
    (value: string) => {
      setInputValue(value);
      stateRef.current = { ...stateRef.current, input: value };

      if (!shouldSearch(value, searchConfig.minChars)) {
        debouncedCommitRef.current.cancel();
        requestRef.current?.abort();
        setIdle(true);
        setQuery('');
        setMode('suggest');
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

    setMode('results');
    commitQuery(value, 'results');
  }, [commitQuery, searchConfig.minChars]);

  const retry = useCallback(() => {
    runSearch('first');
  }, [runSearch]);

  const loadMore = useCallback(() => {
    const current = stateRef.current;

    if (current.pageStatus === 'loadingMore' || current.status === 'loading' || !current.hasMore) {
      return;
    }

    stateRef.current = { ...current, pageStatus: 'loadingMore' };
    runSearch('more');
  }, [runSearch]);

  const retryPage = useCallback(() => {
    runSearch('more');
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
