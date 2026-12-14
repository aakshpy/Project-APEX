import {
  formatPrice,
  formatSignedPct,
  TOP_SIGNAL_SYMBOLS,
} from '@/data/mockData';
import type { SignalAction, TickerQuote } from '@/types/apex';

interface SignalCardsProps {
  quotes: TickerQuote[];
  onSelectSymbol: (symbol: string) => void;
}

function getSignalColor(signal: SignalAction): string {
  if (signal === 'BUY') return '#26A69A';
  if (signal === 'SELL') return '#EF5350';
  return '#F59E0B';
}

export function SignalCards({ quotes, onSelectSymbol }: SignalCardsProps) {
  const featured = TOP_SIGNAL_SYMBOLS.map((sym) =>
    quotes.find((q) => q.symbol === sym),
  ).filter((item): item is TickerQuote => Boolean(item));

  return (
    <div className="grid grid-cols-3 gap-3">
      {featured.map((quote) => {
        const sigColor = getSignalColor(quote.signal);
        const deltaColor = quote.changePct >= 0 ? '#26A69A' : '#EF5350';
        const targetPrice = quote.last * (1 + quote.targetDeltaPct / 100);

        return (
          <button
            key={quote.symbol}
            type="button"
            onClick={() => onSelectSymbol(quote.symbol)}
            className="bg-panel border border-border text-primary text-left p-[14px_16px] flex flex-col gap-[10px] cursor-pointer transition-colors hover:bg-elevated hover:border-violet"
          >
            <div className="flex items-center gap-[10px] w-full">
              <span
                className="text-white font-bold px-[10px] py-[3px] rounded-[3px] text-[12px] leading-none"
                style={{ backgroundColor: sigColor }}
              >
                {quote.signal}
              </span>
              <span className="font-semibold text-[14px] text-primary">
                {quote.symbol}
              </span>
              <span className="text-secondary text-[11px] flex-1 truncate">
                {quote.companyName}
              </span>
              <span
                className="tabular-nums-mono text-[12px]"
                style={{ color: sigColor }}
              >
                {quote.confidencePct}%
              </span>
            </div>

            <div className="flex items-center gap-[10px] tabular-nums-mono w-full">
              <span className="text-[20px] font-semibold text-primary">
                {quote.currency}
                {formatPrice(quote.last)}
              </span>
              <span className="text-[12px]" style={{ color: deltaColor }}>
                {formatSignedPct(quote.changePct)}
              </span>
              <span className="flex-1 text-right text-secondary text-[11px]">
                1H target{' '}
                <span className="text-primary">
                  {quote.currency}
                  {formatPrice(targetPrice)}
                </span>
              </span>
            </div>

            <div className="h-1 bg-elevated w-full">
              <div
                className="h-1"
                style={{
                  width: `${quote.confidencePct}%`,
                  backgroundColor: sigColor,
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}
