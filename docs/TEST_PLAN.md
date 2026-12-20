# Test plan

Tests sit next to the code they cover. Screen routes stay in `app/`; integration tests that boot the router live in `__tests__/`.

## Unit and functional tests

The brief asks to propose unit and functional tests.

| Brief name       | What it means in this repo                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests       | Pure TypeScript: mappers, use cases, cache policy, `apiClient` + retry, reducers/selectors, utils, remote-config parsing, experiment bucketing. |
| Functional tests | Screen integration tests: real store + real ViewModel + mock data source, driven by user actions through React Native Testing Library.          |

There is no E2E suite. Maestro on EAS Workflows is the next layer and lives in the roadmap at the end of this file.

## Pyramid

```
guard
  screen integration   ← functional tests
    component
      ViewModel
        unit
```

| Layer              | Owns                                                                                                          | Tools                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Unit               | Mapping, rules, cache, network, store, config, A/B                                                            | `jest-expo`, `axios-mock-adapter`       |
| ViewModel          | Hook state and actions with a real test store and a fake or mock container                                    | RNTL `renderHook`                       |
| Component          | Design-system and feature UI: states, roles, labels, events                                                   | RNTL                                    |
| Screen integration | Full screen + store + mock source: loading → success, error → retry, empty, pagination, PDP → PDP, add to bag | RNTL + `expo-router/testing-library`    |
| Guard              | Performance and contract rules that must not regress                                                          | Jest source scans and render assertions |

## Mocking rules

- Mock at the data-source or HTTP boundary (`axios-mock-adapter`, mock knobs, or a fake use case on the container).
- Do not mock the module under test.
- Screens are tested through the ViewModel or through `renderApp`, not by stubbing presentation internals.
- `EXPO_PUBLIC_DATA_SOURCE=mock` is the default for Jest. Remote tests inject `axios-mock-adapter` on the API client.
- Jest mocks `loadAccountScreen` because this setup cannot evaluate `import()`.

## Naming

Files sit next to the unit and are named by behaviour:

```
useProductDetailViewModel.staleResponse.test.tsx
Image.guard.test.ts
```

Pattern: `<unit>.<behaviour>.test.ts(x)`.

## How to run

```bash
npm test                  # Jest watch
npm test -- --watchAll=false
npm run verify            # lint + typecheck + test
npm run test:coverage
```

Coverage writes `coverage/` (`text-summary` and `html`). Open `coverage/index.html` locally. CI uploads the same folder as an artifact.

## Scenario table

Each row maps to at least one test file. Functional rows are screen integration tests unless noted.

### PDP

| ID     | Given                                              | When                                                        | Then                                                                                  | Test file                                                                                                             |
| ------ | -------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| PDP-1  | The app opens on `/` with mock fixtures            | The featured product loads                                  | Title, price, and sizes appear after the skeleton                                     | `__tests__/product.pdp.integration.test.tsx`                                                                          |
| PDP-2  | A similar card or search row passed preview params | Detail is still in flight                                   | Preview title and price paint before sizes                                            | `__tests__/product.pdp.integration.test.tsx`                                                                          |
| PDP-3  | The product id is missing                          | Detail returns 404                                          | “Product no longer available”                                                         | `__tests__/product.pdp.integration.test.tsx`                                                                          |
| PDP-4  | Detail fails                                       | The shopper taps Retry                                      | Content loads                                                                         | `__tests__/product.pdp.integration.test.tsx`                                                                          |
| PDP-5  | Sizes are on screen                                | The shopper picks an in-stock size and taps Add to bag      | The local bag updates and the toast appears                                           | `__tests__/product.pdp.integration.test.tsx`                                                                          |
| PDP-6  | A size is out of stock                             | The shopper taps that size                                  | Selection does not change; Add to bag stays disabled until an in-stock size is chosen | `__tests__/product.pdp.integration.test.tsx`, `src/features/product/presentation/components/productSections.test.tsx` |
| PDP-7  | Colour siblings are on screen                      | The shopper picks another colour                            | The sibling PDP is pushed                                                             | `__tests__/product.pdp.integration.test.tsx`                                                                          |
| PDP-8  | Similar page 1 is visible and another page exists  | The rail reaches the end, then a later page fails           | Page 2 items append; a page-N error keeps the list and offers retry                   | `src/features/product/presentation/viewModels/useProductDetailViewModel.test.tsx`                                     |
| PDP-9  | The shopper is on a PDP                            | They open a similar product or colour sibling, then go back | The previous PDP is restored                                                          | `__tests__/product.pdp.integration.test.tsx`                                                                          |
| PDP-10 | A `storefront://product/<id>` link                 | The app rewrites and opens the route                        | The matching PDP loads                                                                | `__tests__/nav.routes.test.tsx`, `src/core/linking/rewriteProductDeepLink.test.ts`                                    |

### Search

