# Expo Storefront

Expo / React Native shopping app for the interview assignment. The app is built in step branches, starting from this foundation.

## Quick start

This project uses native modules (`expo-dev-client`, MMKV), so **Expo Go is not supported**.

```bash
npm install
cp .env.example .env
cp google-services.json.example google-services.json
cp GoogleService-Info.plist.example GoogleService-Info.plist
npx expo run:android
# or
npx expo run:ios
```

Replace the copied Firebase files with the downloads from the Firebase console before enabling the Firebase env switches. Details are in [docs/FIREBASE.md](docs/FIREBASE.md).

After the development build is installed, start Metro with `npx expo start`. Rebuild the native app after adding a library with native code or changing `app.json` / `app.config.ts`.

## Scripts

| Script                  | What it does                                    |
| ----------------------- | ----------------------------------------------- |
| `npm start`             | Start Metro for the development build           |
| `npm run android`       | Build and launch the Android development client |
| `npm run ios`           | Build and launch the iOS development client     |
| `npm run lint`          | ESLint                                          |
| `npm run typecheck`     | `tsc --noEmit`                                  |
| `npm test`              | Jest                                            |
| `npm run test:coverage` | Jest with coverage thresholds and HTML report   |
| `npm run verify`        | lint + typecheck + test                         |

## Environment and variants

Copy `.env.example` to `.env`.

| Variable                           | Values                                     | Purpose                             |
| ---------------------------------- | ------------------------------------------ | ----------------------------------- |
| `EXPO_PUBLIC_API_BASE_URL`         | URL                                        | Static JSON API host                |
| `EXPO_PUBLIC_DATA_SOURCE`          | `mock` \| `api`                            | Fixture data or the remote API      |
| `EXPO_PUBLIC_REMOTE_CONFIG_SOURCE` | `defaults` \| `firebase`                   | Bundled layout defaults or Firebase |
| `EXPO_PUBLIC_ANALYTICS_SINK`       | `console` \| `firebase`                    | Console logs or Firebase Analytics  |
| `EXPO_PUBLIC_CRASH_SINK`           | `console` \| `firebase`                    | Console logs or Crashlytics         |
| `APP_VARIANT`                      | `development` \| `preview` \| `production` | App name, bundle id, and URL scheme |

`APP_VARIANT` lets the three builds install side by side:

| Variant     | Name                 | Identifier                   | Scheme               |
| ----------- | -------------------- | ---------------------------- | -------------------- |
| development | Storefront (Dev)     | `com.storefront.app.dev`     | `storefront-dev`     |
| preview     | Storefront (Preview) | `com.storefront.app.preview` | `storefront-preview` |
| production  | Storefront           | `com.storefront.app`         | `storefront`         |

To run locally against the hosted API, set `EXPO_PUBLIC_DATA_SOURCE=api` and keep `EXPO_PUBLIC_API_BASE_URL=https://illustrious-dusk-3ad267.netlify.app`. Tests stay on `mock`. Firebase stays off until you follow [docs/FIREBASE.md](docs/FIREBASE.md).

## EAS builds and updates

Build profiles live in [`eas.json`](eas.json). Preview and production use EAS environment variables, the hosted catalog API, and EAS Update channels. Full commands, env setup, and OTA proof steps are in [DEPLOYMENT.md](DEPLOYMENT.md).

```bash
npx eas-cli@latest build -p android --profile preview
```

APK: _placeholder until the preview build exists._

OTA proof: install the preview APK, confirm Account › App info shows **Embedded**, publish an update to the `preview` channel, then relaunch twice. Screenshots belong in [DEPLOYMENT.md](DEPLOYMENT.md).

The custom icon and splash screen are native assets. Check them on a preview or production build, not Expo Go or the development client.

### iOS

No iOS binary is shipped (no Apple developer account on our side). A reviewer can run:

```bash
npx eas-cli@latest build -p ios --profile preview-ios-simulator
```

or `npx expo run:ios` with Xcode.

## Docs

- [DEPLOYMENT.md](DEPLOYMENT.md) — EAS Build, env vars, APK, OTA, iOS handoff
- [docs/FIREBASE.md](docs/FIREBASE.md) — optional Remote Config, Analytics, and Crashlytics
- [docs/SECURITY.md](docs/SECURITY.md) — release hardening done vs roadmap
- [docs/ROADMAP.md](docs/ROADMAP.md) — remaining out-of-scope items

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and the ADRs in [docs/adr](docs/adr).

The API contract is in [docs/API_CONTRACT.md](docs/API_CONTRACT.md). Step 0 ships DTO types and fixtures copied from the deployed backend so later screens can run without the network.

## Navigation

The app uses a Shop | Account tab bar. Shop is the featured product screen. Account is the logged-in profile. Search and product routes stay on the root stack so they can open above the tabs.

The Account route is lazy: `React.lazy` + `Suspense` shows the account skeleton first, and Metro loads that screen's bundle when the Account tab is opened.

Deep link: `storefront://account` (development builds use the variant scheme, for example `storefront-dev://account`).

## Testing

Unit tests cover domain, data, store, and core. Functional tests are screen integration tests: real store, real ViewModel, mock data source, driven by user actions. Scenarios are listed in [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

```bash
npm run verify
npm run test:coverage
```

Coverage gates 80% lines on `src/core`, and on each feature's `domain`, `data`, and `store` folders. The last local run reported **89.97% lines** (853/948) on that set. Open `coverage/index.html` after `npm run test:coverage`. GitHub Actions runs lint, typecheck, and coverage on pull requests and `main`, then uploads the `coverage` artifact.

There is no E2E suite. Maestro on EAS Workflows is the next layer and is listed in the test plan roadmap.

## Current status

Step 0 (`step-0/foundation`) is the project skeleton: strict TypeScript, lint, tests, env, MMKV, i18n, image URL helper, and the API contract.

This branch (`step-6/eas-build-update`) adds EAS Build profiles, native-version runtime updates, Android release hardening, Storefront icon and splash assets, and deployment docs. The preview APK and OTA proof still need a confirmed EAS build and a device install.
