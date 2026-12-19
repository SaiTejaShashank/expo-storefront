# Storefront API contract

This is a synced copy of the deployed static JSON API. The frontend treats it as the source of truth.

Base URL: `EXPO_PUBLIC_API_BASE_URL` (see `.env.example`).

Live example: `https://illustrious-dusk-3ad267.netlify.app/v1/products/featured.json`

## Conventions

- GET only, JSON, UTF-8.
- Success: `{ "data": … }`. Lists also include `page`.
- Error: HTTP status + `{ "error": { "code": "NOT_FOUND", "message": "…" } }`.
- IDs are URL-safe strings.
- Money: `{ amount, currency, compareAt }`. `amount` is major units (`250` = 250 AED).
- Images: one hero image per product, pre-rendered at `[160, 320, 480, 720, 1080]`. File name: `{image.base}_w{width}.webp`. Build the URL with `imageUrl()`, never by hand.
- Pagination: `page.nextCursor` is opaque. Request the same endpoint with that string in place of `start`. `nextCursor: null` means the last page.
- CORS `*`, GET only.

## Endpoints

| Path                                                   | Cache  | Returns                               |
| ------------------------------------------------------ | ------ | ------------------------------------- |
| `/v1/categories.json`                                  | 3600s  | `{ data: Category[] }`                |
| `/v1/products/featured.json`                           | 30s    | `{ data: ProductDetail }` — app entry |
| `/v1/products/{productId}.json`                        | 30s    | `{ data: ProductDetail }`             |
| `/v1/products/{productId}/similar/start.json`          | 300s   | paginated cards, 4 per page           |
| `/v1/products/{productId}/similar/{cursor}.json`       | 300s   | next similar page                     |
| `/v1/categories/{categorySlug}/products/start.json`    | 300s   | paginated category cards              |
| `/v1/categories/{categorySlug}/products/{cursor}.json` | 300s   | next category page                    |
| `/v1/search/index.json`                                | 300s   | whole catalog with `searchText`       |
| `/images/{base}_w{width}.webp`                         | 1 year | product image                         |

There is no query-string API. Cursor, category, and product id are path segments.

## Search

A static bucket cannot evaluate `?q=`. The app downloads `/v1/search/index.json` once, then filters `searchText.includes(query)` and/or `categoryId`, and paginates the filtered array in memory.

## Product detail notes

- `colors` is the full swatch set for a colour family, including the current product. Tapping a swatch fetches that `productId`. Most products have `colors: []`.
- `sizes` can be `[]`. Hide the size section instead of rendering it empty.
- 404 means the product is no longer available.
- `similar` never includes the requested product. Every product has at least two similar pages.

## What this API does not serve

Category tab order, screen section order, and the add-to-bag A/B test are not catalog data. They live in bundled remote-config defaults inside the app.

There is currently no per-category featured-product endpoint. Category tabs can call `/v1/products/featured.json` until the backend adds one.

## Why one product payload

A live storefront would split content, price, stock, and variants because they have different owners and cache lifetimes. This assignment hosts static JSON, so one `products/{id}.json` keeps the brief honest. The repository boundary is where a later split would land.

## Dataset

30 products across 5 categories. `men` has 8 (the five-colour Tiger tee family plus 3 others), `women` 6, `kids` 5, `ftw` 6, `accessories` 5. Prices are in AED. Some sizes are out of stock. Three accessories have `sizes: []`.

Rick and Morty is not part of this API. The account screen will call `https://rickandmortyapi.com/api/character/{id}`.
