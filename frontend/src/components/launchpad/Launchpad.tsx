import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { ApexLogo } from '@/components/common/ApexLogo';
import { HorizonCanvas } from '@/components/launchpad/HorizonCanvas';
import { SignalCards } from '@/components/launchpad/SignalCards';
import { TickerTape } from '@/components/launchpad/TickerTape';
import { QUICK_LAUNCH_SYMBOLS } from '@/data/mockData';
import type { TickerQuote } from '@/types/apex';

interface LaunchpadProps {
  quotes: TickerQuote[];
  serverOnline?: boolean;
  modalOpen?: boolean;
  onOpenSearch: () => void;
  onOpenArchitecture?: () => void;
  onOpenTerminal: (symbol?: string) => void;
}

function isEditableTarget(el: Element | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    el.isContentEditable
  );
}

export function Launchpad({
  quotes,
  modalOpen = false,
  onOpenSearch,
  onOpenTerminal,
}: LaunchpadProps) {
  const [signalsVisible, setSignalsVisible] = useState(false);
  const touchStartYRef = useRef<number | null>(null);

  const isModalActive = useCallback(
    () => modalOpen || document.querySelector('[role="dialog"]') !== null,
    [modalOpen],
  );

  // Keyboard ArrowDown / ArrowUp dock control
  useEffect(() => {
    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (isModalActive() || isEditableTarget(document.activeElement)) return;

      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        setSignalsVisible(true);
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        setSignalsVisible(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalActive]);

  const handleWheel = useCallback(
    (ev: React.WheelEvent<HTMLDivElement>) => {
      if (isModalActive()) return;
      if (ev.deltaY > 12) {
        setSignalsVisible(true);
      } else if (ev.deltaY < -12) {
        setSignalsVisible(false);
      }
    },
    [isModalActive],
  );

  const handleTouchStart = useCallback(
    (ev: React.TouchEvent<HTMLDivElement>) => {
      if (isModalActive()) {
        touchStartYRef.current = null;
        return;
      }
      touchStartYRef.current = ev.touches[0]?.clientY ?? null;
    },
    [isModalActive],
  );

  const handleTouchMove = useCallback(
    (ev: React.TouchEvent<HTMLDivElement>) => {
      if (touchStartYRef.current === null || isModalActive()) return;
      const currentY = ev.touches[0]?.clientY;
      if (currentY === undefined) return;
      const deltaY = touchStartYRef.current - currentY;
      if (deltaY > 28) {
        setSignalsVisible(true);
        touchStartYRef.current = null;
      } else if (deltaY < -28) {
        setSignalsVisible(false);
        touchStartYRef.current = null;
      }
    },
    [isModalActive],
  );

  const handleTouchEnd = useCallback(() => {
    touchStartYRef.current = null;
  }, []);

  return (
    <div
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative h-screen w-screen overflow-hidden bg-[#0A0B0E] text-primary"
    >
      <HorizonCanvas />

      {/* Center Hero positioned cleanly above the glowing planetary rim */}
      <main className="relative z-10 h-full flex flex-col items-center justify-center px-10 pb-[26vh] min-h-0">
        <div
          className={`w-full flex flex-col items-center gap-[22px] transition-transform duration-500 ease-out motion-reduce:transition-none ${
            signalsVisible ? '-translate-y-7' : 'translate-y-0'
          }`}
        >
          <div className="relative flex items-center gap-4">
            <div
              className="absolute left-1/2 top-1/2 w-[1100px] h-[600px] -translate-x-1/2 -translate-y-1/2 -z-10 pointer-events-none"
              style={{
                background:
                  'radial-gradient(closest-side, rgba(139,92,246,0.05), rgba(139,92,246,0))',
              }}
            />
            <div
              className="absolute left-1/2 top-1/2 w-[1200px] h-[520px] -translate-x-1/2 -translate-y-1/2 -z-10 pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(circle, rgba(226,229,236,0.08) 1px, transparent 1.5px)',
                backgroundSize: '22px 22px',
                WebkitMaskImage:
                  'radial-gradient(closest-side, #000, transparent)',
                maskImage: 'radial-gradient(closest-side, #000, transparent)',
              }}
            />
            <ApexLogo size={58} />
            <span className="font-bold text-[64px] tracking-[0.2em] leading-none select-none">
              APEX
            </span>
          </div>

          <p className="tabular-nums-mono text-[13px] text-secondary m-0 text-center">
            Real-Time Market Terminal · 1D-CNN + 6-Qubit VQC + Local Llama 3.2
            3B
          </p>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search symbols"
            className="w-full max-w-[680px] h-[58px] flex items-center gap-[14px] px-5 bg-panel border border-border rounded-[8px] text-secondary text-[15px] cursor-pointer text-left hover:border-violet transition-colors"
          >
            <Search
              className="w-5 h-5 shrink-0"
              color="#8B5CF6"
              strokeWidth={1.8}
            />
            <span className="flex-1">Search symbol or company</span>
            <span className="tabular-nums-mono text-[11px] border border-border rounded-[3px] px-1.5 py-0.5 text-secondary">
              ⌘K
            </span>
          </button>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className="text-secondary text-[11px] mr-1">
              Quick launch
            </span>
            {QUICK_LAUNCH_SYMBOLS.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => onOpenTerminal(sym)}
                className="tabular-nums-mono h-[30px] px-3 border border-border bg-panel rounded-[15px] text-primary text-[12px] cursor-pointer hover:bg-elevated hover:border-violet transition-colors"
              >
                {sym}
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Bottom-center cue when dock is collapsed */}
      <div
        className={`absolute bottom-5 left-1/2 -translate-x-1/2 z-20 transition-all duration-300 motion-reduce:transition-none ${
          signalsVisible
            ? 'opacity-0 translate-y-2 pointer-events-none'
            : 'opacity-100 translate-y-0 pointer-events-auto'
        }`}
        aria-hidden={signalsVisible}
      >
        <button
          type="button"
          onClick={() => setSignalsVisible(true)}
          tabIndex={signalsVisible ? -1 : 0}
          className="flex flex-col items-center gap-1 px-4 py-1.5 bg-transparent border-0 text-secondary hover:text-primary cursor-pointer transition-colors"
        >
          <span className="tabular-nums-mono text-[11px] tracking-[0.06em]">
            Scroll for live signals
          </span>
          <ChevronDown
            className="w-4 h-4 text-violet apex-bob"
            strokeWidth={1.8}
          />
        </button>
      </div>

      {/* Scroll-triggered Bottom Overlay Dock */}
      <aside
        aria-hidden={!signalsVisible}
        className={`fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#0A0B0E] via-[#0A0B0E]/92 to-transparent pt-10 backdrop-blur-[2px] transition-all duration-500 ease-out motion-reduce:transition-none ${
          signalsVisible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
      >
        {/* Subtle collapse affordance */}
        <div className="flex justify-center pb-2">
          <button
            type="button"
            onClick={() => setSignalsVisible(false)}
            tabIndex={signalsVisible ? 0 : -1}
            aria-label="Hide live signals dock"
            className="flex items-center gap-1.5 px-3 py-0.5 rounded-full border border-border/70 bg-panel/80 text-[10px] tabular-nums-mono text-secondary hover:text-primary hover:border-violet cursor-pointer transition-colors"
          >
            <ChevronDown className="w-3 h-3 text-violet" strokeWidth={2} />
            <span>Scroll up to hide</span>
          </button>
        </div>

        {/* Ticker Tape */}
        <TickerTape quotes={quotes} onSelectSymbol={onOpenTerminal} />

        {/* Staggered Top AI Signals + Disclaimer */}
        <section
          className={`px-10 pt-5 pb-[14px] flex flex-col gap-3 transition-all duration-500 ease-out motion-reduce:transition-none ${
            signalsVisible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-4'
          }`}
          style={{ transitionDelay: signalsVisible ? '75ms' : '0ms' }}
        >
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[13px]">Top AI Signals</span>
            <span className="tabular-nums-mono text-[10px] text-violet border border-violet rounded-[3px] px-[5px] py-[1px]">
              1H horizon
            </span>
          </div>

          <SignalCards quotes={quotes} onSelectSymbol={onOpenTerminal} />

          <div className="text-center text-[10px] text-secondary">
            Experimental QML research prototype · Not financial advice
          </div>
        </section>
      </aside>
    </div>
  );
}
