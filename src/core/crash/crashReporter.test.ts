import { createConsoleCrashReporter } from './crashReporter';
import { createFirebaseCrashReporter } from './firebaseCrashReporter';

const mockRecordError = jest.fn();
const globalDev = globalThis as unknown as { __DEV__: boolean };

jest.mock('@react-native-firebase/crashlytics', () => ({
  getCrashlytics: () => ({ app: 'test' }),
  recordError: (...args: unknown[]) => mockRecordError(...args),
}));

describe('crash reporters', () => {
  const originalDev = globalDev.__DEV__;

  afterEach(() => {
    globalDev.__DEV__ = originalDev;
    jest.restoreAllMocks();
    mockRecordError.mockClear();
  });

  it('logs console crashes in development', () => {
    globalDev.__DEV__ = true;
    const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);

    createConsoleCrashReporter().recordError(new Error('boom'), 'fatal');

    expect(log).toHaveBeenCalledWith('[crash]', 'fatal', 'boom');
  });

  it('forwards errors to Crashlytics', async () => {
    createFirebaseCrashReporter().recordError(new Error('boom'), 'LoadError');

    expect(mockRecordError).toHaveBeenCalledWith({ app: 'test' }, expect.any(Error), 'LoadError');
  });
});
