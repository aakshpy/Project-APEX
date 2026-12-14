import { Crosshair, Eye, Info, Ruler, TrendingUp } from 'lucide-react';
import type { DrawingTool } from '@/types/apex';

interface LeftRailProps {
  activeTool: DrawingTool;
  forecastVisible: boolean;
  onSelectTool: (tool: DrawingTool) => void;
  onToggleForecast: () => void;
  onOpenArchitecture: () => void;
}

export function LeftRail({
  activeTool,
  forecastVisible,
  onSelectTool,
  onToggleForecast,
  onOpenArchitecture,
}: LeftRailProps) {
  const toolButtonClass = (active: boolean) =>
    `apex-rail-tip w-9 h-9 flex items-center justify-center rounded-[4px] border-0 cursor-pointer transition-colors ${
      active
        ? 'bg-elevated text-primary'
        : 'bg-transparent text-secondary hover:bg-elevated hover:text-primary'
    }`;

  return (
    <aside className="w-12 flex-none bg-panel border-r border-border flex flex-col items-center py-1.5 gap-1">
      <button
        type="button"
        data-tip="Crosshair"
        aria-label="Crosshair"
        onClick={() => onSelectTool('crosshair')}
        className={toolButtonClass(activeTool === 'crosshair')}
      >
        <Crosshair className="w-[18px] h-[18px]" strokeWidth={1.6} />
      </button>

      <button
        type="button"
        data-tip="Trendline"
        aria-label="Trendline"
        onClick={() => onSelectTool('trendline')}
        className={toolButtonClass(activeTool === 'trendline')}
      >
        <TrendingUp className="w-[18px] h-[18px]" strokeWidth={1.6} />
      </button>

      <button
        type="button"
        data-tip="Measure"
        aria-label="Measure"
        onClick={() => onSelectTool('measure')}
        className={toolButtonClass(activeTool === 'measure')}
      >
        <Ruler className="w-[18px] h-[18px]" strokeWidth={1.6} />
      </button>

      <button
        type="button"
        data-tip="Forecast overlay"
        aria-label="Toggle forecast overlay"
        onClick={onToggleForecast}
        className="apex-rail-tip w-9 h-9 flex items-center justify-center rounded-[4px] border-0 cursor-pointer transition-colors"
        style={{
          color: forecastVisible ? '#8B5CF6' : 'var(--color-secondary)',
          backgroundColor: forecastVisible
            ? 'rgba(139, 92, 246, 0.16)'
            : 'transparent',
        }}
      >
        <Eye className="w-[18px] h-[18px]" strokeWidth={1.6} />
      </button>

      <div className="flex-1" />

      <button
        type="button"
        data-tip="Architecture"
        aria-label="Open architecture info"
        onClick={onOpenArchitecture}
        className="apex-rail-tip w-9 h-9 flex items-center justify-center rounded-[4px] border-0 cursor-pointer bg-transparent text-secondary hover:bg-elevated hover:text-primary transition-colors"
      >
        <Info className="w-[18px] h-[18px]" strokeWidth={1.6} />
      </button>
    </aside>
  );
}
