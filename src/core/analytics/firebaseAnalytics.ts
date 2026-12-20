import type { AnalyticsEvent } from './events';
import type { Analytics } from './analytics';

export function createFirebaseAnalytics(): Analytics {
  return {
    track(event: AnalyticsEvent) {
      try {
        // Jest does not intercept `import()` for these native modules.
        const { getAnalytics, logEvent } =
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          require('@react-native-firebase/analytics') as typeof import('@react-native-firebase/analytics');
        const { name, ...params } = event;
        logEvent(getAnalytics(), name, params);
      } catch {
        // Native Firebase is unavailable until the development build includes it.
      }
    },
  };
}
