import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { formatSignedPct } from '@/data/mockData';
import type { MarketFilter, TickerQuote } from '@/types/apex';

interface SymbolSearchModalProps {
  open: boolean;
  quotes: TickerQuote[];
  onClose: () => void;
  onSelectSymbol: (symbol: string) => void;
}

const FILTER_OPTIONS: { id: MarketFilter; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'US', label: 'US Stocks' },
  { id: 'NSE', label: 'NSE' },
];

function SymbolSearchDialog({
  quotes,
  onClose,
  onSelectSymbol,
}: Omit<SymbolSearchModalProps, 'open'>) {
  const [filter, setFilter] = useState<MarketFilter>('All');
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const filteredQuotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return quotes.filter((item) => {
      const matchesGroup =
        filter === 'All' || item.marketGroup === filter;
      const matchesQuery =
        !q ||
        item.symbol.toLowerCase().includes(q) ||
        item.companyName.toLowerCase().includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [quotes, filter, query]);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center items-start pt-14"
      style={{ backgroundColor: 'rgba(5, 6, 8, 0.72)' }}
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Symbol Search"
    >
      <div className="w-[640px] max-w-[calc(100vw-32px)] bg-panel border border-border rounded-[8px] py-3">
        {/* Search Header */}
        <div className="flex items-center px-3.5 pb-2.5 gap-2.5 border-b border-border">
          <Search
            className="w-[18px] h-[18px] text-secondary shrink-0"
            strokeWidth={1.8}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(ev) => setQuery(ev.target.value)}
            onKeyDown={(ev) => {
              if (ev.key === 'Enter' && filteredQuotes.length > 0) {
                onSelectSymbol(filteredQuotes[0].symbol);
              }
            }}
            aria-label="Search symbols"
            placeholder="Search symbol or company"
            className="flex-1 h-8 bg-transparent border-0 outline-0 text-primary placeholder:text-secondary text-[14px]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-7 h-7 flex items-center justify-center bg-transparent border-0 rounded-[4px] text-secondary hover:bg-elevated hover:text-primary cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Market Filter Pills */}
        <div className="flex items-center gap-1.5 px-3.5 py-2.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`h-6 px-[9px] rounded-[12px] border-0 cursor-pointer text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-primary text-canvas'
                    : 'bg-transparent text-secondary hover:bg-elevated hover:text-primary'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Results */}
        <div className="min-h-[300px] max-h-[368px] overflow-y-auto">
          {filteredQuotes.map((quote) => {
            const deltaColor = quote.changePct >= 0 ? '#26A69A' : '#EF5350';
            return (
              <button
                key={quote.symbol}
                type="button"
                onClick={() => onSelectSymbol(quote.symbol)}
                className="flex items-center w-full h-[46px] border-0 bg-transparent text-primary px-3.5 gap-3 cursor-pointer text-left hover:bg-elevated transition-colors"
              >
                <span className="w-7 h-7 rounded-full bg-elevated flex items-center justify-center text-[11px] font-bold text-secondary shrink-0">
                  {quote.symbol[0]}
                </span>

                <span className="flex-1 flex flex-col gap-0.5 min-w-0">
                  <span className="font-semibold" style={{ color: '#4C8DFF' }}>
                    {quote.symbol}
                  </span>
                  <span className="flex items-center gap-1.5 text-secondary text-[11px] truncate">
                    <span className="truncate">{quote.companyName}</span>
                    <span className="bg-elevated px-[5px] rounded-[2px] text-[9px] tracking-[0.04em] shrink-0">
                      STOCK
                    </span>
                  </span>
                </span>

                <span className="tabular-nums-mono text-secondary text-[11px] shrink-0">
                  {quote.exchange}
                </span>
                <span
                  className="tabular-nums-mono w-[70px] text-right text-[11px] shrink-0"
                  style={{ color: deltaColor }}
                >
                  {formatSignedPct(quote.changePct)}
                </span>
              </button>
            );
          })}

          {filteredQuotes.length === 0 && (
            <div className="py-[30px] text-center text-secondary">
              No matching symbols
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SymbolSearchModal({
  open,
  quotes,
  onClose,
  onSelectSymbol,
}: SymbolSearchModalProps) {
  if (!open) return null;
  return (
    <SymbolSearchDialog
      quotes={quotes}
      onClose={onClose}
      onSelectSymbol={onSelectSymbol}
    />
  );
}
