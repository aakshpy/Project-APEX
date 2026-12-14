import type {
  BacktestMetrics,
  CandlePoint,
  CurrencySymbol,
  FeatureMetrics,
  ForecastPoint,
  ForecastResponse,
  HealthResponse,
  LinePoint,
  ModelTelemetry,
  PipelineStage,
  SignalAction,
  TickerQuote,
  Timeframe,
  VolumePoint,
} from '@/types/apex';

interface RawTickerSeed {
  symbol: string;
  companyName: string;
  exchange: 'NASDAQ' | 'NSE';
  marketGroup: 'US' | 'NSE';
  currency: CurrencySymbol;
  last: number;
  changePct: number;
  open: number;
  high: number;
  low: number;
  signal: SignalAction;
  targetDeltaPct: number;
  confidencePct: number;
  rsi14: number;
  rsiTrend: string;
  macd: string;
  macdTrend: string;
  ema20: number;
  emaTrend: string;
  volatilityPct: number;
  volatilityTrend: string;
  llmBrief: string;
}

const RAW_TICKERS: RawTickerSeed[] = [
  {
    symbol: 'NVDA',
    companyName: 'NVIDIA Corp',
    exchange: 'NASDAQ',
    marketGroup: 'US',
    currency: '$',
    last: 139.85,
    changePct: 1.42,
    open: 138.4,
    high: 140.15,
    low: 137.9,
    signal: 'BUY',
    targetDeltaPct: 1.75,
    confidencePct: 78,
    rsi14: 62.4,
    rsiTrend: 'Neutral-Bullish',
    macd: '+1.18',
    macdTrend: 'Bullish Cross',
    ema20: 138.1,
    emaTrend: 'Above',
    volatilityPct: 1.84,
    volatilityTrend: 'Moderate',
    llmBrief:
      'MACD printed a bullish crossover above its signal line while RSI holds steady near 62, confirming durable buying momentum. The ensemble projects a move toward $142.30 within the hour, with price tracking above the 20-period EMA.',
  },
  {
    symbol: 'AAPL',
    companyName: 'Apple Inc',
    exchange: 'NASDAQ',
    marketGroup: 'US',
    currency: '$',
    last: 227.46,
    changePct: 0.62,
    open: 226.1,
    high: 228.02,
    low: 225.88,
    signal: 'BUY',
    targetDeltaPct: 0.84,
    confidencePct: 66,
    rsi14: 58.1,
    rsiTrend: 'Neutral',
    macd: '+0.42',
    macdTrend: 'Bullish Cross',
    ema20: 225.9,
    emaTrend: 'Above',
    volatilityPct: 1.12,
    volatilityTrend: 'Low',
    llmBrief:
      'Price is consolidating above the 20-period EMA as the MACD histogram turns positive. RSI near 58 leaves room for a modest extension toward the forecast target.',
  },
  {
    symbol: 'MSFT',
    companyName: 'Microsoft Corp',
    exchange: 'NASDAQ',
    marketGroup: 'US',
    currency: '$',
    last: 431.2,
    changePct: -0.35,
    open: 432.1,
    high: 432.8,
    low: 430.4,
    signal: 'HOLD',
    targetDeltaPct: 0.12,
    confidencePct: 54,
    rsi14: 49.7,
    rsiTrend: 'Neutral',
    macd: '-0.08',
    macdTrend: 'Flat',
    ema20: 431.9,
    emaTrend: 'Below',
    volatilityPct: 1.05,
    volatilityTrend: 'Low',
    llmBrief:
      'MACD is flat around its signal line and RSI sits mid-range, so momentum is undecided. The ensemble sees price rotating near the EMA with no directional edge.',
  },
  {
    symbol: 'TSLA',
    companyName: 'Tesla Inc',
    exchange: 'NASDAQ',
    marketGroup: 'US',
    currency: '$',
    last: 342.18,
    changePct: -2.14,
    open: 349.6,
    high: 350.1,
    low: 341.2,
    signal: 'SELL',
    targetDeltaPct: -1.31,
    confidencePct: 71,
    rsi14: 38.9,
    rsiTrend: 'Weak',
    macd: '-2.36',
    macdTrend: 'Bearish Cross',
    ema20: 349.6,
    emaTrend: 'Below',
    volatilityPct: 3.41,
    volatilityTrend: 'High',
    llmBrief:
      'MACD crossed bearish and price trades below the 20-period EMA amid elevated volatility. RSI near 39 points to weakening momentum and a likely drift toward the lower target.',
  },
  {
    symbol: 'RELIANCE.NS',
    companyName: 'Reliance Industries',
    exchange: 'NSE',
    marketGroup: 'NSE',
    currency: '₹',
    last: 1306.4,
    changePct: -1.4,
    open: 1318.2,
    high: 1320.0,
    low: 1303.1,
    signal: 'HOLD',
    targetDeltaPct: 0.18,
    confidencePct: 57,
    rsi14: 44.6,
    rsiTrend: 'Neutral',
    macd: '-1.90',
    macdTrend: 'Flat',
    ema20: 1311.8,
    emaTrend: 'Below',
    volatilityPct: 1.38,
    volatilityTrend: 'Moderate',
    llmBrief:
      'Price is hugging the 20-period EMA while RSI stays neutral, offering no clear momentum edge. Volatility is moderate, so the model holds a tentative stance.',
  },
  {
    symbol: 'TCS.NS',
    companyName: 'Tata Consultancy',
    exchange: 'NSE',
    marketGroup: 'NSE',
    currency: '₹',
    last: 4128.5,
    changePct: 0.48,
    open: 4110.0,
    high: 4135.2,
    low: 4104.6,
    signal: 'BUY',
    targetDeltaPct: 0.66,
    confidencePct: 63,
    rsi14: 56.2,
    rsiTrend: 'Neutral-Bullish',
    macd: '+3.40',
    macdTrend: 'Bullish Cross',
    ema20: 4112.3,
    emaTrend: 'Above',
    volatilityPct: 1.21,
    volatilityTrend: 'Low',
    llmBrief:
      'MACD has crossed up and price holds above the 20-period EMA. Steady RSI momentum supports a measured advance over the next hour.',
  },
  {
    symbol: 'AMZN',
    companyName: 'Amazon.com Inc',
    exchange: 'NASDAQ',
    marketGroup: 'US',
    currency: '$',
    last: 224.9,
    changePct: 0.91,
    open: 223.4,
    high: 225.3,
    low: 223.1,
    signal: 'BUY',
    targetDeltaPct: 1.02,
    confidencePct: 69,
    rsi14: 60.3,
    rsiTrend: 'Neutral-Bullish',
    macd: '+0.77',
    macdTrend: 'Bullish Cross',
    ema20: 222.8,
    emaTrend: 'Above',
    volatilityPct: 1.67,
    volatilityTrend: 'Moderate',
    llmBrief:
      'Bullish MACD momentum is building as price clears the 20-period EMA. RSI at 60 shows healthy strength without overbought conditions.',
  },
];

