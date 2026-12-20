import type { CrashReporter } from './crashReporter';

type GlobalErrorHandler = (error: Error, isFatal?: boolean) => void;

type ErrorUtilsLike = {
  getGlobalHandler: () => GlobalErrorHandler;
  setGlobalHandler: (handler: GlobalErrorHandler) => void;
};

export function installCrashHandler(reporter: CrashReporter): void {
  const errorUtils = (globalThis as { ErrorUtils?: ErrorUtilsLike }).ErrorUtils;

  if (!errorUtils) {
    return;
  }

  const previous = errorUtils.getGlobalHandler();
  errorUtils.setGlobalHandler((error, isFatal) => {
    reporter.recordError(error, isFatal ? 'fatal' : 'nonfatal');
    previous(error, isFatal);
  });
}
