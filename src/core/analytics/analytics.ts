import type { AnalyticsEvent } from './events';

export type Analytics = {
  track: (event: AnalyticsEvent) => void;
};

export function createConsoleAnalytics(): Analytics {
  return {
    track(event) {
      if (__DEV__) {
        console.log('[analytics]', event.name, event);
      }
    },
  };
}

export const analytics: Analytics = createConsoleAnalytics();