export const TICKER_QUOTES: TickerQuote[] = RAW_TICKERS.map((t) => ({
  symbol: t.symbol,
  companyName: t.companyName,
  exchange: t.exchange,
  marketGroup: t.marketGroup,
  currency: t.currency,
  last: t.last,
  changePct: t.changePct,
  open: t.open,
  high: t.high,
  low: t.low,
  signal: t.signal,
  targetDeltaPct: t.targetDeltaPct,
  confidencePct: t.confidencePct,
}));

export const QUICK_LAUNCH_SYMBOLS = [
  'NVDA',
  'AAPL',
  'MSFT',
  'TSLA',
  'RELIANCE.NS',
] as const;

export const TOP_SIGNAL_SYMBOLS = ['NVDA', 'TSLA', 'MSFT'] as const;

export const WATCHLIST_QUOTES: TickerQuote[] = TICKER_QUOTES.slice(0, 5);

export const TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '1H', '1D'];

export const TELEMETRY_MOCK: ModelTelemetry = {
  cnnLatencyMs: 4.2,
  vqcLatencyMs: 38,
  vqcBackend: 'lightning.gpu',
  llmTokensPerSec: 46,
  llmQuantization: '4-bit GGUF',
  vramUsedGb: 4.8,
  vramTotalGb: 6.0,
};

export const BACKTEST_MOCK: BacktestMetrics = {
  directionalAccuracyPct: 64.8,
  rmse: 1.42,
  mae: 0.98,
  sharpeRatio: 1.65,
};

export const HEALTH_MOCK_ONLINE: HealthResponse = {
  status: 'online',
  gpu: 'RTX 3060',
  tunnel: true,
  vram_used_gb: 4.8,
  vram_total_gb: 6.0,
};

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    step: '01 · DATA',
    title: 'Twelve Data',
    description: 'Real-time 15m OHLCV feed',
    accentColor: '#2962FF',
    showArrow: true,
  },
  {
    step: '02 · FEATURES',
    title: '1D-CNN',
    description: 'Extracts temporal patterns from price, RSI, MACD, EMA',
    accentColor: '#2962FF',
    showArrow: true,
  },
  {
    step: '03 · QUANTUM',
    title: '6-Qubit VQC',
    description: 'Simulated variational circuit on lightning.gpu',
    accentColor: '#8B5CF6',
    showArrow: true,
  },
  {
    step: '04 · LANGUAGE',
    title: 'Llama 3.2 3B',
    description: '4-bit GGUF local model writes the brief',
    accentColor: '#8B5CF6',
    showArrow: false,
  },
];

const INTERVAL_SECONDS: Record<Timeframe, number> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '1H': 3600,
  '1D': 86400,
};

const INTERVAL_VOLATILITY_SCALE: Record<Timeframe, number> = {
  '1m': 0.45,
  '5m': 0.72,
  '15m': 1.0,
  '1H': 1.45,
  '1D': 2.3,
};

