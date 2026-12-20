# Expo Storefront

Expo / React Native shopping app for the interview assignment. Final code is on `main`.

Preview APK: [Download 1.0.2](https://expo.dev/artifacts/eas/1QNR89rGfsr_WHg5jQgO1ahiPrqrAgvGHS5Wwh-wGU8.apk)

Expo Go is not supported. The app uses native modules (`expo-dev-client`, MMKV, React Native Firebase).

## Setup after clone

Requirements: Node 20.19+, npm, and Xcode and/or Android Studio.

```bash
git clone https://github.com/SaiTejaShashank/expo-storefront.git
cd expo-storefront
npm install
cp .env.example .env
npx expo run:android
# or
npx expo run:ios
```

After the development build is installed, start Metro with `npx expo start`. Rebuild after native dependency, `app.json`, or `app.config.ts` changes.

Firebase is optional for the first run. Keep the `.env.example` defaults (`defaults` / `console`) until you add real Firebase files. Setup is in [docs/FIREBASE.md](docs/FIREBASE.md).

```bash
cp google-services.json.example google-services.json
cp GoogleService-Info.plist.example GoogleService-Info.plist
```

Replace those copies with Firebase Console downloads before switching the Firebase env values.

## Scripts

| Script                  | What it does                                    |
| ----------------------- | ----------------------------------------------- |
| `npm start`             | Start Metro for the development build           |
| `npm run android`       | Build and launch the Android development client |
| `npm run ios`           | Build and launch the iOS development client     |
| `npm run lint`          | ESLint                                          |
| `npm run typecheck`     | `tsc --noEmit`                                  |
| `npm test`              | Jest                                            |
| `npm run test:coverage` | Jest with coverage thresholds                   |
| `npm run verify`        | lint + typecheck + test                         |

## Environment

Copy `.env.example` to `.env`. Every supported variable is listed there.

| Variable                           | Values                                     | Purpose                                  |
| ---------------------------------- | ------------------------------------------ | ---------------------------------------- |
| `EXPO_PUBLIC_API_BASE_URL`         | URL                                        | Hosted catalog API                       |
| `EXPO_PUBLIC_DATA_SOURCE`          | `mock` \| `api`                            | Fixtures or the remote API               |
| `EXPO_PUBLIC_REMOTE_CONFIG_SOURCE` | `defaults` \| `firebase`                   | Bundled layout or Firebase Remote Config |
| `EXPO_PUBLIC_ANALYTICS_SINK`       | `console` \| `firebase`                    | Console logs or Firebase Analytics       |
| `EXPO_PUBLIC_CRASH_SINK`           | `console` \| `firebase`                    | Console logs or Crashlytics              |
| `APP_VARIANT`                      | `development` \| `preview` \| `production` | URL scheme, plus fallback name and id    |
| `APP_NAME`                         | string                                     | Native app name                          |
| `APP_BUNDLE_ID`                    | reverse-DNS id                             | iOS bundle id and Android package        |

To run against the hosted API, set `EXPO_PUBLIC_DATA_SOURCE=api`. Tests stay on `mock`.

The app opens on Shop. Account is the second tab. Search opens above the tabs. Product detail is a hidden tab route, so the tab bar stays visible.

Deep links on a development build:

- `storefront-dev://product/<id>`
- `storefront-dev://search`
- `storefront-dev://account`

`APP_NAME` and `APP_BUNDLE_ID` override the native name and identifier. Preview and production currently use `com.storefront.app.dev` so they match the Firebase files and Remote Config can run on the APK.

| Variant     | Default name         | Current identifier       | Scheme               |
| ----------- | -------------------- | ------------------------ | -------------------- |
| development | Storefront (Dev)     | `com.storefront.app.dev` | `storefront-dev`     |
| preview     | Storefront (Preview) | `com.storefront.app.dev` | `storefront-preview` |
| production  | Storefront           | `com.storefront.app.dev` | `storefront`         |

## Backend

The catalog API is already deployed. No backend setup is required.

- Base URL: `https://illustrious-dusk-3ad267.netlify.app`
- Example: `https://illustrious-dusk-3ad267.netlify.app/v1/products/featured.json`
- Contract: [docs/API_CONTRACT.md](docs/API_CONTRACT.md)

The account screen calls the public [Rick and Morty character API](https://rickandmortyapi.com/documentation/#get-a-single-character).

## Architecture

The app uses Clean Architecture with MVVM. Routes stay in `app/`. Each feature splits into `data`, `domain`, and `presentation`. Screens talk to a ViewModel.

- **Patterns.** Repository, adapter, use case, factory DI container, and Redux as the observer for screen and bag state. Mock and API sources share the same repository contract. Console and Firebase sinks share the same analytics and crash contracts.
- **Offline.** MMKV keeps the last featured product, remote-config snapshot, and Account profile. Cold start paints that data, then refreshes. Categories, similar start pages, and the search index also sit in an in-memory TTL/LRU cache.
- **Optimisations.** FlashList for similar products and search, a lazy Account route, memoised PDP sections, width-bucketed images with `memory-disk` cache, and stale-while-revalidate on product price.
- **Design system.** Screens import UI from `@ds`. Tokens cover colour, spacing, type, radius, and motion. Themes support system, light, and dark. The design system does not import features, so a second store can reuse the same components.
- **API client.** GET retries network, timeout, 5xx, and 429 up to two times with jittered backoff. `Retry-After` wins when the server sends it. 404 and aborted requests stop immediately.

More detail is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Known issues

- Category tabs stay on the featured product screen. A product listing page was left out to keep the flow small.
- `/v1/products/featured.json` returns the same featured product for every category. The intended flow is: open a category, show that category's featured product plus more products from it, and load the new featured product when the tab changes. The backend stayed as-is because of time.

## Branches

Each assignment step is on its own branch. `main` has the final app.

| Branch                    | Step       | What landed                                            |
| ------------------------- | ---------- | ------------------------------------------------------ |
| `step-0/foundation`       | Foundation | TypeScript, lint, tests, env, MMKV, i18n, API contract |
| `step-1/pdp`              | Step 1     | Product detail from the shared layout                  |
| `step-1/search`           | Step 1     | Search screen, category chips, header search           |
| `step-2/state-management` | Step 2     | Redux Toolkit store, bag, catalog, search, config      |
| `step-3/remote-data`      | Step 3     | Remote JSON API, cache policy, A/B add-to-bag          |
| `step-4/account-screen`   | Step 4     | Account tab, Rick and Morty profile, lazy route        |
| `step-5/testing`          | Step 5     | Test plan, coverage gates, CI                          |
| `step-6/eas-build-update` | Step 6     | EAS Build profiles, EAS Update, release hardening      |
| `main`                    | Final      | PDP, Firebase, OTA, and iOS build fixes                |

`step-1/ds` holds the design-system work used by Step 1.

## Features

1. Category tabs and product sections are configurable from remote config.
2. Similar products and search results use FlashList, with cursor pagination on similar items.
3. Add to bag has A/B variants (`inline` and `sticky`) from remote config.
4. EAS Update can ship JavaScript changes to a matching binary.
5. Android and iOS builds run through Expo / EAS.
6. The Account screen is lazy loaded.
7. Data sources, repositories, and env switches keep the app ready for another store or API.
8. Theme: system, light, and dark.
9. Language: English and Hindi.
10. Analytics and crash reporting, with console or Firebase sinks.
11. Accessibility covers roles, labels, selected and expanded states, loading announcements, and reduced motion.
12. Product images use width-based CDN URLs and on-device caching.

## Decisions

- **Account cache.** The last profile is stored in MMKV so Account can paint immediately, then refresh from the network.
- **Startup.** The featured product and remote-config snapshot are stored locally. Cold start paints that data first, then refreshes in the background.
- **Product price.** Product detail always refetches. Price changes often, so a cached PDP is shown only while the new payload loads.
- **State.** Redux Toolkit holds screen and bag state. RTK Query is not used, so each resource keeps an explicit cache policy.
- **Remote config.** Layout defaults ship in the app. Firebase can override them after native files are present. See [docs/FIREBASE.md](docs/FIREBASE.md).

More rationale is in [docs/adr](docs/adr).

## Testing

Unit tests cover domain, data, store, and core. Functional tests boot a screen with the real store, ViewModel, and mock data source. Scenarios are in [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

```bash
npm run verify
npm run test:coverage
```

Coverage gates 80% lines on `src/core` and on each feature `domain`, `data`, and `store` folder. GitHub Actions runs lint, typecheck, and coverage on pull requests and `main`.

## EAS builds and updates

Profiles are in [`eas.json`](eas.json). Commands and OTA proof steps are in [DEPLOYMENT.md](DEPLOYMENT.md).

```bash
npx eas-cli@latest build -p android --profile preview
```

### Final Android build

The preview APK is version `1.0.2`, runtime `1.0.2(1)`, channel `preview`. The embedded button copy is **Add to bag**.

- EAS build: https://expo.dev/accounts/saitejashashank/projects/expo-storefront/builds/be2cb2a4-f72a-4ea2-b12d-4f95d78064a6
- APK download: [https://expo.dev/artifacts/eas/1QNR89rGfsr_WHg5jQgO1ahiPrqrAgvGHS5Wwh-wGU8.apk](https://expo.dev/artifacts/eas/1QNR89rGfsr_WHg5jQgO1ahiPrqrAgvGHS5Wwh-wGU8.apk)

### OTA release

The preview channel has the add-to-bag copy update for runtime `1.0.2(1)`. Both A/B variants (`inline` and `sticky`) show **Add to bag (updated via OTA)**.

- Update group: https://expo.dev/accounts/saitejashashank/projects/expo-storefront/updates/41ec5033-520e-4863-8548-b4e92ee69294
- Android update id: `01a2932a-aced-73c5-a3aa-3129b0c85840`

Verify on the installed preview build:

1. Install the APK above. The embedded button reads **Add to bag**.
2. Open a product. Inline and sticky layouts share the same add-to-bag label.
3. Force-close and relaunch the app twice so the update can download and apply.
4. Confirm the button reads **Add to bag (updated via OTA)**.
5. Open Account › App info. Channel should be `preview`, and EAS update id should be `01a2932a-aced-73c5-a3aa-3129b0c85840`.

There is no Apple Developer account on this side, so no IPA is shipped. A reviewer can run `npx expo run:ios` or:

```bash
npx eas-cli@latest build -p ios --profile preview-ios-simulator
```

## Next

These can be added later. The same list lives in [docs/ROADMAP.md](docs/ROADMAP.md) and [docs/SECURITY.md](docs/SECURITY.md).

**Product**

- Product listing page
- Per-category featured product API
- Cart, checkout, wishlist, and login
- Write APIs
- Store switcher
- Live search ranking
- Split product APIs for content, price, and stock

**Security**

- SSL pinning
- App integrity (Play Integrity / App Attest)
- Root and jailbreak detection
- MMKV encryption key in SecureStore

**Platform and quality**

- Universal Links / App Links
- RTL
- Storybook
- Maestro end-to-end tests on EAS Workflows
- Amplitude remote config and analytics adapters

## Docs

- [DEPLOYMENT.md](DEPLOYMENT.md) — EAS Build, env vars, APK, OTA
- [docs/FIREBASE.md](docs/FIREBASE.md) — Remote Config, Analytics, Crashlytics
- [docs/API_CONTRACT.md](docs/API_CONTRACT.md) — hosted catalog API
- [docs/TEST_PLAN.md](docs/TEST_PLAN.md) — unit and functional scenarios
- [docs/SECURITY.md](docs/SECURITY.md) — release hardening
- [docs/ROADMAP.md](docs/ROADMAP.md) — out of scope items
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — layers and rules
