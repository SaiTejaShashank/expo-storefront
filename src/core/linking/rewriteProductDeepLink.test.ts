import { rewriteProductDeepLink } from './rewriteProductDeepLink';

describe('rewriteProductDeepLink', () => {
  it('maps storefront://product/<id> onto the product route', () => {
    expect(rewriteProductDeepLink('storefront://product/tiger-tee-red')).toBe(
      '/product/tiger-tee-red',
    );
  });

  it('maps a gallery deep link and keeps an already-correct path', () => {
    expect(rewriteProductDeepLink('storefront://product/tiger-tee-red/gallery')).toBe(
      '/product/tiger-tee-red/gallery',
    );
    expect(rewriteProductDeepLink('/product/tiger-tee-red')).toBe('/product/tiger-tee-red');
  });

  it('prefixes a host-stripped native path', () => {
    expect(rewriteProductDeepLink('product/tiger-tee-red')).toBe('/product/tiger-tee-red');
  });

  it('maps storefront://search onto the search route and keeps query params', () => {
    expect(rewriteProductDeepLink('storefront://search?q=tiger')).toBe('/search?q=tiger');
    expect(rewriteProductDeepLink('storefront://search?category=men')).toBe('/search?category=men');
    expect(rewriteProductDeepLink('search?q=tiger')).toBe('/search?q=tiger');
  });

  it('maps storefront://account onto the account route', () => {
    expect(rewriteProductDeepLink('storefront://account')).toBe('/account');
    expect(rewriteProductDeepLink('account')).toBe('/account');
    expect(rewriteProductDeepLink('/account')).toBe('/account');
  });
});
