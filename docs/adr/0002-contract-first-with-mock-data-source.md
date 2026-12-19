# ADR 0002: Contract-first with a mock data source

- Status: accepted
- Date: 2026-12-19

## Context

The backend is a static JSON host. Frontend work should not wait on a deployed URL, and tests should not hit the network.

## Decision

Write the API contract first, copy DTO types and fixtures from the real seed, and switch mock vs remote at the composition root with `EXPO_PUBLIC_DATA_SOURCE`.

## Consequences

Fixtures can drift if the backend changes and nobody updates the copy. The fixture tests pin the shapes we depend on, and `docs/API_CONTRACT.md` is the synced contract.
