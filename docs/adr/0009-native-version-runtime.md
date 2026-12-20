# ADR 0009: Native version runtime

- Status: accepted
- Date: 2026-12-20

## Context

A previously published preview update must not install on the next binary. Fingerprint hashes change when native inputs change, but the team also needs a version bump that isolates OTA on purpose.

## Decision

Set `runtimeVersion.policy` to `nativeVersion`. The runtime string is `{version}({buildNumber|versionCode})`. App version is `1.0.2`, iOS build number is `1`, and Android version code is `1`, so the current runtime is `1.0.2(1)`. `eas.json` uses `appVersionSource: local` so a build and an update read the same numbers.

## Consequences

Bumping `version`, `ios.buildNumber`, or `android.versionCode` requires a new binary before the next OTA. Updates published for an older runtime stay on the channel and do not apply to the new build. JavaScript-only changes can still ship with `eas update` while the runtime stays `1.0.2(1)`.
