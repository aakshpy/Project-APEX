export type Timeframe = '1m' | '5m' | '15m' | '1H' | '1D';

export type ChartType = 'candles' | 'line';

export type IndicatorKey = 'RSI' | 'MACD' | 'EMA';

export type SignalAction = 'BUY' | 'SELL' | 'HOLD';

export type DemoMode = 'normal' | 'inference' | 'offline';

export type ViewMode = 'launchpad' | 'terminal';

export type DrawerTab = 'feat' | 'tele' | 'back';

export type DrawingTool = 'crosshair' | 'trendline' | 'measure';

export type MarketFilter = 'All' | 'US' | 'NSE';

export type CurrencySymbol = '$' | '₹';

export interface CandlePoint {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface VolumePoint {
  time: number;
  value: number;
  color: string;
}

export interface LinePoint {
  time: number;
  value: number;
}

export interface ForecastPoint {
  time: number;
  value: number;
  lower: number;
  upper: number;
}

export interface TickerQuote {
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
}

export interface FeatureMetrics {
  rsi14: number;
  rsiTrend: string;
  macd: string;
  macdTrend: string;
  macdSeries: number[];
  ema20: number;
  emaTrend: string;
  volatilityPct: number;
  volatilityTrend: string;
}

export interface ModelTelemetry {
  cnnLatencyMs: number;
  vqcLatencyMs: number;
  vqcBackend: string;
  llmTokensPerSec: number;
  llmQuantization: string;
  vramUsedGb: number;
  vramTotalGb: number;
}

export interface BacktestMetrics {
  directionalAccuracyPct: number;
  rmse: number;
  mae: number;
  sharpeRatio: number;
}

export interface ForecastResponse {
  symbol: string;
  companyName: string;
  exchange: string;
  currency: CurrencySymbol;
  interval: Timeframe;
  candles: CandlePoint[];
  volume: VolumePoint[];
  ema20: LinePoint[];
  forecastSeries: ForecastPoint[];
  signal: SignalAction;
  targetPrice: number;
  targetDeltaPct: number;
  confidencePct: number;
  llmBrief: string;
  features: FeatureMetrics;
  telemetry: ModelTelemetry;
  backtest: BacktestMetrics;
  updatedAt: string;
}

export interface HealthResponse {
  status: 'online' | 'offline';
  gpu: string;
  tunnel: boolean;
  vram_used_gb?: number;
  vram_total_gb?: number;
}

export interface ApiResult<T> {
  data: T;
  source: 'live' | 'mock';
  connected: boolean;
  error?: string;
}

export interface PipelineStage {
  step: string;
  title: string;
  description: string;
  accentColor: string;
  showArrow: boolean;
}
