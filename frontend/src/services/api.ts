import { buildMockForecast, HEALTH_MOCK_ONLINE } from '@/data/mockData';
import type {
  ApiResult,
  CandlePoint,
  ForecastPoint,
  ForecastResponse,
  HealthResponse,
  LinePoint,
  Timeframe,
  VolumePoint,
} from '@/types/apex';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '')
  .trim()
  .replace(/\/+$/, '');

const REQUEST_TIMEOUT_MS = 3500;

function toUnixSeconds(raw: number): number {
  return raw > 1e12 ? Math.floor(raw / 1000) : Math.floor(raw);
}

function normalizeAscendingUnique<T extends { time: number }>(items: T[]): T[] {
  const deduped = new Map<number, T>();
  for (const item of items) {
    const time = toUnixSeconds(item.time);
    deduped.set(time, { ...item, time });
  }
  return Array.from(deduped.values()).sort((a, b) => a.time - b.time);
}

function normalizeForecastPayload(payload: ForecastResponse): ForecastResponse {
  const candles: CandlePoint[] = normalizeAscendingUnique(payload.candles);
  const volume: VolumePoint[] = normalizeAscendingUnique(payload.volume);
  const ema20: LinePoint[] = normalizeAscendingUnique(payload.ema20);
  const forecastSeries: ForecastPoint[] = normalizeAscendingUnique(
    payload.forecastSeries,
  );

  return {
    ...payload,
    candles,
    volume,
    ema20,
    forecastSeries,
  };
}

export function isBackendConfigured(): boolean {
  return API_BASE_URL.length > 0;
}

export async function checkHealth(
  signal?: AbortSignal,
): Promise<ApiResult<HealthResponse>> {
  if (!API_BASE_URL) {
    return {
      data: HEALTH_MOCK_ONLINE,
      source: 'mock',
      connected: true,
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );

  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Health check failed with status ${res.status}`);
    }

    const payload = (await res.json()) as HealthResponse;
    return {
      data: payload,
      source: 'live',
      connected: payload.status === 'online',
    };
  } catch (err) {
    return {
      data: {
        status: 'offline',
        gpu: 'RTX 3060',
        tunnel: false,
      },
      source: 'mock',
      connected: false,
      error: err instanceof Error ? err.message : 'Health endpoint unreachable',
    };
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function fetchForecast(
  symbol: string,
  interval: Timeframe,
  signal?: AbortSignal,
): Promise<ApiResult<ForecastResponse>> {
  if (!API_BASE_URL) {
    return {
      data: buildMockForecast(symbol, interval),
      source: 'mock',
      connected: true,
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );

  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetch(`${API_BASE_URL}/api/forecast`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ symbol, interval }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Forecast request failed with status ${res.status}`);
    }

    const rawPayload = (await res.json()) as ForecastResponse;
    return {
      data: normalizeForecastPayload(rawPayload),
      source: 'live',
      connected: true,
    };
  } catch (err) {
    return {
      data: buildMockForecast(symbol, interval),
      source: 'mock',
      connected: false,
      error: err instanceof Error ? err.message : 'Forecast API unreachable',
    };
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}
