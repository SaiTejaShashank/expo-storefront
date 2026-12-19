# ADR 0003: Remote config is bundled, not fetched

- Status: accepted
- Date: 2026-12-19

## Context

Category order, screen sections, and the add-to-bag experiment are operational config. They are not product catalog data. The static product API has no arrangement endpoint, and this assignment has no Amplitude or Firebase account.

## Decision

Define a `RemoteConfigProvider` interface and ship one implementation: typed local defaults compiled into the app. Swapping in a real remote provider later is a composition-root change.

## Consequences

Config changes require an app release or OTA update. The boundary is still real: screens read config through the provider, not through the product API.
