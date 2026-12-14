import { ChevronLeft } from 'lucide-react';
import { BottomDrawer } from '@/components/terminal/BottomDrawer';
import { ChartCanvas } from '@/components/terminal/ChartCanvas';
import { InsightsPanel } from '@/components/terminal/InsightsPanel';
import { LeftRail } from '@/components/terminal/LeftRail';
import { TopToolbar } from '@/components/terminal/TopToolbar';
import { Watchlist } from '@/components/terminal/Watchlist';
import type {
  ChartType,
  DemoMode,
  DrawerTab,
  DrawingTool,
  ForecastResponse,
  IndicatorKey,
  TickerQuote,
  Timeframe,
} from '@/types/apex';

interface TerminalProps {
  forecast: ForecastResponse;
  watchlistQuotes: TickerQuote[];
  timeframe: Timeframe;
  chartType: ChartType;
  indicators: Record<IndicatorKey, boolean>;
  forecastVisible: boolean;
  drawingTool: DrawingTool;
  demoMode: DemoMode;
  isLight: boolean;
  serverOnline: boolean;
  rightCollapsed: boolean;
  drawerCollapsed: boolean;
  drawerTab: DrawerTab;
  onGoHome: () => void;
  onOpenSearch: () => void;
  onOpenArchitecture: () => void;
  onSelectSymbol: (symbol: string) => void;
  onSelectTimeframe: (tf: Timeframe) => void;
  onSelectChartType: (type: ChartType) => void;
  onToggleIndicator: (key: IndicatorKey) => void;
  onSelectDrawingTool: (tool: DrawingTool) => void;
  onToggleForecast: () => void;
  onSelectDemoMode: (mode: DemoMode) => void;
  onToggleTheme: () => void;
  onToggleRightPanel: () => void;
  onToggleDrawer: () => void;
  onSelectDrawerTab: (tab: DrawerTab) => void;
}

export function Terminal({
  forecast,
  watchlistQuotes,
  timeframe,
  chartType,
  indicators,
  forecastVisible,
  drawingTool,
  demoMode,
  isLight,
  serverOnline,
  rightCollapsed,
  drawerCollapsed,
  drawerTab,
  onGoHome,
  onOpenSearch,
  onOpenArchitecture,
  onSelectSymbol,
  onSelectTimeframe,
  onSelectChartType,
  onToggleIndicator,
  onSelectDrawingTool,
  onToggleForecast,
  onSelectDemoMode,
  onToggleTheme,
  onToggleRightPanel,
  onToggleDrawer,
  onSelectDrawerTab,
}: TerminalProps) {
  return (
    <div className="w-full h-screen flex flex-col gap-1 bg-gap text-primary overflow-hidden">
      {/* Zone 1: Top Toolbar (48px) */}
      <TopToolbar
        symbol={forecast.symbol}
        companyName={forecast.companyName}
        timeframe={timeframe}
        chartType={chartType}
        indicators={indicators}
        demoMode={demoMode}
        isLight={isLight}
        serverOnline={serverOnline}
        onGoHome={onGoHome}
        onOpenSearch={onOpenSearch}
        onSelectTimeframe={onSelectTimeframe}
        onSelectChartType={onSelectChartType}
        onToggleIndicator={onToggleIndicator}
        onSelectDemoMode={onSelectDemoMode}
        onToggleTheme={onToggleTheme}
      />

      {/* Middle Row: Left Rail + Chart Canvas + Right Panel */}
      <div className="flex-1 flex gap-1 min-h-0">
        {/* Zone 2: Left Tool Rail (48px) */}
        <LeftRail
          activeTool={drawingTool}
          forecastVisible={forecastVisible}
          onSelectTool={onSelectDrawingTool}
          onToggleForecast={onToggleForecast}
          onOpenArchitecture={onOpenArchitecture}
        />

        {/* Zone 3: Center Chart Canvas */}
        <ChartCanvas
          forecast={forecast}
          chartType={chartType}
          indicators={indicators}
          forecastVisible={forecastVisible}
          demoMode={demoMode}
          isLight={isLight}
          drawingTool={drawingTool}
        />

        {/* Zone 4: Right Panel (340px expanded / 28px collapsed) */}
        <div
          className="flex-none flex flex-col gap-1 min-h-0"
          style={{ width: rightCollapsed ? 28 : 340 }}
        >
          {rightCollapsed ? (
            <div className="flex-1 bg-panel border border-border flex justify-center pt-2">
              <button
                type="button"
                onClick={onToggleRightPanel}
                aria-label="Expand right panel"
                className="w-6 h-7 flex items-center justify-center bg-transparent border-0 rounded-[4px] text-secondary hover:bg-elevated hover:text-primary cursor-pointer"
              >
                <ChevronLeft className="w-[14px] h-[14px]" strokeWidth={2} />
              </button>
            </div>
          ) : (
            <>
              <InsightsPanel
                forecast={forecast}
                demoMode={demoMode}
                onCollapse={onToggleRightPanel}
              />
              <Watchlist
                quotes={watchlistQuotes}
                activeSymbol={forecast.symbol}
                onSelectSymbol={onSelectSymbol}
              />
            </>
          )}
        </div>
      </div>

      {/* Zone 5: Bottom Drawer (190px expanded / 34px collapsed) */}
      <BottomDrawer
        forecast={forecast}
        collapsed={drawerCollapsed}
        activeTab={drawerTab}
        onToggleCollapse={onToggleDrawer}
        onSelectTab={onSelectDrawerTab}
      />
    </div>
  );
}
