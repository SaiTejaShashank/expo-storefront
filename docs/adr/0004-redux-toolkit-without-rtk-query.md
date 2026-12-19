# ADR 0004: Redux Toolkit without RTK Query

- Status: accepted
- Date: 2026-12-20

## Context

Step 2 moves server and app state into a shared store without changing screens. Product detail, similar items, search pages, categories, bag lines, and bundled remote config have different lifetimes. Content can be reused, prices need a later cache policy, and config is read once from local defaults. The assignment also asks to show state management rather than hide it behind a data-fetching library.

## Decision

Use Redux Toolkit with `configureStore`, typed hooks, entity adapters, async thunks, memoised selectors, and listener middleware. Thunks reach use cases through the DI container passed as `extraArgument`. Do not add RTK Query.

Cache policy stays in repositories and thunks: request ids drop stale responses, abort on unmount does not record an error, and entities update only when `updatedAt` changes. Bag persistence and `add_to_bag` / `size_select` analytics run in listeners so reducers stay pure.

## Consequences

We write more request-status code than RTK Query or TanStack Query would generate. In return, each resource keeps an explicit policy, the repository and mapper layers stay framework-agnostic, and screens still talk only to ViewModels.
