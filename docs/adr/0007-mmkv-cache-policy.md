# ADR 0007: Product cache is in-memory TTL/LRU plus a featured MMKV snapshot

- Status: accepted
- Date: 2026-12-20

## Context

Product detail includes price, so a cached PDP must not hide a stale amount. Cold start should still paint the last featured product immediately. Similar start pages, categories, and the search index match the API cache lifetimes.

## Decision

Keep an in-memory TTL/LRU cache keyed by every input and the data-source mode. Product detail is stale-while-revalidate: show the cached product, always refetch, and flag the price as refreshing until the new payload lands. Snapshot the featured product to MMKV so a cold start can paint that PDP before the network returns. Cache similar start pages for 300 seconds, categories and the search index for one hour, and skip cursor pages after `start`.

## Consequences

The repository owns cache policy. Screens stay presentational. Mock and API caches cannot leak into each other because the data-source mode is part of the key.
