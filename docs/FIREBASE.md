# Firebase setup

The app boots from the last stored remote-config snapshot, or bundled defaults when storage is empty, and from console analytics/crash logging. Firebase is optional and stays off until native config files are present and the env switches are flipped. The same boot path is used for local runs, development builds, preview builds, and production builds.

React Native Firebase is used, not the Firebase JS SDK. Analytics and Crashlytics need a development build. Expo Go is not supported.

This Expo SDK 54 app pins `@react-native-firebase/*` to `26.4.2`. Version 27 needs Kotlin 2.4 and fails to compile on the Kotlin toolchain that ships with SDK 54.

## 1. Keep the default boot path

Copy `.env.example` to `.env` if needed. These values keep Firebase idle:

```bash
EXPO_PUBLIC_REMOTE_CONFIG_SOURCE=defaults
EXPO_PUBLIC_ANALYTICS_SINK=console
EXPO_PUBLIC_CRASH_SINK=console
```

Start Metro with `npx expo start`. The store reads local defaults immediately. No Firebase fetch runs.

## 2. Local development files

Firebase client files contain project API keys and stay out of git.

1. Open the [Firebase console](https://console.firebase.google.com/) and create a project.
2. Add an Android app whose package name matches the variant you run, for example `com.storefront.app.dev`.
3. Add an iOS app whose bundle id matches the same variant.
4. Download `google-services.json` and `GoogleService-Info.plist`.
5. Copy the example templates, then replace them with the Console downloads:

```bash
cp google-services.json.example google-services.json
cp GoogleService-Info.plist.example GoogleService-Info.plist
```

Place both files in the project root. They are gitignored. Package names and bundle ids for each variant are listed in the README.

`app.config.ts` adds the React Native Firebase plugins only when a config file is present **and** its package name or bundle id matches `APP_BUNDLE_ID`. Preview and production currently set `APP_BUNDLE_ID=com.storefront.app.dev` so the existing Firebase files attach.

## 3. Enable Remote Config

In Firebase Remote Config, create a string parameter named `storefront`. Paste the JSON from `src/core/remote-config/defaults.ts` as the value, then publish.

The app reads that JSON, merges it with local defaults, and keeps any missing default keys. Category tabs follow `navigation.categories.order`. Product sections follow `screens.pdp.sections`.

On launch the store reads the local cache first. A Firebase fetch then runs in the background and writes the new snapshot for the next launch. The current session keeps the values it booted with.

This project sets `minimumFetchIntervalMillis` to `0` on every build so a published change is easy to verify. A live production app would normally keep the Firebase default of 12 hours.

## 4. Rebuild the native app

After the files are in place:

```bash
npx expo prebuild --clean
npx expo run:android
# or
npx expo run:ios
```

Rebuild after adding the files. An older development client will not contain the Firebase native modules.

iOS uses dynamic frameworks because React Native Firebase resolves the Apple SDK with Swift Package Manager. Crashlytics with SPM reads `ios/GoogleService-Info.plist`, so `plugins/withCrashlyticsGoogleServicesPlist.js` copies the plist there during prebuild.

## 5. EAS Build files

Gitignored files are not uploaded to EAS. Store the same files as secret file variables on the `development`, `preview`, and `production` environments:

```bash
npx eas-cli@latest env:set --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --environment development --environment preview --environment production --visibility secret --scope project
npx eas-cli@latest env:set --name GOOGLE_SERVICE_INFO_PLIST --type file --value ./GoogleService-Info.plist --environment development --environment preview --environment production --visibility secret --scope project
```

During a cloud build, `eas-build-pre-install` copies those files into the project root before prebuild. Keep `APP_BUNDLE_ID` equal to the package name and bundle id inside those files. If you later change the identifier, register matching Firebase apps, download the new files, and run the `env:set` commands again.

## 6. Switch the adapters

After a successful native rebuild:

```bash
EXPO_PUBLIC_REMOTE_CONFIG_SOURCE=firebase
EXPO_PUBLIC_ANALYTICS_SINK=firebase
EXPO_PUBLIC_CRASH_SINK=firebase
```

Restart Metro, or relaunch the preview or production build. The store paints the last cached remote-config snapshot immediately, or bundled defaults when the cache is empty. A Firebase Remote Config fetch then runs in the background and writes the new snapshot for the next launch. Analytics events and JS errors go to Firebase when those sinks are `firebase`.

If a Firebase call fails, remote config stays on the stored snapshot, or bundled defaults when storage is empty, and analytics/crash calls are dropped rather than crashing boot.

## Env switches

| Variable                           | Values                   | Default    |
| ---------------------------------- | ------------------------ | ---------- |
| `EXPO_PUBLIC_REMOTE_CONFIG_SOURCE` | `defaults` \| `firebase` | `defaults` |
| `EXPO_PUBLIC_ANALYTICS_SINK`       | `console` \| `firebase`  | `console`  |
| `EXPO_PUBLIC_CRASH_SINK`           | `console` \| `firebase`  | `console`  |

Preview and production EAS profiles currently use the Firebase adapters. Development EAS stays on defaults and console. Change those values later on the matching EAS environment, then rebuild if the native identifier also changes.
