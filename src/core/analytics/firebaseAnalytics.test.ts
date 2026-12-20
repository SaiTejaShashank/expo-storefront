import { createFirebaseAnalytics } from './firebaseAnalytics';

const mockLogEvent = jest.fn();

jest.mock('@react-native-firebase/analytics', () => ({
  getAnalytics: () => ({ app: 'test' }),
  logEvent: (...args: unknown[]) => mockLogEvent(...args),
}));

describe('firebase analytics adapter', () => {
  beforeEach(() => {
    mockLogEvent.mockClear();
  });

  it('forwards typed events to Firebase Analytics', async () => {
    const analytics = createFirebaseAnalytics();

    analytics.track({ name: 'pdp_view', productId: 'tiger-tee-red' });

    expect(mockLogEvent).toHaveBeenCalledWith({ app: 'test' }, 'pdp_view', {
      productId: 'tiger-tee-red',
    });
  });
});
