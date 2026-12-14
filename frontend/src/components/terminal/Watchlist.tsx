import { formatPrice, formatSignedPct } from '@/data/mockData';
import type { TickerQuote } from '@/types/apex';

interface WatchlistProps {
  quotes: TickerQuote[];
  activeSymbol: string;
  onSelectSymbol: (symbol: string) => void;
}

export function Watchlist({
  quotes,
  activeSymbol,
  onSelectSymbol,
}: WatchlistProps) {
  return (
    <section className="flex-none bg-panel border border-border flex flex-col">
      <div className="h-9 flex-none px-3 border-b border-border flex items-center justify-between">
        <span className="font-semibold text-[13px]">Watchlist</span>
        <span className="text-secondary text-[11px]">Last · Chg%</span>
      </div>

      <div className="flex-1 overflow-hidden">
        {quotes.map((quote) => {
          const active = quote.symbol === activeSymbol;
          const deltaColor = quote.changePct >= 0 ? '#26A69A' : '#EF5350';
          return (
            <button
              key={quote.symbol}
              type="button"
              onClick={() => onSelectSymbol(quote.symbol)}
              className={`flex items-center h-8 w-full border-0 border-b border-border last:border-b-0 px-3 text-left text-primary cursor-pointer transition-colors ${
                active ? 'bg-elevated' : 'bg-transparent hover:bg-elevated'
              }`}
              style={
                active ? { boxShadow: 'inset 2px 0 0 #2962FF' } : undefined
              }
            >
              <span className="flex-1 font-semibold truncate">
                {quote.symbol}
              </span>
              <span className="tabular-nums-mono w-[84px] text-right">
                {formatPrice(quote.last)}
              </span>
              <span
                className="tabular-nums-mono w-[70px] text-right"
                style={{ color: deltaColor }}
              >
                {formatSignedPct(quote.changePct)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
