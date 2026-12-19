import MockAdapter from 'axios-mock-adapter';

import { AppError } from '@/core/errors/appError';

import { createApiClient } from './apiClient';

describe('createApiClient', () => {
  const client = createApiClient({
    baseURL: 'https://api.example.test',
    timeoutMs: 50,
  });
  const mock = new MockAdapter(client.instance);

  afterEach(() => {
    mock.reset();
  });

  afterAll(() => {
    mock.restore();
  });

  it('returns JSON payloads', async () => {
    mock.onGet('/v1/products/featured.json').reply(200, { data: { id: 'tiger-tee-red' } });

    await expect(client.get('/v1/products/featured.json')).resolves.toEqual({
      data: { id: 'tiger-tee-red' },
    });
  });

  it('maps 404 to notFound', async () => {
    mock.onGet('/missing.json').reply(404, {
      error: { code: 'NOT_FOUND', message: 'Product not found' },
    });

    await expect(client.get('/missing.json')).rejects.toMatchObject({
      code: 'notFound',
      message: 'Product not found',
    });
  });

  it('maps 500 to server', async () => {
    mock.onGet('/broken.json').reply(500, {
      error: { code: 'SERVER', message: 'Boom' },
    });

    await expect(client.get('/broken.json')).rejects.toMatchObject({
      code: 'server',
    });
  });

  it('retries a 500 and then returns the successful payload', async () => {
    mock
      .onGet('/flaky.json')
      .replyOnce(500, { error: { code: 'SERVER', message: 'Boom' } })
      .onGet('/flaky.json')
      .reply(200, { data: { id: 'ok' } });

    await expect(client.get('/flaky.json')).resolves.toEqual({ data: { id: 'ok' } });
  });

  it('maps timeouts', async () => {
    mock.onGet('/slow.json').timeout();

    await expect(client.get('/slow.json')).rejects.toMatchObject({
      code: 'timeout',
    });
  });

  it('maps network failures', async () => {
    mock.onGet('/offline.json').networkError();

    await expect(client.get('/offline.json')).rejects.toMatchObject({
      code: 'network',
    });
  });

  it('maps unreadable payloads to parse', async () => {
    mock.onGet('/bad.json').reply(200, 'not-json');

    await expect(client.get('/bad.json')).rejects.toBeInstanceOf(AppError);
    await expect(client.get('/bad.json')).rejects.toMatchObject({
      code: 'parse',
    });
  });

  it('maps aborted requests to cancelled', async () => {
    mock.onGet('/cancel.json').reply(() => new Promise(() => undefined));
    const controller = new AbortController();
    const pending = client.get('/cancel.json', { signal: controller.signal });

    controller.abort();

    await expect(pending).rejects.toMatchObject({
      code: 'cancelled',
    });
  });
});
