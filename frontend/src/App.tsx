import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { ArchitectureModal } from '@/components/modals/ArchitectureModal';
import { SymbolSearchModal } from '@/components/modals/SymbolSearchModal';
import {
  buildMockForecast,
  TICKER_QUOTES,
  WATCHLIST_QUOTES,
} from '@/data/mockData';

const Launchpad = lazy(() =>
  import('@/components/launchpad/Launchpad').then((m) => ({
    default: m.Launchpad,
  })),
);

const Terminal = lazy(() =>
  import('@/components/terminal/Terminal').then((m) => ({
    default: m.Terminal,
  })),
);
import { checkHealth, fetchForecast } from '@/services/api';
import type {
  ChartType,
  DemoMode,
  DrawerTab,
  DrawingTool,
  ForecastResponse,
  IndicatorKey,
  Timeframe,
  ViewMode,
} from '@/types/apex';

interface RouteState {
  view: ViewMode;
  symbol: string;
}

function resolveKnownSymbol(raw?: string | null): string {
  if (!raw) return 'NVDA';
  const upper = decodeURIComponent(raw).toUpperCase();
  const match = TICKER_QUOTES.find((q) => q.symbol.toUpperCase() === upper);
  return match ? match.symbol : 'NVDA';
}

function parseRouteFromLocation(): RouteState {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/chart') {
    const querySym = new URLSearchParams(window.location.search).get('symbol');
    return { view: 'terminal', symbol: resolveKnownSymbol(querySym) };
  }
  if (path.startsWith('/chart/')) {
    const seg = path.slice('/chart/'.length);
    return { view: 'terminal', symbol: resolveKnownSymbol(seg) };
  }
  return { view: 'launchpad', symbol: 'NVDA' };
}

