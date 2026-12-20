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

The app ships `RemoteConfigProvider`, analytics, and crash adapters. Defaults are bundled. Console adapters are the boot path. Firebase adapters turn on with env switches after native config files are added. See [FIREBASE.md](FIREBASE.md).

Still out of scope:

- Amplitude remote config and analytics adapters

## Platform and quality

- SSL pinning
- Universal Links / App Links
- RTL
- Storybook
- End-to-end tests (Maestro on EAS Workflows)
- Play Integrity / App Attest
- Root and jailbreak detection
- MMKV encryption key in SecureStore
