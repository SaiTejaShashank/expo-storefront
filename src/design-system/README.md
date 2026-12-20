# Design system

Presentational UI for the storefront. Screens import from `@ds` only. Nothing in this folder imports features, the store, or i18n. Labels, prices, and colour values come in as props.

## Layers

| Layer        | Role                                                                       |
| ------------ | -------------------------------------------------------------------------- |
| `tokens/`    | Colour, spacing, type, radius, elevation, size, motion, and z-index values |
| `theme/`     | `ThemeProvider`, `useTheme()`, and `makeStyles()`                          |
| `atoms/`     | `Text`, `Icon`, `Pressable`, `Image`, `Skeleton`, `Divider`                |
| `molecules/` | Search, tabs, size, swatch, price, section title, state views, button      |
| `organisms/` | `ProductCard`, `HorizontalProductList`, `ProductGrid`                      |

## Import path

```ts
import { Button, ProductCard, ThemeProvider } from '@ds';
```

Do not import `@/design-system/...` or relative paths from outside this folder.

## Adding a theme

Themes are keyed by `themeId`. The bundled default lives in `theme/themes.ts`.

1. Add a theme object with the same shape as `defaultTheme`.
2. Register it on the `themes` map.
3. Pass `themeId` to `ThemeProvider`.

`makeStyles((theme) => ({ ... }))` rebuilds styles when the active theme changes.

## Fonts

Roboto Light, Regular, and Medium are embedded with the `expo-font` config plugin. Family names carry the weight (`Roboto-Medium`). Do not set `fontWeight` on those families. Rebuild the development client after font changes.

## Images

Every remote image goes through the `Image` atom:

- `width` is the layout width, not the file's intrinsic width
- the atom calls `imageUrl()` to pick a pre-rendered bucket
- `cachePolicy` is `memory-disk`
- list cells pass `inList` and `recyclingKey`

## Accessibility contract

| Component                                   | Role / label / state                                               |
| ------------------------------------------- | ------------------------------------------------------------------ |
| `Text`                                      | `text`, or `header` for titles and section titles                  |
| `Icon`                                      | `image` when labelled; hidden when decorative                      |
| `Pressable`                                 | caller supplies role and label; 44×44 hit area via `hitSlop`       |
| `Image`                                     | `image` with `alt` as the label                                    |
| `Skeleton`                                  | busy placeholder with a label                                      |
| `SearchBarButton`                           | `search`                                                           |
| `CategoryTabs`                              | `tab` with `selected`                                              |
| `SizeOption`                                | `button`; out of stock uses strikethrough and the label from props |
| `ColorSwatch`                               | `button`; label includes the colour name; selected border          |
| `Button`                                    | `button`; `disabled` and `busy` while loading                      |
| `ErrorState` / `EmptyState` / `InlineError` | announce on mount; retry is a button                               |
| `ProductCard`                               | `button` labelled with title and price                             |

Tests query by role or label.

## Tokens only

Components read colour, spacing, type, and size from the theme. Product swatch fills are the exception: they arrive as props from catalog data.
