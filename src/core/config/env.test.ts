import { loadEnv } from './env';

describe('loadEnv', () => {
  it('defaults to the mock data source when the variable is missing', () => {
    expect(loadEnv({})).toEqual({
      dataSource: 'mock',
      apiBaseUrl: '',
      remoteConfigSource: 'defaults',
      analyticsSink: 'console',
      crashSink: 'console',
    });
  });

  it('strips a trailing slash from the API base URL', () => {
    expect(
      loadEnv({
        EXPO_PUBLIC_DATA_SOURCE: 'api',
        EXPO_PUBLIC_API_BASE_URL: 'https://example.com/',
      }),
    ).toEqual({
      dataSource: 'api',
      apiBaseUrl: 'https://example.com',
      remoteConfigSource: 'defaults',
      analyticsSink: 'console',
      crashSink: 'console',
    });
  });

  it('accepts firebase remote config, analytics, and crash sinks', () => {
    expect(
      loadEnv({
        EXPO_PUBLIC_REMOTE_CONFIG_SOURCE: 'firebase',
        EXPO_PUBLIC_ANALYTICS_SINK: 'firebase',
        EXPO_PUBLIC_CRASH_SINK: 'firebase',
      }),
    ).toMatchObject({
      remoteConfigSource: 'firebase',
      analyticsSink: 'firebase',
      crashSink: 'firebase',
    });
  });

  it('rejects an unknown remote config source', () => {
    expect(() => loadEnv({ EXPO_PUBLIC_REMOTE_CONFIG_SOURCE: 'amplitude' })).toThrow(
      'EXPO_PUBLIC_REMOTE_CONFIG_SOURCE must be "defaults" or "firebase"',
    );
  });

  it('rejects an unknown data source', () => {
    expect(() => loadEnv({ EXPO_PUBLIC_DATA_SOURCE: 'remote' })).toThrow(
      'EXPO_PUBLIC_DATA_SOURCE must be "mock" or "api"',
    );
  });

  it('requires an API base URL when the data source is api', () => {
    expect(() => loadEnv({ EXPO_PUBLIC_DATA_SOURCE: 'api' })).toThrow(
      'EXPO_PUBLIC_API_BASE_URL is required',
    );
  });
});
