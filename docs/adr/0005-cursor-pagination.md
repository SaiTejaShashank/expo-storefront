# ADR 0005: Cursor pagination uses opaque path segments

- Status: accepted
- Date: 2026-12-20

## Context

The hosted storefront API is a static JSON bucket. It cannot evaluate query strings. Similar products and category listings are split into pages, and search downloads one index that the app paginates itself.

## Decision

Treat `page.nextCursor` as an opaque string. The first similar page is `/similar/start.json`. The next request puts that cursor in the path: `/similar/{cursor}.json`. Search and the mock catalog paginate in memory with a numeric offset cursor. Cursor pages after `start` are not cached.

## Consequences

The client never invents query parameters. A later live API can keep the same repository methods if it still returns an opaque `nextCursor`.
