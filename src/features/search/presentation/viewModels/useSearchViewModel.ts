import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useContainer } from '@/app-di/ContainerProvider';
import { useAppDispatch, useAppSelector } from '@/core/store/hooks';
import { debounce } from '@/core/utils/debounce';
import type { Category } from '@/features/catalog/domain/models';

import { normalizeSearchQuery } from '../../domain/usecases';
import { makeSelectSearchCards, makeSelectSearchQuery } from '../../store/searchSelectors';
import { fetchSearchResults } from '../../store/searchThunks';
import { createInitialSearchState, type SearchMode, type SearchState } from './searchReducer';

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
  const dispatch = useAppDispatch();
  const searchConfig = container.remoteConfig.getConfig().features.search;
  const initial = createInitialSearchState({ q, category });
  const [input, setInputValue] = useState(initial.input);
  const [query, setQuery] = useState(initial.query);
  const [selectedCategory, setSelectedCategory] = useState(initial.category);
  const [mode, setMode] = useState<SearchMode>(initial.mode);
  const [idle, setIdle] = useState(initial.status === 'idle');
  const [categories, setCategories] = useState<Category[]>([]);
  const selectSearchQuery = useMemo(() => makeSelectSearchQuery(), []);
  const selectSearchCards = useMemo(() => makeSelectSearchCards(), []);
  const queryState = useAppSelector((state) => selectSearchQuery(state, query, selectedCategory));
  const items = useAppSelector((state) => selectSearchCards(state, query, selectedCategory));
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

      if (
        searchMode === 'first' &&
        !shouldSearch(current.input, current.category, searchConfig.minChars)
      ) {
        requestRef.current?.abort();
        setIdle(true);
        return;
      }

      requestRef.current?.abort();
      requestRef.current = dispatch(
        fetchSearchResults({
          q: current.input,
          category: current.category,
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
    category: selectedCategory,
    mode,
    status: derivedStatus,
    items: idle ? [] : items,
    nextCursor: idle ? null : queryState.nextCursor,
    hasMore: idle ? false : queryState.hasMore,
    pageStatus: idle ? 'idle' : queryState.pageStatus,
    categories,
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
    if (shouldSearch(initial.input, initial.category, searchConfig.minChars)) {
      runSearch('first');
    }

    return () => {
      requestRef.current?.abort();
    };
    // Initial browse/search only. Later queries go through debounce or submit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;

    void container
      .getCategories()
      .then((next) => {
        if (!cancelled) {
          setCategories(next);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCategories([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [container]);

  const setInput = useCallback(
    (value: string) => {
      setInputValue(value);
      stateRef.current = { ...stateRef.current, input: value };

      if (!shouldSearch(value, stateRef.current.category, searchConfig.minChars)) {
        debouncedCommitRef.current.cancel();
        requestRef.current?.abort();
        if (stateRef.current.category) {
          commitQuery(value, 'results');
          return;
        }

        setIdle(true);
        setQuery('');
        setMode('suggest');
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

    setMode('results');
    commitQuery(value, 'results');
  }, [commitQuery, searchConfig.minChars]);

  const selectCategory = useCallback(
    (id: string) => {
      debouncedCommitRef.current.cancel();
      const next = stateRef.current.category === id ? null : id;
      setSelectedCategory(next);
      setMode('results');
      stateRef.current = { ...stateRef.current, category: next, mode: 'results' };

      if (!shouldSearch(stateRef.current.input, next, searchConfig.minChars)) {
        requestRef.current?.abort();
        setIdle(true);
        return;
      }

      setIdle(false);
      runSearch('first');
    },
    [runSearch, searchConfig.minChars],
  );

  const retry = useCallback(() => {
    runSearch('first');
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
    runSearch('more');
  }, [runSearch]);

  const retryPage = useCallback(() => {
    runSearch('more');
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
