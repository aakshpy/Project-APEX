import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatPrice } from '@/data/mockData';
import type { DrawerTab, ForecastResponse } from '@/types/apex';

interface BottomDrawerProps {
  forecast: ForecastResponse;
  collapsed: boolean;
  activeTab: DrawerTab;
  onToggleCollapse: () => void;
  onSelectTab: (tab: DrawerTab) => void;
}

interface DrawerCardItem {
  label: string;
  value: string;
  subtext: string;
  color: string;
  sparkPoints?: string;
  barPct?: number;
  barColor?: string;
  ticks?: [number, number];
}

const TABS: { id: DrawerTab; label: string }[] = [
  { id: 'feat', label: 'Feature Inspector' },
  { id: 'tele', label: 'Model Telemetry' },
  { id: 'back', label: 'Backtest Metrics' },
];

function getTrendColor(trend: string): string {
  if (/Bull|Above/.test(trend)) return '#26A69A';
  if (/Bear|Below|Weak/.test(trend)) return '#EF5350';
  return 'var(--color-secondary)';
}

function buildSparklinePoints(values: number[]): string {
  if (values.length < 2) return '0,12 100,12';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  return values
    .map(
      (v, i) =>
        `${((i / (values.length - 1)) * 100).toFixed(1)},${(22 - ((v - min) / range) * 20).toFixed(1)}`,
    )
    .join(' ');
}

