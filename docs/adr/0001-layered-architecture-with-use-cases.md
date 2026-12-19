# ADR 0001: Layered architecture with use cases

- Status: accepted
- Date: 2026-12-19

## Context

The assignment is small, but the reviewer asked to see how the work is structured. Screens that fetch, map, and render in one file become hard to test.

## Decision

Split each feature into data, domain, and presentation. Screens talk to a ViewModel. Use cases are plain functions and exist only when there is a business rule to own. Thin pass-throughs call the repository directly.

## Consequences

There are more files than a demo usually needs. In return, mappers, cache policy, and screen state can be tested without rendering the whole app.
