# Roadmap

Items below are out of scope for the current assignment. They stay in docs only.

## Product

- Product listing page (PLP)
- Cart screen, checkout, wishlist, and login
- Any POST or other write API
- Store switcher UI
- Live search ranking
- Split product APIs (content / price / stock)

## Config, analytics, and observability

The app ships a `RemoteConfigProvider` with one implementation: `LocalDefaultsProvider` (bundled defaults). Analytics is an interface with a console adapter.

Live providers are not implemented:

- Amplitude or Firebase Remote Config adapters behind the same `RemoteConfigProvider` interface
- Firebase Analytics adapter
- Firebase Crashlytics adapter
- Amplitude analytics adapter

## Platform and quality

- SSL pinning
- Universal Links / App Links
- RTL
- Storybook
- End-to-end tests (Maestro on EAS Workflows)
- Play Integrity / App Attest
- Root and jailbreak detection
- MMKV encryption key in SecureStore
