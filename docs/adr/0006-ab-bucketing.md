# ADR 0006: A/B variants are assigned locally from a stable install id

- Status: accepted
- Date: 2026-12-20

## Context

The add-to-bag CTA has two variants: inline and sticky. There is no experiment service in this assignment. The bundled remote config already describes the experiment key, salt, weights, and fallback.

## Decision

Persist a UUID install id in MMKV. Assign a variant with FNV-1a(`key:salt:installId`) modulo 100 against cumulative weights. `useExperiment` reads the bundled config, returns the fallback when the experiment is disabled, and logs `experiment_exposure` once per session.

## Consequences

The same install keeps the same variant across launches. Changing salt reshuffles assignment. There is no server-side override until a real remote-config provider lands.