export function App() {
  const initialRoute = parseRouteFromLocation();

  const [view, setView] = useState<ViewMode>(initialRoute.view);
  const [symbol, setSymbol] = useState<string>(initialRoute.symbol);
  const [timeframe, setTimeframe] = useState<Timeframe>('15m');
  const [chartType, setChartType] = useState<ChartType>('candles');
  const [indicators, setIndicators] = useState<Record<IndicatorKey, boolean>>({
    RSI: true,
    MACD: true,
    EMA: true,
  });
  const [forecastVisible, setForecastVisible] = useState(true);
  const [drawingTool, setDrawingTool] = useState<DrawingTool>('crosshair');
  const [demoMode, setDemoMode] = useState<DemoMode>('normal');
  const [isLight, setIsLight] = useState(false);

  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [drawerCollapsed, setDrawerCollapsed] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('feat');

  const [searchOpen, setSearchOpen] = useState(false);
  const [archOpen, setArchOpen] = useState(false);

  const [apiConnected, setApiConnected] = useState(true);
  const [liveForecastState, setLiveForecastState] = useState<{
    key: string;
    data: ForecastResponse;
  } | null>(null);

  const requestKey = `${symbol}:${timeframe}`;
  const forecast = useMemo(
    () =>
      liveForecastState?.key === requestKey
        ? liveForecastState.data
        : buildMockForecast(symbol, timeframe),
    [liveForecastState, requestKey, symbol, timeframe],
  );

  // Sync document theme attribute (Launchpad always stays Obsidian dark)
  useEffect(() => {
    const effectiveTheme = view === 'terminal' && isLight ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', effectiveTheme);
  }, [view, isLight]);

  // Browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = parseRouteFromLocation();
      setView(next.view);
      setSymbol(next.symbol);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Global keyboard shortcuts (Cmd/Ctrl+K and Esc)
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        setArchOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }
      if (ev.key === 'Escape') {
        if (searchOpen) {
          setSearchOpen(false);
        } else if (archOpen) {
          setArchOpen(false);
        } else if (drawingTool !== 'crosshair') {
          setDrawingTool('crosshair');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, archOpen, drawingTool]);

  // Health check on mount and when switching back to normal mode
  useEffect(() => {
    if (demoMode === 'offline') return;
    const controller = new AbortController();
    void checkHealth(controller.signal).then((result) => {
      if (!controller.signal.aborted) {
        setApiConnected(result.connected);
      }
    });
    return () => controller.abort();
  }, [demoMode]);

  // Forecast fetch with synchronous deterministic fallback
  useEffect(() => {
    const controller = new AbortController();
    void fetchForecast(symbol, timeframe, controller.signal).then((result) => {
      if (!controller.signal.aborted) {
        setLiveForecastState({ key: requestKey, data: result.data });
        if (demoMode !== 'offline') {
          setApiConnected(result.connected);
        }
      }
    });
    return () => controller.abort();
  }, [symbol, timeframe, demoMode, requestKey]);

  const navigateToLaunchpad = useCallback(() => {
    setView('launchpad');
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
  }, []);

  const navigateToTerminal = useCallback(
    (targetSymbol?: string) => {
      const nextSym = targetSymbol ? resolveKnownSymbol(targetSymbol) : symbol;
      const nextPath = `/chart/${encodeURIComponent(nextSym)}`;
      setSymbol(nextSym);
      setView('terminal');
      setSearchOpen(false);
      if (window.location.pathname !== nextPath) {
        window.history.pushState(null, '', nextPath);
      }
    },
    [symbol],
  );

  const handleSelectTerminalSymbol = useCallback((nextSym: string) => {
    const resolved = resolveKnownSymbol(nextSym);
    const nextPath = `/chart/${encodeURIComponent(resolved)}`;
    setSymbol(resolved);
    setSearchOpen(false);
    if (window.location.pathname !== nextPath) {
      window.history.replaceState(null, '', nextPath);
    }
  }, []);

  const handleToggleIndicator = useCallback((key: IndicatorKey) => {
    setIndicators((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const serverOnline = demoMode !== 'offline' && apiConnected;

  return (
    <Suspense fallback={<div className="w-full h-screen bg-canvas" />}>
      {view === 'launchpad' ? (
        <Launchpad
          quotes={TICKER_QUOTES}
          serverOnline={serverOnline}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenArchitecture={() => setArchOpen(true)}
          onOpenTerminal={navigateToTerminal}
        />
      ) : (
        <Terminal
          forecast={forecast}
          watchlistQuotes={WATCHLIST_QUOTES}
          timeframe={timeframe}
          chartType={chartType}
          indicators={indicators}
          forecastVisible={forecastVisible}
          drawingTool={drawingTool}
          demoMode={demoMode}
          isLight={isLight}
          serverOnline={serverOnline}
          rightCollapsed={rightCollapsed}
          drawerCollapsed={drawerCollapsed}
          drawerTab={drawerTab}
          onGoHome={navigateToLaunchpad}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenArchitecture={() => setArchOpen(true)}
          onSelectSymbol={handleSelectTerminalSymbol}
          onSelectTimeframe={setTimeframe}
          onSelectChartType={setChartType}
          onToggleIndicator={handleToggleIndicator}
          onSelectDrawingTool={setDrawingTool}
          onToggleForecast={() => setForecastVisible((prev) => !prev)}
          onSelectDemoMode={setDemoMode}
          onToggleTheme={() => setIsLight((prev) => !prev)}
          onToggleRightPanel={() => setRightCollapsed((prev) => !prev)}
          onToggleDrawer={() => setDrawerCollapsed((prev) => !prev)}
          onSelectDrawerTab={setDrawerTab}
        />
      )}

      <SymbolSearchModal
        open={searchOpen}
        quotes={TICKER_QUOTES}
        onClose={() => setSearchOpen(false)}
        onSelectSymbol={(selected) => navigateToTerminal(selected)}
      />

      <ArchitectureModal
        open={archOpen}
        onClose={() => setArchOpen(false)}
      />
    </Suspense>
  );
}

export default App;
