import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Minus,
} from 'lucide-react';
import { formatPrice, formatSignedPct } from '@/data/mockData';
import type { DemoMode, ForecastResponse, SignalAction } from '@/types/apex';

interface InsightsPanelProps {
  forecast: ForecastResponse;
  demoMode: DemoMode;
  onCollapse: () => void;
}

function getSignalColor(signal: SignalAction): string {
  if (signal === 'BUY') return '#26A69A';
  if (signal === 'SELL') return '#EF5350';
  return '#F59E0B';
}

function getConfidenceLabel(confidencePct: number): string {
  if (confidencePct >= 75) return 'High';
  if (confidencePct >= 60) return 'Moderate';
  return 'Low';
}

export function InsightsPanel({
  forecast,
  demoMode,
  onCollapse,
}: InsightsPanelProps) {
  const sigColor = getSignalColor(forecast.signal);
  const filledSegments = Math.round(forecast.confidencePct / 10);

  return (
    <section className="flex-1 min-h-0 bg-panel border border-border flex flex-col">
      {/* Header */}
      <div className="h-9 flex-none pl-3 pr-2 border-b border-border flex items-center gap-2">
        <span className="font-semibold text-[13px]">Apex AI Insights</span>
        <span className="tabular-nums-mono text-[10px] text-violet border border-violet rounded-[3px] px-[5px] py-[1px]">
          1D-CNN + 6Q VQC
        </span>
        <div className="flex-1" />
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Collapse right panel"
          className="w-6 h-7 flex items-center justify-center bg-transparent border-0 rounded-[4px] text-secondary hover:bg-elevated hover:text-primary cursor-pointer"
        >
          <ChevronRight className="w-[14px] h-[14px]" strokeWidth={2} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 p-3 flex flex-col gap-3.5 min-h-0 overflow-y-auto">
        {demoMode === 'normal' && (
          <>
            {/* Signal + Target */}
            <div className="flex items-center gap-3">
              <div
                className="flex items-center gap-1.5 text-white font-bold text-[15px] px-3.5 py-2 rounded-[4px] shrink-0"
                style={{ backgroundColor: sigColor }}
              >
                {forecast.signal === 'BUY' && (
                  <ArrowUp className="w-4 h-4" strokeWidth={2.4} />
                )}
                {forecast.signal === 'SELL' && (
                  <ArrowDown className="w-4 h-4" strokeWidth={2.4} />
                )}
                {forecast.signal === 'HOLD' && (
                  <Minus className="w-4 h-4" strokeWidth={2.4} />
                )}
                <span>{forecast.signal}</span>
              </div>

              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-secondary text-[11px]">
                  Predicted 1H Target
                </span>
                <span className="tabular-nums-mono text-[16px] font-semibold text-primary whitespace-nowrap">
                  {forecast.currency}
                  {formatPrice(forecast.targetPrice)}{' '}
                  <span className="text-[12px]" style={{ color: sigColor }}>
                    {formatSignedPct(forecast.targetDeltaPct)}
                  </span>
                </span>
              </div>
            </div>

            {/* Segmented Confidence Meter */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-primary">
                  {getConfidenceLabel(forecast.confidencePct)} Confidence
                </span>
                <span className="tabular-nums-mono text-primary">
                  {forecast.confidencePct}%
                </span>
              </div>
              <div className="flex items-center gap-[3px]">
                {Array.from({ length: 10 }, (_, idx) => (
                  <div
                    key={idx}
                    className="flex-1 h-1.5"
                    style={{
                      backgroundColor:
                        idx < filledSegments
                          ? sigColor
                          : 'var(--color-elevated)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Local LLM Brief */}
            <div className="bg-canvas border border-border border-l-2 border-l-violet px-3 py-2.5 flex flex-col gap-1.5">
              <span className="text-[11px] text-violet font-semibold">
                Local LLM Brief · Llama 3.2 3B
              </span>
              <p className="m-0 text-[12px] leading-[1.55] font-normal text-primary">
                {forecast.llmBrief}
              </p>
            </div>

            {/* Signal Metadata Grid */}
            <div className="flex-1 max-h-[104px] min-h-[60px] grid grid-cols-2 grid-rows-2 border border-border">
              <div className="flex items-center justify-between px-3 border-b border-r border-border">
                <span className="text-secondary text-[11px]">Horizon</span>
                <span className="tabular-nums-mono">1H</span>
              </div>
              <div className="flex items-center justify-between px-3 border-b border-border">
                <span className="text-secondary text-[11px]">Updated</span>
                <span className="tabular-nums-mono">{forecast.updatedAt}</span>
              </div>
              <div className="col-span-2 flex items-center justify-between px-3">
                <span className="text-secondary text-[11px]">Model</span>
                <span className="tabular-nums-mono text-violet">
                  1D-CNN + 6Q VQC
                </span>
              </div>
            </div>
          </>
        )}

        {demoMode === 'inference' && (
          <>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full border-2 border-border border-t-violet apex-spin shrink-0" />
              <span className="tabular-nums-mono text-[11px] text-violet">
                Running 6-Qubit VQC &amp; Llama 3.2 3B...
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="apex-shimmer w-[84px] h-[38px]" />
              <div className="flex-1 flex flex-col gap-2">
                <div className="apex-shimmer w-[90px] h-2.5" />
                <div className="apex-shimmer w-[150px] h-4" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="apex-shimmer h-2.5 w-3/5" />
              <div className="apex-shimmer h-1.5 w-full" />
            </div>

            <div className="border-l-2 border-l-violet px-3 py-2.5 bg-canvas flex flex-col gap-2">
              <div className="apex-shimmer h-2.5 w-1/2" />
              <div className="apex-shimmer h-2.5 w-full" />
              <div className="apex-shimmer h-2.5 w-full" />
              <div className="apex-shimmer h-2.5 w-[70%]" />
            </div>
          </>
        )}

        {demoMode === 'offline' && (
          <div className="border border-hold bg-canvas p-3.5 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-hold font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.8} />
              <span>Local GPU Offline</span>
            </div>
            <p className="m-0 font-normal leading-[1.55] text-primary">
              The RTX 3060 inference server is unreachable. Forecasts, signals
              and the LLM brief are paused rather than showing stale
              predictions. The chart continues to use cached market data.
            </p>
            <span className="text-secondary text-[11px]">
              Switch to Normal to reconnect.
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
