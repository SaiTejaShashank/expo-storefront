import type { CrashReporter } from './crashReporter';

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

export function createFirebaseCrashReporter(): CrashReporter {
  return {
    recordError(error, context) {
      try {
        // Jest does not intercept `import()` for these native modules.
        const { getCrashlytics, recordError } =
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          require('@react-native-firebase/crashlytics') as typeof import('@react-native-firebase/crashlytics');
        recordError(getCrashlytics(), toError(error), context);
      } catch {
        // Native Firebase is unavailable until the development build includes it.
      }
    },
  };
}
