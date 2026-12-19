# Expo Storefront

Expo / React Native shopping app for the interview assignment.

## Development build

This project uses native modules (`expo-dev-client`, and later MMKV), so **Expo Go is not supported**.

1. Install dependencies

   ```bash
   npm install
   cp .env.example .env
   ```

2. Create and launch a development build

   ```bash
   npx expo run:android
   # or
   npx expo run:ios
   ```

3. After the native app is installed, start Metro with:

   ```bash
   npx expo start
   ```

Rebuild the native app after adding a library with native code or changing `app.json` / `app.config.ts`.
