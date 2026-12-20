export type DataSource = 'mock' | 'api';
export type RemoteConfigSource = 'defaults' | 'firebase';
export type AnalyticsSink = 'console' | 'firebase';
export type CrashSink = 'console' | 'firebase';

export type Env = {
  apiBaseUrl: string;
  dataSource: DataSource;
  remoteConfigSource: RemoteConfigSource;
  analyticsSink: AnalyticsSink;
  crashSink: CrashSink;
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

function readRemoteConfigSource(value: string | undefined): RemoteConfigSource {
  if (value === undefined || value === '') {
    return 'defaults';
  }

  if (value === 'defaults' || value === 'firebase') {
    return value;
  }

  throw new Error(
    `EXPO_PUBLIC_REMOTE_CONFIG_SOURCE must be "defaults" or "firebase". Received "${value}".`,
  );
}

function readAnalyticsSink(value: string | undefined): AnalyticsSink {
  if (value === undefined || value === '') {
    return 'console';
  }

  if (value === 'console' || value === 'firebase') {
    return value;
  }

  throw new Error(
    `EXPO_PUBLIC_ANALYTICS_SINK must be "console" or "firebase". Received "${value}".`,
  );
}

function readCrashSink(value: string | undefined): CrashSink {
  if (value === undefined || value === '') {
    return 'console';
  }

  if (value === 'console' || value === 'firebase') {
    return value;
  }

  throw new Error(`EXPO_PUBLIC_CRASH_SINK must be "console" or "firebase". Received "${value}".`);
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
    EXPO_PUBLIC_REMOTE_CONFIG_SOURCE?: string;
    EXPO_PUBLIC_ANALYTICS_SINK?: string;
    EXPO_PUBLIC_CRASH_SINK?: string;
  } = {
    // Dot notation is required so Expo can inline these values into the bundle.
    EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
    EXPO_PUBLIC_DATA_SOURCE: process.env.EXPO_PUBLIC_DATA_SOURCE,
    EXPO_PUBLIC_REMOTE_CONFIG_SOURCE: process.env.EXPO_PUBLIC_REMOTE_CONFIG_SOURCE,
    EXPO_PUBLIC_ANALYTICS_SINK: process.env.EXPO_PUBLIC_ANALYTICS_SINK,
    EXPO_PUBLIC_CRASH_SINK: process.env.EXPO_PUBLIC_CRASH_SINK,
  },
): Env {
  const dataSource = readDataSource(source.EXPO_PUBLIC_DATA_SOURCE);

  return {
    dataSource,
    apiBaseUrl: readApiBaseUrl(source.EXPO_PUBLIC_API_BASE_URL, dataSource),
    remoteConfigSource: readRemoteConfigSource(source.EXPO_PUBLIC_REMOTE_CONFIG_SOURCE),
    analyticsSink: readAnalyticsSink(source.EXPO_PUBLIC_ANALYTICS_SINK),
    crashSink: readCrashSink(source.EXPO_PUBLIC_CRASH_SINK),
  };
}

export const env: Env = loadEnv();
