import { createConsoleAnalytics } from './analytics';

const globalDev = globalThis as unknown as { __DEV__: boolean };

describe('console analytics adapter', () => {
  const originalDev = globalDev.__DEV__;

  afterEach(() => {
    globalDev.__DEV__ = originalDev;
    jest.restoreAllMocks();
  });

  it('logs typed events in development', () => {
    globalDev.__DEV__ = true;
    const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    const analytics = createConsoleAnalytics();

    analytics.track({ name: 'pdp_view', productId: 'tiger-tee-red' });

    expect(log).toHaveBeenCalledWith('[analytics]', 'pdp_view', {
      name: 'pdp_view',
      productId: 'tiger-tee-red',
    });
  });

  it('stays silent outside development', () => {
    globalDev.__DEV__ = false;
    const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    const analytics = createConsoleAnalytics();

    analytics.track({ name: 'add_to_bag', productId: 'tiger-tee-red', size: 'M' });

    expect(log).not.toHaveBeenCalled();
  });
});
