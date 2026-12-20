# Deployment

EAS Build and EAS Update for Expo Storefront. Use `npx eas-cli@latest` for every EAS command.

The EAS project is `@saitejashashank/expo-storefront` (`aa46897c-a689-4d55-9493-f9bd211edade`). Runtime version policy is `nativeVersion`, so an update only reaches a binary whose `version` and build number match. The current runtime is `1.0.2(1)`.

Icon and splash changes are native. Verify them on a preview or production build, not Expo Go or a development client.

## Prerequisites

```bash
npx eas-cli@latest login
npx eas-cli@latest whoami
```

## Environment variables

`EXPO_PUBLIC_*` values are public. They are stored as plaintext EAS environment variables and also listed on each `eas.json` profile. `eas update --environment` reads the EAS environment, not the `eas.json` `env` block.

| Environment   | `APP_VARIANT` | `APP_NAME`             | `APP_BUNDLE_ID`          | `EXPO_PUBLIC_DATA_SOURCE` | `EXPO_PUBLIC_API_BASE_URL`                    | `EXPO_PUBLIC_REMOTE_CONFIG_SOURCE` | `EXPO_PUBLIC_ANALYTICS_SINK` | `EXPO_PUBLIC_CRASH_SINK` |
| ------------- | ------------- | ---------------------- | ------------------------ | ------------------------- | --------------------------------------------- | ---------------------------------- | ---------------------------- | ------------------------ |
| `development` | `development` | `Storefront (Dev)`     | `com.storefront.app.dev` | `mock`                    | `https://illustrious-dusk-3ad267.netlify.app` | `defaults`                         | `console`                    | `console`                |
| `preview`     | `preview`     | `Storefront (Preview)` | `com.storefront.app.dev` | `api`                     | `https://illustrious-dusk-3ad267.netlify.app` | `firebase`                         | `firebase`                   | `firebase`               |
| `production`  | `production`  | `Storefront`           | `com.storefront.app.dev` | `api`                     | `https://illustrious-dusk-3ad267.netlify.app` | `firebase`                         | `firebase`                   | `firebase`               |

`APP_NAME` and `APP_BUNDLE_ID` are native. Change them on the EAS environment, then make a new binary. Preview and production currently share `com.storefront.app.dev` so the existing Firebase files attach. Local files stay gitignored. EAS builds read secret file variables `GOOGLE_SERVICES_JSON` and `GOOGLE_SERVICE_INFO_PLIST`. Setup steps are in [docs/FIREBASE.md](docs/FIREBASE.md).

Create or update a variable:

```bash
npx eas-cli@latest env:set --name EXPO_PUBLIC_DATA_SOURCE --value api --environment preview --visibility plaintext
```

List or pull variables:

```bash
npx eas-cli@latest env:list --environment preview
npx eas-cli@latest env:pull --environment preview
```

`eas env:pull` writes a local `.env` file. Keep that file gitignored. Tests stay on the mock data source.

Preview and production builds load the hosted catalog. Account uses the Rick and Morty API when the data source is `api`.

## Build profiles

| Profile                 | Output                | Channel      | Environment   |
| ----------------------- | --------------------- | ------------ | ------------- |
| `development`           | Dev client, internal  | —            | `development` |
| `preview`               | Android APK, internal | `preview`    | `preview`     |
| `preview-ios-simulator` | iOS Simulator build   | `preview`    | `preview`     |
| `production`            | Android AAB           | `production` | `production`  |

## Android preview APK

```bash
npx eas-cli@latest build -p android --profile preview
```

APK: https://expo.dev/artifacts/eas/1QNR89rGfsr_WHg5jQgO1ahiPrqrAgvGHS5Wwh-wGU8.apk

Build: https://expo.dev/accounts/saitejashashank/projects/expo-storefront/builds/be2cb2a4-f72a-4ea2-b12d-4f95d78064a6

Install the APK, open Account › App info, and confirm the update source is **Embedded**.

## OTA verification

Publish the update only after the preview APK that contains the current icon, splash, and native config is installed. A `version`, `buildNumber`, or `versionCode` change requires a new binary.

1. Build and install the preview APK. Account › App info shows **Embedded**.
2. Change a visible string, for example `pdp.addToBag` in `src/core/i18n/locales/en.json`.
3. Publish:

```bash
npx eas-cli@latest update --channel preview --message "Update add-to-bag copy" --environment preview
```

4. Force-close and relaunch the app twice. The new copy should appear, and Account › App info should show the new update id.
5. Revert the copy change after screenshots unless the owner wants to keep it.

Current preview OTA: https://expo.dev/accounts/saitejashashank/projects/expo-storefront/updates/41ec5033-520e-4863-8548-b4e92ee69294

Android update id: `01a2932a-aced-73c5-a3aa-3129b0c85840`

Embedded copy: **Add to bag**. After relaunch: **Add to bag (updated via OTA)**.

## iOS

This project does not ship an iOS binary. There is no Apple developer account on our side.

A reviewer can build locally with Xcode:

```bash
npx expo run:ios
```

Or produce a simulator build on EAS (no Apple credentials required):

```bash
npx eas-cli@latest build -p ios --profile preview-ios-simulator
```

## Production

```bash
npx eas-cli@latest build -p android --profile production
npx eas-cli@latest update --channel production --message "Production update" --environment production
```
