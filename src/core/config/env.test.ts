import { loadEnv } from './env';

describe('loadEnv', () => {
  it('defaults to the mock data source when the variable is missing', () => {
    expect(loadEnv({})).toEqual({
      dataSource: 'mock',
      apiBaseUrl: '',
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
    });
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
