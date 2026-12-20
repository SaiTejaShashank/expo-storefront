# ADR 0008: Fingerprint runtime version

- Status: superseded
- Date: 2026-12-20

## Context

EAS Update can ship JavaScript and assets to an installed binary. Native code, icons, splash screens, and config plugins cannot change over the air. The runtime version decides which updates a binary will accept.

## Decision

Set `runtimeVersion.policy` to `fingerprint`. Expo hashes the native runtime so an update only reaches builds whose native layer matches. Preview and production binaries subscribe to the `preview` and `production` channels in `eas.json`.

## Consequences

Changing native config, the app icon, or the splash screen requires a new store or preview build before the next OTA. JavaScript-only changes, such as copy, can still ship with `eas update`.

Superseded by [ADR 0009](0009-native-version-runtime.md).