export function BottomDrawer({
  forecast,
  collapsed,
  activeTab,
  onToggleCollapse,
  onSelectTab,
}: BottomDrawerProps) {
  const { features, telemetry, backtest } = forecast;

  let cards: DrawerCardItem[] = [];

  if (activeTab === 'feat') {
    const emaValues = forecast.ema20.slice(-24).map((p) => p.value);
    cards = [
      {
        label: 'RSI (14)',
        value: features.rsi14.toFixed(1),
        subtext: features.rsiTrend,
        color: getTrendColor(features.rsiTrend),
        barPct: Math.min(features.rsi14, 98),
        barColor: '#8B5CF6',
        ticks: [30, 70],
      },
      {
        label: 'MACD',
        value: features.macd,
        subtext: features.macdTrend,
        color: getTrendColor(features.macdTrend),
        sparkPoints: buildSparklinePoints(features.macdSeries),
      },
      {
        label: 'EMA (20)',
        value: `${forecast.currency}${formatPrice(features.ema20)}`,
        subtext: features.emaTrend,
        color: getTrendColor(features.emaTrend),
        sparkPoints: buildSparklinePoints(emaValues),
      },
      {
        label: 'Volatility',
        value: `${features.volatilityPct.toFixed(2)}%`,
        subtext: features.volatilityTrend,
        color: 'var(--color-secondary)',
        barPct: Math.min((features.volatilityPct / 5) * 100, 98),
        barColor: '#F59E0B',
        ticks: [33, 66],
      },
    ];
  } else if (activeTab === 'tele') {
    const vramPct = Math.min(
      Math.round((telemetry.vramUsedGb / telemetry.vramTotalGb) * 100),
      98,
    );
    cards = [
      {
        label: '1D-CNN Latency',
        value: `${telemetry.cnnLatencyMs.toFixed(1)} ms`,
        subtext: 'Feature extraction',
        color: '#8B5CF6',
        barPct: 21,
        barColor: '#8B5CF6',
      },
      {
        label: '6-Qubit VQC Simulation',
        value: `${telemetry.vqcLatencyMs} ms`,
        subtext: telemetry.vqcBackend,
        color: '#8B5CF6',
        barPct: 38,
        barColor: '#8B5CF6',
      },
      {
        label: 'Llama 3.2 3B Speed',
        value: `${telemetry.llmTokensPerSec} tok/s`,
        subtext: telemetry.llmQuantization,
        color: '#8B5CF6',
        barPct: 77,
        barColor: '#8B5CF6',
      },
      {
        label: 'VRAM Usage',
        value: `${telemetry.vramUsedGb.toFixed(1)} / ${telemetry.vramTotalGb.toFixed(1)} GB`,
        subtext: `${vramPct}% of RTX 3060`,
        color: '#F59E0B',
        barPct: vramPct,
        barColor: '#8B5CF6',
      },
    ];
  } else {
    cards = [
      {
        label: 'Directional Accuracy',
        value: `${backtest.directionalAccuracyPct.toFixed(1)}%`,
        subtext: 'Out-of-sample',
        color: 'var(--color-secondary)',
      },
      {
        label: 'RMSE',
        value: backtest.rmse.toFixed(2),
        subtext: 'Price units',
        color: 'var(--color-secondary)',
      },
      {
        label: 'MAE',
        value: backtest.mae.toFixed(2),
        subtext: 'Price units',
        color: 'var(--color-secondary)',
      },
      {
        label: 'Sharpe Ratio',
        value: backtest.sharpeRatio.toFixed(2),
        subtext: 'Simulated',
        color: 'var(--color-secondary)',
      },
    ];
  }

  return (
    <section
      className="flex-none bg-panel border-t border-border flex flex-col transition-[height] duration-150"
      style={{ height: collapsed ? 34 : 190 }}
    >
      {/* Header Tabs */}
      <div className="h-[34px] flex-none px-2 border-b border-border flex items-center">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                onSelectTab(tab.id);
                if (collapsed) onToggleCollapse();
              }}
              className={`h-[34px] px-3.5 bg-transparent border-0 border-b-2 cursor-pointer text-[12px] font-medium transition-colors ${
                active
                  ? 'text-primary border-b-violet'
                  : 'text-secondary border-b-transparent hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          );
        })}

        <div className="flex-1" />

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="Toggle drawer"
          className="w-6 h-7 flex items-center justify-center bg-transparent border-0 rounded-[4px] text-secondary hover:bg-elevated hover:text-primary cursor-pointer"
        >
          {collapsed ? (
            <ChevronUp className="w-[14px] h-[14px]" strokeWidth={2} />
          ) : (
            <ChevronDown className="w-[14px] h-[14px]" strokeWidth={2} />
          )}
        </button>
      </div>

      {/* Cards Body */}
      {!collapsed && (
        <div className="flex-1 p-3 flex flex-col gap-2 min-h-0">
          <div className="flex items-stretch gap-2.5 flex-1 min-h-0">
            {cards.map((card) => (
              <div
                key={card.label}
                className="flex-1 min-w-0 bg-canvas border border-border px-3.5 py-3 flex flex-col gap-1.5 justify-center"
              >
                <span className="text-secondary text-[11px]">{card.label}</span>
                <span className="tabular-nums-mono text-[20px] font-semibold text-primary leading-tight">
                  {card.value}
                </span>
                <span
                  className="tabular-nums-mono text-[11px]"
                  style={{ color: card.color }}
                >
                  {card.subtext}
                </span>

                {card.sparkPoints && (
                  <svg
                    viewBox="0 0 100 24"
                    preserveAspectRatio="none"
                    className="w-full h-[22px] block"
                    aria-hidden="true"
                  >
                    <polyline
                      points={card.sparkPoints}
                      fill="none"
                      stroke={card.color}
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                )}

                {card.barPct !== undefined && (
                  <div className="relative h-1.5 bg-elevated mt-1">
                    {card.ticks && (
                      <>
                        <div
                          className="absolute top-0 bottom-0 w-px bg-secondary"
                          style={{ left: `${card.ticks[0]}%` }}
                        />
                        <div
                          className="absolute top-0 bottom-0 w-px bg-secondary"
                          style={{ left: `${card.ticks[1]}%` }}
                        />
                      </>
                    )}
                    <div
                      className="absolute -top-0.5 -bottom-0.5 w-[3px]"
                      style={{
                        left: `${card.barPct}%`,
                        backgroundColor: card.barColor ?? '#8B5CF6',
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {activeTab === 'back' && (
            <span className="text-secondary text-[11px] font-normal">
              Historical backtest on cached 15m data. Past performance does not
              indicate future results. Experimental research only; not financial
              advice.
            </span>
          )}
        </div>
      )}
    </section>
  );
}
