import axios, { isAxiosError } from 'axios';
import { createHmac } from 'node:crypto';

const API_ORIGIN = 'https://trade.3commas.io';

export interface APIOptions {
  apiKey: string;
  apiSecret: string;
  timeoutMs?: number;
  recvWindowMs?: number;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type QueryScalar = string | number | boolean;
export type QueryValue = QueryScalar | ReadonlyArray<QueryScalar>;
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue | undefined };

export interface RequestOptions {
  query?: Readonly<Record<string, QueryValue | undefined>>;
  body?: JsonValue;
}

export class APIError extends Error {
  constructor(
    public readonly status: number | undefined,
    public readonly body: unknown,
    public readonly code?: string,
  ) {
    super(
      status === undefined
        ? `3Commas request failed (${code ?? 'network error'})`
        : `3Commas returned HTTP ${status}`,
    );
    this.name = 'APIError';
  }
}

export type Request = <T>(
  method: HttpMethod,
  path: string,
  options?: RequestOptions,
) => Promise<T>;

export function pathSegment(value: string): string {
  if (!value || value === '.' || value === '..') {
    throw new TypeError('Expected a non-empty 3Commas identifier');
  }
  return encodeURIComponent(value);
}

export function createRequest({
  apiKey,
  apiSecret,
  timeoutMs = 30_000,
  recvWindowMs = 10_000,
}: APIOptions): Request {
  if (!apiKey?.trim() || !apiSecret?.trim()) {
    throw new TypeError('A 3Commas V2 API key and secret are required');
  }
  if (
    !Number.isSafeInteger(recvWindowMs) ||
    recvWindowMs < 1 ||
    recvWindowMs > 60_000
  ) {
    throw new RangeError('recvWindowMs must be an integer from 1 to 60000');
  }
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1) {
    throw new RangeError('timeoutMs must be a positive integer');
  }

  const http = axios.create({
    baseURL: API_ORIGIN,
    timeout: timeoutMs,
    maxRedirects: 0,
    adapter: 'http',
  });

  return async <T>(
    method: HttpMethod,
    path: string,
    { query = {}, body }: RequestOptions = {},
  ) => {
    if (
      !path.startsWith('/open_api/') ||
      /[?#\\]/.test(path) ||
      /[\u0000-\u0020\u007f]/.test(path)
    ) {
      throw new TypeError(
        'Expected a relative /open_api/ path without a query string',
      );
    }
    const url = new URL(path, API_ORIGIN);
    if (url.pathname !== path) {
      throw new TypeError(
        'Expected an encoded /open_api/ path without dot segments',
      );
    }
    if (method === 'GET' && body !== undefined) {
      throw new TypeError('GET requests cannot include a body');
    }
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        url.searchParams.set(
          key,
          typeof value === 'object' ? value.join(',') : String(value),
        );
      }
    }

    const target = url.pathname + url.search;
    const data = body === undefined ? '' : JSON.stringify(body);
    const timestamp = String(Date.now());
    const window = String(recvWindowMs);
    const signature = createHmac('sha256', apiSecret)
      .update([method, target, timestamp, window, data].join('\n'))
      .digest('base64');

    try {
      const { data: result } = await http.request<T>({
        method,
        url: target,
        data: body === undefined ? undefined : data,
        headers: {
          Accept: 'application/json',
          'Content-Type': body === undefined ? false : 'application/json',
          'X-API-Key': apiKey,
          'X-Timestamp': timestamp,
          'X-Recv-Window': window,
          'X-Signature': signature,
        },
      });
      return result;
    } catch (error) {
      if (isAxiosError(error)) {
        throw new APIError(
          error.response?.status,
          error.response?.data,
          error.code,
        );
      }
      throw error;
    }
  };
}
