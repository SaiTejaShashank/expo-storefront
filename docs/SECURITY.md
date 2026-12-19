# Security

## Done

- **R8 minify.** Release Android builds enable R8 through `expo-build-properties` (`enableMinifyInReleaseBuilds`). Confirm the mapping file in the EAS build artifacts.
- **Resource shrinking.** `enableShrinkResourcesInReleaseBuilds` removes unused Android resources from release builds.
- **Hermes bytecode.** Hermes is the default engine. Release JS ships as bytecode.
- **No secrets in the bundle.** The app uses public `EXPO_PUBLIC_*` values only. There are no API keys or tokens in source.
- **HTTPS only.** `usesCleartextTraffic` is `false`. Catalog and account calls use HTTPS hosts.
- **Backup off.** `android.allowBackup` is `false`, so app data is not written to Google Drive backups.
- **Console stripped.** Production Babel transforms remove `console.*` calls. Development keeps them.
- **GET-only, no PII stored.** The catalog API is read-only. Account reads a public Rick and Morty character. The app does not collect names, emails, or payment data.

## Roadmap

- SSL pinning
- Play Integrity / App Attest
- Root and jailbreak detection
- MMKV encryption key stored in SecureStore