| ID    | Given                         | When                                        | Then                                                                                                | Test file                                                                               |
| ----- | ----------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| SEA-1 | Search is open                | The shopper types faster than the debounce  | Results wait for `debounceMs`                                                                       | `__tests__/search.integration.test.tsx`                                                 |
| SEA-2 | A search request is in flight | The screen unmounts or a newer query starts | The aborted request does not set an error; a stale response is dropped                              | `src/features/search/presentation/viewModels/useSearchViewModel.staleResponse.test.tsx` |
| SEA-3 | The query matches nothing     | Results return                              | The empty state is shown                                                                            | `__tests__/search.integration.test.tsx`                                                 |
| SEA-4 | The shopper is on the PDP     | They tap a category tab                     | The tab selects and the current PDP stays (category browsing does not open a second listing screen) | `__tests__/search.nav.test.tsx`                                                         |
| SEA-5 | Page 1 has a next cursor      | The list reaches the end                    | The next page appends                                                                               | `__tests__/search.integration.test.tsx`                                                 |

### Account

| ID    | Given                                    | When                   | Then                                    | Test file                                |
| ----- | ---------------------------------------- | ---------------------- | --------------------------------------- | ---------------------------------------- |
| ACC-1 | Account is opened with mock character 1  | The profile loads      | Name, photo, status, and details appear | `__tests__/account.integration.test.tsx` |
| ACC-2 | The profile request fails                | The shopper taps Retry | The profile loads                       | `__tests__/account.integration.test.tsx` |
| ACC-3 | Remote config disables `account.details` | Account renders        | Details are hidden; other sections stay | `__tests__/account.integration.test.tsx` |

### Remote config

| ID    | Given                                                      | When                    | Then                                                            | Test file                                                                           |
| ----- | ---------------------------------------------------------- | ----------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| CFG-1 | The store is created                                       | Boot reads the provider | Config is present with no await                                 | `src/core/remote-config/slice.test.ts`, `src/core/remote-config/boot.guard.test.ts` |
| CFG-2 | One section in the payload is malformed                    | Config is parsed        | That section is dropped; the rest of the config stays           | `src/core/remote-config/remoteConfig.test.ts`                                       |
| CFG-3 | A swapped provider changes section order or category order | The PDP renders         | Output follows the new provider; the screen module is unchanged | `src/features/product/presentation/screens/ProductDetailScreen.test.tsx`            |

### A/B

| ID   | Given                                               | When                  | Then                                                              | Test file                                     |
| ---- | --------------------------------------------------- | --------------------- | ----------------------------------------------------------------- | --------------------------------------------- |
| AB-1 | The same install id, key, and salt                  | Assignment runs twice | The variant is the same; 10k ids stay near the configured weights | `src/core/experiments/assignVariant.test.ts`  |
| AB-2 | The experiment is disabled or invalid               | `useExperiment` runs  | The fallback variant is returned                                  | `src/core/experiments/useExperiment.test.tsx` |
| AB-3 | The add-to-bag section renders twice in one session | Exposure is recorded  | `experiment_exposure` fires once                                  | `src/core/experiments/useExperiment.test.tsx` |

### Network

| ID    | Given                                          | When                     | Then                                               | Test file                                                              |
| ----- | ---------------------------------------------- | ------------------------ | -------------------------------------------------- | ---------------------------------------------------------------------- |
| NET-1 | A GET fails with network, timeout, 5xx, or 429 | Retry runs               | Backoff with jitter; Retry-After wins when present | `src/core/network/retry.test.ts`                                       |
| NET-2 | The response is 404                            | Retry is considered      | The client does not retry                          | `src/core/network/retry.test.ts`, `src/core/network/apiClient.test.ts` |
| NET-3 | The caller aborts                              | The request is in flight | The error maps to `cancelled` and retry stops      | `src/core/network/retry.test.ts`, `src/core/network/apiClient.test.ts` |

### Guards

| ID    | Rule                                                                            | Test file                                                                                 |
| ----- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| GRD-1 | Similar-rail cells receive referentially stable props across a parent re-render | `src/design-system/organisms/HorizontalProductList.guard.test.tsx`                        |
| GRD-2 | PDP first render is preview or skeleton; no network promise has resolved        | `src/features/product/presentation/screens/ProductDetailScreen.firstPaint.guard.test.tsx` |
| GRD-3 | Every `@ds` `Image` call site passes `width`                                    | `src/design-system/atoms/Image.guard.test.ts`                                             |
| GRD-4 | Remote config boot path has no await                                            | `src/core/remote-config/boot.guard.test.ts`                                               |

### Accessibility

| ID     | Rule                                                                                     | Test file                                                                                                                                     |
| ------ | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| A11Y-1 | Interactive design-system components expose the expected role and label                  | `src/design-system/a11y.roles.labels.test.tsx`                                                                                                |
| A11Y-2 | Home logo is a button, category tabs sit in a tab list, and description reports expanded | `src/features/product/presentation/components/PdpHeader.test.tsx`, `src/features/product/presentation/components/descriptionSimilar.test.tsx` |
| A11Y-3 | Product cards announce title and price once; the image stays hidden inside the button    | `src/design-system/organisms/ProductCard.test.tsx`                                                                                            |
| A11Y-4 | Size and colour choices are radios inside a labelled group                               | `src/design-system/molecules/SizeOption.test.tsx`, `src/features/product/presentation/components/productSections.test.tsx`                    |

## Roadmap

Maestro E2E on EAS Workflows is the next layer: install the preview build, open Shop, search, add to bag, and open Account. It is out of scope for this step (same as the AJIO app: no E2E in the unit/functional suite).
