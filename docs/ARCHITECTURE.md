# Architecture

The app is a small storefront with three screens: product detail, search, and account. Category tabs do not open a separate listing screen. For now they keep the same featured product endpoint; a later backend change can return a different featured product per category.

## Layers

```
app/                         Expo Router routes only
src/
  core/                      env, storage, i18n, images, utils
  design-system/             tokens and presentational UI (later)
  features/
    product|search|account|catalog
      data/                  DTOs, fixtures, later mappers and repositories
      domain/                models and use cases
      presentation/          screens and ViewModels
```

## Rules

- Presentation reads and writes through a ViewModel. It does not import the data layer.
- Domain stays free of React, Redux, axios, and MMKV.
- Data is the only layer that knows DTOs.
- The design system does not import features, store, or i18n. Labels come in as props.

These import rules are enforced in `eslint.config.js`.

## Data

Step 0 is contract-first. Fixtures in `src/features/*/data/mock/fixtures` match the deployed JSON API. `EXPO_PUBLIC_DATA_SOURCE=mock` will keep later screens on those fixtures until remote data lands.

Images are requested through `imageUrl()`, which picks the smallest pre-rendered width that covers `layoutWidth × pixelRatio`.

## Why these seams exist

i18n, typed env, MMKV, and the API contract are in place before any screen so later steps can add UI without rewriting the foundation.
