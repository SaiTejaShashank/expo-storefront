export type DataSource = 'mock' | 'api';

export type Env = {
  apiBaseUrl: string;
  dataSource: DataSource;
};

function readDataSource(value: string | undefined): DataSource {
  if (value === undefined || value === '') {
    return 'mock';
  }

  if (value === 'mock' || value === 'api') {
    return value;
  }

  throw new Error(`EXPO_PUBLIC_DATA_SOURCE must be "mock" or "api". Received "${value}".`);
}

function readApiBaseUrl(value: string | undefined, dataSource: DataSource): string {
  const trimmed = value?.trim() ?? '';

  if (dataSource === 'api' && trimmed.length === 0) {
    throw new Error('EXPO_PUBLIC_API_BASE_URL is required when EXPO_PUBLIC_DATA_SOURCE is "api".');
  }

  return trimmed.replace(/\/$/, '');
}

export function loadEnv(
  source: {
    EXPO_PUBLIC_API_BASE_URL?: string;
    EXPO_PUBLIC_DATA_SOURCE?: string;
  } = {
    // Dot notation is required so Expo can inline these values into the bundle.
    EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
    EXPO_PUBLIC_DATA_SOURCE: process.env.EXPO_PUBLIC_DATA_SOURCE,
  },
): Env {
  const dataSource = readDataSource(source.EXPO_PUBLIC_DATA_SOURCE);

  return {
    dataSource,
    apiBaseUrl: readApiBaseUrl(source.EXPO_PUBLIC_API_BASE_URL, dataSource),
  };
}

export const env: Env = loadEnv();
