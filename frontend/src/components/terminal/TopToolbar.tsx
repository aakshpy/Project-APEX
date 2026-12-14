import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Moon, Search, Sun, TrendingUp } from 'lucide-react';
import { ApexLogo } from '@/components/common/ApexLogo';
import { StatusPill } from '@/components/common/StatusPill';
import { TIMEFRAMES } from '@/data/mockData';
import type {
  ChartType,
  DemoMode,
  IndicatorKey,
  Timeframe,
} from '@/types/apex';

interface TopToolbarProps {
  symbol: string;
  companyName: string;
  timeframe: Timeframe;
  chartType: ChartType;
  indicators: Record<IndicatorKey, boolean>;
  demoMode: DemoMode;
  isLight: boolean;
  serverOnline: boolean;
  onGoHome: () => void;
  onOpenSearch: () => void;
  onSelectTimeframe: (tf: Timeframe) => void;
  onSelectChartType: (type: ChartType) => void;
  onToggleIndicator: (key: IndicatorKey) => void;
  onSelectDemoMode: (mode: DemoMode) => void;
  onToggleTheme: () => void;
}

const INDICATOR_KEYS: IndicatorKey[] = ['RSI', 'MACD', 'EMA'];
const DEMO_MODES: { value: DemoMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'inference', label: 'Inference' },
  { value: 'offline', label: 'Offline' },
];

export function TopToolbar({
  symbol,
  companyName,
  timeframe,
  chartType,
  indicators,
  demoMode,
  isLight,
  serverOnline,
  onGoHome,
  onOpenSearch,
  onSelectTimeframe,
  onSelectChartType,
  onToggleIndicator,
  onSelectDemoMode,
  onToggleTheme,
}: TopToolbarProps) {
  const [indOpen, setIndOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!indOpen) return;
    const handleOutsideClick = (ev: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(ev.target as Node)
      ) {
        setIndOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [indOpen]);

  return (
    <header className="h-12 flex-none px-3 bg-panel border-b border-border flex items-center relative z-20">
      <button
        type="button"
        onClick={onGoHome}
        aria-label="APEX home, Market Launchpad"
        className="flex items-center gap-2 mr-2.5 h-8 px-2 text-primary bg-transparent border-0 rounded-[4px] cursor-pointer hover:bg-elevated"
      >
        <ApexLogo size={22} />
        <span className="font-bold text-[15px] tracking-[0.18em]">APEX</span>
      </button>

      <button
        type="button"
        onClick={onOpenSearch}
        aria-label="Open symbol search"
        className="flex items-center gap-2 h-8 px-2.5 bg-elevated border border-border rounded-[4px] cursor-pointer hover:border-violet transition-colors"
      >
        <Search className="w-[15px] h-[15px] text-secondary" strokeWidth={1.8} />
        <span className="text-primary font-semibold">{symbol}</span>
        <span className="text-secondary">•</span>
        <span className="text-primary">{companyName}</span>
        <span className="tabular-nums-mono text-[10px] text-secondary border border-border rounded-[3px] px-[5px] py-[1px] ml-1.5">
          ⌘K
        </span>
      </button>

      <div className="w-px h-5 bg-border mx-2" />

      <div className="flex items-center gap-0.5">
        {TIMEFRAMES.map((tf) => {
          const active = timeframe === tf;
          return (
            <button
              key={tf}
              type="button"
              onClick={() => onSelectTimeframe(tf)}
              className={`h-7 px-[9px] rounded-[4px] border-0 cursor-pointer text-[12px] font-medium transition-colors ${
                active
                  ? 'bg-elevated text-primary'
                  : 'bg-transparent text-secondary hover:bg-elevated hover:text-primary'
              }`}
            >
              {tf}
            </button>
          );
        })}
      </div>

      <div className="w-px h-5 bg-border mx-2" />

      <div className="flex items-center gap-0.5">
        <button
          type="button"
          onClick={() => onSelectChartType('candles')}
          className={`h-7 px-2.5 rounded-[4px] border-0 cursor-pointer text-[12px] font-medium transition-colors ${
            chartType === 'candles'
              ? 'bg-elevated text-primary'
              : 'bg-transparent text-secondary hover:bg-elevated hover:text-primary'
          }`}
        >
          Candles
        </button>
        <button
          type="button"
          onClick={() => onSelectChartType('line')}
          className={`h-7 px-2.5 rounded-[4px] border-0 cursor-pointer text-[12px] font-medium transition-colors ${
            chartType === 'line'
              ? 'bg-elevated text-primary'
              : 'bg-transparent text-secondary hover:bg-elevated hover:text-primary'
          }`}
        >
          Line
        </button>
      </div>

      <div className="w-px h-5 bg-border mx-2" />

      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIndOpen((prev) => !prev)}
          className={`flex items-center gap-1.5 h-7 px-2.5 rounded-[4px] border-0 cursor-pointer text-[12px] font-medium transition-colors ${
            indOpen
              ? 'bg-elevated text-primary'
              : 'bg-transparent text-secondary hover:bg-elevated hover:text-primary'
          }`}
        >
          <TrendingUp className="w-[15px] h-[15px]" strokeWidth={1.8} />
          <span>Indicators</span>
          <ChevronDown className="w-3 h-3" strokeWidth={2} />
        </button>

        {indOpen && (
          <div className="absolute top-8 left-0 w-[170px] bg-panel border border-border p-1 z-40">
            {INDICATOR_KEYS.map((key) => {
              const enabled = indicators[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onToggleIndicator(key)}
                  className="w-full h-7 px-2.5 flex items-center justify-between bg-transparent border-0 rounded-[4px] text-primary hover:bg-elevated cursor-pointer text-[12px]"
                >
                  <span>{key === 'EMA' ? 'EMA 20' : key}</span>
                  <span style={{ color: '#26A69A' }}>
                    {enabled ? '✓' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex-1" />

      {/* Demo State Switcher */}
      <div className="flex items-center bg-canvas border border-border rounded-[4px] p-0.5 gap-0.5 mr-3">
        {DEMO_MODES.map((item) => {
          const active = demoMode === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onSelectDemoMode(item.value)}
              className={`h-6 px-2.5 rounded-[4px] border-0 cursor-pointer text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-elevated text-primary'
                  : 'bg-transparent text-secondary hover:bg-elevated hover:text-primary'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label="Toggle dark and light mode"
        className="w-[30px] h-7 flex items-center justify-center mr-2.5 bg-transparent border-0 rounded-[4px] text-secondary hover:bg-elevated hover:text-primary cursor-pointer"
      >
        {isLight ? (
          <Moon className="w-4 h-4" strokeWidth={1.7} />
        ) : (
          <Sun className="w-4 h-4" strokeWidth={1.7} />
        )}
      </button>

      <StatusPill online={serverOnline} />
    </header>
  );
}
