# Expo Storefront

Expo / React Native shopping app for the interview assignment. The app is built in step branches, starting from this foundation.

## Quick start

This project uses native modules (`expo-dev-client`, MMKV), so **Expo Go is not supported**.

```bash
npm install
cp .env.example .env
npx expo run:android
# or
npx expo run:ios
```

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

| Variable                   | Values                                     | Purpose                             |
| -------------------------- | ------------------------------------------ | ----------------------------------- |
| `EXPO_PUBLIC_API_BASE_URL` | URL                                        | Static JSON API host                |
| `EXPO_PUBLIC_DATA_SOURCE`  | `mock` \| `api`                            | Fixture data or the remote API      |
| `APP_VARIANT`              | `development` \| `preview` \| `production` | App name, bundle id, and URL scheme |

`APP_VARIANT` lets the three builds install side by side:

| Variant     | Name                 | Identifier                   | Scheme               |
| ----------- | -------------------- | ---------------------------- | -------------------- |
| development | Storefront (Dev)     | `com.storefront.app.dev`     | `storefront-dev`     |
| preview     | Storefront (Preview) | `com.storefront.app.preview` | `storefront-preview` |
| production  | Storefront           | `com.storefront.app`         | `storefront`         |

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

This branch (`step-5/testing`) adds the test plan, remaining scenario coverage, guard tests, accessibility role checks, coverage thresholds, and CI. EAS builds are the next step.
