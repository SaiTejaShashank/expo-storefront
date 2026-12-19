const PRODUCT_HOST = 'product';
const SEARCH_HOST = 'search';
const ACCOUNT_HOST = 'account';

export function rewriteProductDeepLink(path: string): string {
  if (!path) {
    return '/';
  }

  if (path.startsWith('/')) {
    return path;
  }

  if (path === PRODUCT_HOST || path.startsWith(`${PRODUCT_HOST}/`)) {
    return `/${path}`;
  }

  if (path === SEARCH_HOST || path.startsWith(`${SEARCH_HOST}?`)) {
    return `/${path}`;
  }

  if (path === ACCOUNT_HOST || path.startsWith(`${ACCOUNT_HOST}?`)) {
    return `/${path}`;
  }

  try {
    const url = new URL(path);

    if (url.hostname === PRODUCT_HOST) {
      return `/${PRODUCT_HOST}${url.pathname}${url.search}`;
    }

    if (url.hostname === SEARCH_HOST) {
      return `/${SEARCH_HOST}${url.search}`;
    }

    if (url.hostname === ACCOUNT_HOST) {
      return `/${ACCOUNT_HOST}${url.search}`;
    }

    if (url.pathname && url.pathname !== '/') {
      return `${url.pathname}${url.search}`;
    }

    return path;
  } catch {
    return path;
  }
}
