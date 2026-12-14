import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  LineStyle,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type MouseEventParams,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import { ForecastBandPrimitive } from '@/components/terminal/forecastBandPrimitive';
import { formatPrice, formatSignedPct } from '@/data/mockData';
import type {
  CandlePoint,
  ChartType,
  DemoMode,
  DrawingTool,
  ForecastResponse,
  IndicatorKey,
} from '@/types/apex';

interface ChartCanvasProps {
  forecast: ForecastResponse;
  chartType: ChartType;
  indicators: Record<IndicatorKey, boolean>;
  forecastVisible: boolean;
  demoMode: DemoMode;
  isLight: boolean;
  drawingTool: DrawingTool;
}

interface HoverLegend {
  open: number;
  high: number;
  low: number;
  close: number;
  changePct: number;
  ema20: number;
}

interface ChartPointAnchor {
  x: number;
  y: number;
  price: number;
  time: number;
}

export function ChartCanvas({
  forecast,
  chartType,
  indicators,
  forecastVisible,
  demoMode,
  isLight,
  drawingTool,
}: ChartCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick', Time> | null>(null);
  const lineSeriesRef = useRef<ISeriesApi<'Line', Time> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram', Time> | null>(null);
  const emaSeriesRef = useRef<ISeriesApi<'Line', Time> | null>(null);
  const forecastSeriesRef = useRef<ISeriesApi<'Line', Time> | null>(null);
  const bandPrimitiveRef = useRef<ForecastBandPrimitive | null>(null);

  const [hoverState, setHoverState] = useState<{
    key: string;
    legend: HoverLegend;
  } | null>(null);
  const [drawState, setDrawState] = useState<{
    key: string;
    points: ChartPointAnchor[];
  } | null>(null);

  const seriesKey = `${forecast.symbol}:${forecast.interval}`;
  const drawKey = `${seriesKey}:${drawingTool}`;
  const hovered = hoverState?.key === seriesKey ? hoverState.legend : null;
  const drawPoints = useMemo(
    () =>
      drawingTool !== 'crosshair' && drawState?.key === drawKey
        ? drawState.points
        : [],
    [drawingTool, drawState, drawKey],
  );

  const candleByTime = useMemo(() => {
    const map = new Map<number, CandlePoint>();
    for (const c of forecast.candles) {
      map.set(c.time, c);
    }
    return map;
  }, [forecast.candles]);

  const emaByTime = useMemo(() => {
    const map = new Map<number, number>();
    for (const pt of forecast.ema20) {
      map.set(pt.time, pt.value);
    }
    return map;
  }, [forecast.ema20]);

  const latestLegend = useMemo<HoverLegend>(() => {
    const last = forecast.candles[forecast.candles.length - 1];
    const prev =
      forecast.candles[forecast.candles.length - 2] ??
      forecast.candles[forecast.candles.length - 1];
    const lastEma =
      forecast.ema20[forecast.ema20.length - 1]?.value ??
      forecast.features.ema20;
    const baseOpen = prev ? prev.close : last.open;
    const changePct =
      baseOpen !== 0 ? ((last.close - baseOpen) / baseOpen) * 100 : 0;

    return {
      open: last.open,
      high: last.high,
      low: last.low,
      close: last.close,
      changePct,
      ema20: lastEma,
    };
  }, [forecast]);

  // Create chart instance once with strict cleanup
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const chart = createChart(container, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: '#0A0B0E' },
        textColor: '#787B86',
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: '#161922' },
        horzLines: { color: '#161922' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: '#2E3446',
          labelBackgroundColor: '#1A1E29',
        },
        horzLine: {
          color: '#2E3446',
          labelBackgroundColor: '#1A1E29',
        },
      },
      rightPriceScale: {
        borderColor: '#222631',
        scaleMargins: {
          top: 0.1,
          bottom: 0.22,
        },
      },
      timeScale: {
        borderColor: '#222631',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 4,
      },
      localization: {
        priceFormatter: (price: number) => formatPrice(price),
      },
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
      lastValueVisible: false,
      priceLineVisible: false,
    });
    chart.priceScale('volume').applyOptions({
      scaleMargins: {
        top: 0.82,
        bottom: 0,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#26A69A',
      downColor: '#EF5350',
      borderUpColor: '#26A69A',
      borderDownColor: '#EF5350',
      wickUpColor: '#26A69A',
      wickDownColor: '#EF5350',
    });

    const lineSeries = chart.addSeries(LineSeries, {
      color: '#2962FF',
      lineWidth: 2,
      visible: false,
    });

    const emaSeries = chart.addSeries(LineSeries, {
      color: '#F59E0B',
      lineWidth: 1,
      lastValueVisible: false,
      priceLineVisible: false,
      crosshairMarkerVisible: false,
    });

    const forecastSeries = chart.addSeries(LineSeries, {
      color: '#8B5CF6',
      lineWidth: 2,
      lineStyle: LineStyle.Dashed,
      lastValueVisible: true,
      priceLineVisible: false,
      crosshairMarkerVisible: true,
    });

    const bandPrimitive = new ForecastBandPrimitive();
    forecastSeries.attachPrimitive(bandPrimitive);

    chartRef.current = chart;
    volumeSeriesRef.current = volumeSeries;
    candleSeriesRef.current = candleSeries;
    lineSeriesRef.current = lineSeries;
    emaSeriesRef.current = emaSeries;
    forecastSeriesRef.current = forecastSeries;
    bandPrimitiveRef.current = bandPrimitive;

    return () => {
      forecastSeries.detachPrimitive(bandPrimitive);
      chart.remove();
      chartRef.current = null;
      volumeSeriesRef.current = null;
      candleSeriesRef.current = null;
      lineSeriesRef.current = null;
      emaSeriesRef.current = null;
      forecastSeriesRef.current = null;
      bandPrimitiveRef.current = null;
    };
  }, []);

  // Theme updates
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    const bg = isLight ? '#FFFFFF' : '#0A0B0E';
    const text = isLight ? '#5B6070' : '#787B86';
    const grid = isLight ? '#E3E6EE' : '#161922';
    const border = isLight ? '#D3D8E2' : '#222631';
    const labelBg = isLight ? '#E6E9F0' : '#1A1E29';

    chart.applyOptions({
      layout: {
        background: { type: ColorType.Solid, color: bg },
        textColor: text,
      },
      grid: {
        vertLines: { color: grid },
        horzLines: { color: grid },
      },
      rightPriceScale: { borderColor: border },
      timeScale: { borderColor: border },
      crosshair: {
        vertLine: { labelBackgroundColor: labelBg },
        horzLine: { labelBackgroundColor: labelBg },
      },
    });
  }, [isLight]);

  // Series data updates when symbol or timeframe changes
  useEffect(() => {
    const chart = chartRef.current;
    const candleSeries = candleSeriesRef.current;
    const lineSeries = lineSeriesRef.current;
    const volumeSeries = volumeSeriesRef.current;
    const emaSeries = emaSeriesRef.current;
    const forecastSeries = forecastSeriesRef.current;

    if (
      !chart ||
      !candleSeries ||
      !lineSeries ||
      !volumeSeries ||
      !emaSeries ||
      !forecastSeries
    ) {
      return;
    }

    candleSeries.setData(
      forecast.candles.map((c) => ({
        time: c.time as UTCTimestamp,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      })),
    );

    lineSeries.setData(
      forecast.candles.map((c) => ({
        time: c.time as UTCTimestamp,
        value: c.close,
      })),
    );

    volumeSeries.setData(
      forecast.volume.map((v) => ({
        time: v.time as UTCTimestamp,
        value: v.value,
        color: v.color,
      })),
    );

    emaSeries.setData(
      forecast.ema20.map((pt) => ({
        time: pt.time as UTCTimestamp,
        value: pt.value,
      })),
    );

    forecastSeries.setData(
      forecast.forecastSeries.map((pt) => ({
        time: pt.time as UTCTimestamp,
        value: pt.value,
      })),
    );

    chart.timeScale().fitContent();
  }, [forecast]);

  // Chart type, indicator visibility, and forecast overlay state updates
  useEffect(() => {
    const candleSeries = candleSeriesRef.current;
    const lineSeries = lineSeriesRef.current;
    const emaSeries = emaSeriesRef.current;
    const forecastSeries = forecastSeriesRef.current;
    const bandPrimitive = bandPrimitiveRef.current;

    if (
      !candleSeries ||
      !lineSeries ||
      !emaSeries ||
      !forecastSeries ||
      !bandPrimitive
    ) {
      return;
    }

    const showCandles = chartType === 'candles';
    candleSeries.applyOptions({
      visible: showCandles,
      lastValueVisible: showCandles,
    });
    lineSeries.applyOptions({
      visible: !showCandles,
      lastValueVisible: !showCandles,
    });
    emaSeries.applyOptions({ visible: indicators.EMA });

    const showForecast = forecastVisible && demoMode !== 'offline';
    const fcOpacity = demoMode === 'inference' ? 0.35 : 1;

    forecastSeries.applyOptions({
      visible: showForecast,
      lastValueVisible: showForecast,
      color:
        demoMode === 'inference' ? 'rgba(139, 92, 246, 0.35)' : '#8B5CF6',
    });

    bandPrimitive.setData(forecast.forecastSeries, showForecast, fcOpacity);
  }, [chartType, indicators.EMA, forecastVisible, demoMode, forecast.forecastSeries]);

  // Crosshair hover legend + optional Trendline/Measure clicks
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    const handleCrosshair = (param: MouseEventParams<Time>) => {
      if (!param.time || typeof param.time !== 'number') {
        setHoverState(null);
        return;
      }

      const candle = candleByTime.get(param.time);
      if (!candle) {
        setHoverState(null);
        return;
      }

      const changePct =
        candle.open !== 0
          ? ((candle.close - candle.open) / candle.open) * 100
          : 0;
      const emaVal = emaByTime.get(param.time) ?? latestLegend.ema20;

      setHoverState({
        key: seriesKey,
        legend: {
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
          changePct,
          ema20: emaVal,
        },
      });
    };

    const handleClick = (param: MouseEventParams<Time>) => {
      if (drawingTool === 'crosshair') return;
      if (!param.point) return;

      const activeSeries =
        chartType === 'candles'
          ? candleSeriesRef.current
          : lineSeriesRef.current;
      if (!activeSeries) return;

      const price = activeSeries.coordinateToPrice(param.point.y);
      if (price === null) return;

      const time =
        typeof param.time === 'number'
          ? param.time
          : forecast.candles[forecast.candles.length - 1].time;

      const nextAnchor: ChartPointAnchor = {
        x: param.point.x,
        y: param.point.y,
        price,
        time,
      };

      setDrawState((prev) => {
        const current = prev?.key === drawKey ? prev.points : [];
        return {
          key: drawKey,
          points: current.length >= 2 ? [nextAnchor] : [...current, nextAnchor],
        };
      });
    };

    chart.subscribeCrosshairMove(handleCrosshair);
    chart.subscribeClick(handleClick);

    return () => {
      chart.unsubscribeCrosshairMove(handleCrosshair);
      chart.unsubscribeClick(handleClick);
    };
  }, [
    candleByTime,
    emaByTime,
    latestLegend.ema20,
    drawingTool,
    chartType,
    forecast.candles,
    seriesKey,
    drawKey,
  ]);

  const activeLegend = hovered ?? latestLegend;
  const isBull = activeLegend.close >= activeLegend.open;
  const changeColor = isBull ? '#26A69A' : '#EF5350';

  const measureSummary = useMemo(() => {
    if (drawPoints.length < 2 || drawingTool === 'crosshair') return null;
    const [a, b] = drawPoints;
    const delta = b.price - a.price;
    const pct = a.price !== 0 ? (delta / a.price) * 100 : 0;
    return {
      a,
      b,
      delta,
      pct,
    };
  }, [drawPoints, drawingTool]);

  return (
    <div className="flex-1 min-w-0 min-h-0 bg-canvas border border-border relative overflow-hidden">
      <div
        ref={containerRef}
        className="w-full h-full"
        aria-label={`${forecast.symbol} interactive price chart`}
      />

      {/* Top-Left Dynamic OHLCV + Indicator Legend */}
      <div className="pointer-events-none absolute left-3 top-2.5 z-10 tabular-nums-mono text-[12px] leading-5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-primary">
            {forecast.symbol} · {forecast.interval} · Twelve Data
          </span>
          <span className="text-border">|</span>
          <span>
            <span className="text-secondary">O</span>{' '}
            {formatPrice(activeLegend.open)}
          </span>
          <span>
            <span className="text-secondary">H</span>{' '}
            {formatPrice(activeLegend.high)}
          </span>
          <span>
            <span className="text-secondary">L</span>{' '}
            {formatPrice(activeLegend.low)}
          </span>
          <span>
            <span className="text-secondary">C</span>{' '}
            {formatPrice(activeLegend.close)}
          </span>
          <span style={{ color: changeColor }}>
            {formatSignedPct(activeLegend.changePct)}
          </span>
        </div>

        <div className="flex items-center gap-2.5 text-[11px] text-secondary">
          {indicators.EMA && (
            <span>
              <span style={{ color: '#F59E0B' }}>EMA 20</span>{' '}
              {formatPrice(activeLegend.ema20)}
            </span>
          )}
          {indicators.RSI && (
            <span>RSI 14 {forecast.features.rsi14.toFixed(1)}</span>
          )}
          {indicators.MACD && <span>MACD {forecast.features.macd}</span>}
        </div>
      </div>

      {/* Interactive Trendline / Measure Overlay */}
      {drawingTool !== 'crosshair' && (
        <div className="pointer-events-none absolute left-3 bottom-8 z-10 flex items-center gap-2 bg-panel/90 border border-border px-2.5 py-1 rounded-[3px] text-[11px] text-secondary">
          <span className="text-violet font-semibold uppercase">
            {drawingTool}
          </span>
          <span>
            {drawPoints.length === 0
              ? 'Click start point on chart'
              : drawPoints.length === 1
                ? 'Click end point'
                : 'Click again to start new'}
          </span>
        </div>
      )}

      {measureSummary && (
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full z-10"
          aria-hidden="true"
        >
          {drawingTool === 'measure' && (
            <rect
              x={Math.min(measureSummary.a.x, measureSummary.b.x)}
              y={Math.min(measureSummary.a.y, measureSummary.b.y)}
              width={Math.abs(measureSummary.b.x - measureSummary.a.x)}
              height={Math.abs(measureSummary.b.y - measureSummary.a.y)}
              fill={
                measureSummary.delta >= 0
                  ? 'rgba(38, 166, 154, 0.14)'
                  : 'rgba(239, 83, 80, 0.14)'
              }
              stroke={measureSummary.delta >= 0 ? '#26A69A' : '#EF5350'}
              strokeWidth={1}
            />
          )}
          <line
            x1={measureSummary.a.x}
            y1={measureSummary.a.y}
            x2={measureSummary.b.x}
            y2={measureSummary.b.y}
            stroke={drawingTool === 'trendline' ? '#2962FF' : '#8B5CF6'}
            strokeWidth={1.6}
            strokeDasharray={drawingTool === 'measure' ? '4 3' : undefined}
          />
          <circle
            cx={measureSummary.a.x}
            cy={measureSummary.a.y}
            r={3.5}
            fill="#8B5CF6"
          />
          <circle
            cx={measureSummary.b.x}
            cy={measureSummary.b.y}
            r={3.5}
            fill="#8B5CF6"
          />
        </svg>
      )}

      {measureSummary && drawingTool === 'measure' && (
        <div
          className="pointer-events-none absolute z-20 tabular-nums-mono text-[11px] px-2 py-1 rounded-[3px] border border-border bg-panel text-primary"
          style={{
            left: Math.min(measureSummary.a.x, measureSummary.b.x) + 8,
            top: Math.max(8, Math.min(measureSummary.a.y, measureSummary.b.y) - 28),
          }}
        >
          {measureSummary.delta >= 0 ? '+' : ''}
          {forecast.currency}
          {formatPrice(measureSummary.delta)} ({formatSignedPct(measureSummary.pct)})
        </div>
      )}
    </div>
  );
}