function createSeededRng(seedInput: string): () => number {
  let s = 0;
  for (const ch of seedInput) {
    s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundPrice(n: number): number {
  return Math.round(n * 100) / 100;
}

export function formatPrice(n: number, decimals = 2): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatSignedPct(n: number): string {
  return `${n >= 0 ? '+' : ''}${formatPrice(n)}%`;
}

/**
 * Generates a deterministic 52-candle OHLCV + EMA-20 + 1H Forecast response
 * matching the Main.dc.html prototype while ensuring strictly ascending unique
 * Unix seconds timestamps for lightweight-charts v5.
 */
export function buildMockForecast(
  symbol: string,
  interval: Timeframe = '15m',
): ForecastResponse {
  const seed =
    RAW_TICKERS.find((item) => item.symbol === symbol) ?? RAW_TICKERS[0];

  const rngSeed =
    interval === '15m' ? seed.symbol : `${seed.symbol}:${interval}`;
  const r = createSeededRng(rngSeed);

  const count = 52;
  const stepSec = INTERVAL_SECONDS[interval];
  const volScale = INTERVAL_VOLATILITY_SCALE[interval];

  // Anchor at a fixed intraday boundary aligned to the interval so timestamps
  // are strictly ascending, unique Unix seconds.
  const anchorCloseTime = 1765722600; // 2025-12-14T14:30:00Z
  const endBarTime = Math.floor(anchorCloseTime / stepSec) * stepSec;
  const startBarTime = endBarTime - (count - 1) * stepSec;

  const closes = new Array<number>(count);
  closes[count - 1] = seed.last;
  closes[count - 2] = seed.open;

  const trend = (seed.changePct >= 0 ? 1 : -1) * 0.0006 * volScale;
  for (let i = count - 2; i > 0; i -= 1) {
    closes[i - 1] =
      closes[i] * (1 - trend + (r() - 0.5) * 0.0055 * volScale);
  }

  const candles: CandlePoint[] = [];
  const volume: VolumePoint[] = [];

  for (let i = 0; i < count; i += 1) {
    const time = startBarTime + i * stepSec;
    const open =
      i === 0 ? closes[0] * (1 + (r() - 0.5) * 0.003) : closes[i - 1];
    const close = closes[i];
    let high = Math.max(open, close) * (1 + r() * 0.0016 * volScale);
    let low = Math.min(open, close) * (1 - r() * 0.0016 * volScale);

    if (i === count - 1) {
      high = seed.high;
      low = seed.low;
    }

    const volValue = Math.round(
      (0.25 + r() * 0.6 + (Math.abs(close - open) / open) * 60) * 1_000_000,
    );
    const bullish = close >= open;

    candles.push({
      time,
      open: roundPrice(open),
      high: roundPrice(high),
      low: roundPrice(low),
      close: roundPrice(close),
      volume: volValue,
    });

    volume.push({
      time,
      value: volValue,
      color: bullish ? 'rgba(38, 166, 154, 0.34)' : 'rgba(239, 83, 80, 0.34)',
    });
  }

  let emaAcc = closes[0];
  const ema20: LinePoint[] = candles.map((candle, idx) => {
    emaAcc = emaAcc + ((closes[idx] - emaAcc) * 2) / 21;
    return {
      time: candle.time,
      value: roundPrice(emaAcc),
    };
  });

  const targetPrice = roundPrice(seed.last * (1 + seed.targetDeltaPct / 100));
  const forecastStepSec = 900; // 4 x 15m steps = 1H horizon
  const lastCandle = candles[candles.length - 1];

  const forecastSeries: ForecastPoint[] = [];
  for (let k = 0; k <= 4; k += 1) {
    const base =
      k === 0
        ? lastCandle.close
        : seed.last +
          ((targetPrice - seed.last) * k) / 4 +
          (k > 0 && k < 4 ? Math.sin(k * 1.7) * seed.last * 0.0005 : 0);
    const halfWidth = seed.last * 0.0016 * k;

    forecastSeries.push({
      time: lastCandle.time + k * forecastStepSec,
      value: roundPrice(base),
      lower: roundPrice(base - halfWidth),
      upper: roundPrice(base + halfWidth),
    });
  }

  const macdNumeric = parseFloat(seed.macd);
  const macdSeries = Array.from({ length: 24 }, (_, idx) =>
    idx === 23
      ? macdNumeric
      : macdNumeric * ((idx / 23) * 1.5 - 0.3) +
        (r() - 0.5) * Math.abs(macdNumeric) * 0.6,
  );

  const features: FeatureMetrics = {
    rsi14: seed.rsi14,
    rsiTrend: seed.rsiTrend,
    macd: seed.macd,
    macdTrend: seed.macdTrend,
    macdSeries,
    ema20: seed.ema20,
    emaTrend: seed.emaTrend,
    volatilityPct: seed.volatilityPct,
    volatilityTrend: seed.volatilityTrend,
  };

  return {
    symbol: seed.symbol,
    companyName: seed.companyName,
    exchange: seed.exchange,
    currency: seed.currency,
    interval,
    candles,
    volume,
    ema20,
    forecastSeries,
    signal: seed.signal,
    targetPrice,
    targetDeltaPct: seed.targetDeltaPct,
    confidencePct: seed.confidencePct,
    llmBrief: seed.llmBrief,
    features,
    telemetry: TELEMETRY_MOCK,
    backtest: BACKTEST_MOCK,
    updatedAt: 'Just now',
  };
}
