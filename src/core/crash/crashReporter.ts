export type CrashReporter = {
  recordError: (error: unknown, context?: string) => void;
};

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

export function createConsoleCrashReporter(): CrashReporter {
  return {
    recordError(error, context) {
      if (__DEV__) {
        console.log('[crash]', context ?? 'error', toError(error).message);
      }
    },
  };
}

export const crashReporter: CrashReporter = createConsoleCrashReporter();
