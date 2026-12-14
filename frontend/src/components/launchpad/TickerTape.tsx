import { formatPrice, formatSignedPct } from '@/data/mockData';
import type { TickerQuote } from '@/types/apex';

interface TickerTapeProps {
  quotes: TickerQuote[];
  onSelectSymbol?: (symbol: string) => void;
}

export function TickerTape({ quotes, onSelectSymbol }: TickerTapeProps) {
  const repeated = [...quotes, ...quotes];

  return (
    <div className="flex-none h-[38px] overflow-hidden border-y border-border bg-panel flex items-center relative z-10">
      <div className="apex-tape">
        {repeated.map((quote, idx) => {
          const isPositive = quote.changePct >= 0;
          const color = isPositive ? '#26A69A' : '#EF5350';
          return (
            <button
              key={`${quote.symbol}-${idx}`}
              type="button"
              onClick={() => onSelectSymbol?.(quote.symbol)}
              className="flex items-center gap-2 tabular-nums-mono text-[12px] bg-transparent border-0 p-0 text-primary cursor-pointer hover:opacity-85 whitespace-nowrap"
            >
              <span className="font-semibold font-sans">{quote.symbol}</span>
              <span>
                {quote.currency}
                {formatPrice(quote.last)}
              </span>
              <span style={{ color }}>{formatSignedPct(quote.changePct)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
