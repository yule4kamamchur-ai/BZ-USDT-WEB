import React from "react";
import { RefreshCw, Play, ShieldAlert, Activity, CheckCircle } from "lucide-react";

interface HeaderProps {
  price: number;
  prevPrice: number;
  side: string;
  regime: string;
  countdown: number;
  onRefresh: () => void;
  isLoading: boolean;
  lastUpdated: string;
}

export default function Header({
  price,
  prevPrice,
  side,
  regime,
  countdown,
  onRefresh,
  isLoading,
  lastUpdated,
}: HeaderProps) {
  // Determine flash effect color
  let priceColor = "text-gh-text-main";
  if (price > prevPrice) {
    priceColor = "text-gh-green-text font-bold animate-pulse";
  } else if (price < prevPrice) {
    priceColor = "text-gh-red font-bold animate-pulse";
  }

  const formatTime = (isoString: string) => {
    if (!isoString) return "--:--:--";
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString("uk-UA", { hour12: false });
    } catch {
      return "--:--:--";
    }
  };

  return (
    <header id="terminal-header" className="border-b border-gh-border bg-gh-bg px-4 py-3 md:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        
        {/* Left Section: Logo & Asset Info */}
        <div className="flex items-center gap-3">
          <div className="flex h-3 w-3 bg-gh-green rounded-full animate-pulse"></div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold tracking-wider text-gh-text-muted uppercase">
                BZU Signal Bot v6.6
              </span>
              <span className="flex items-center gap-1 rounded bg-gh-green/10 px-1.5 py-0.5 text-[10px] font-medium text-gh-green-text ring-1 ring-gh-green/20">
                LIVE_FEED
              </span>
            </div>
            <h1 className="font-sans text-lg font-bold tracking-tight text-white sm:text-xl">
              BZ-USDT-SWAP <span className="text-xs font-normal text-gh-text-muted">BRENT CRUDE</span>
            </h1>
          </div>
        </div>

        {/* Middle Section: Real-time Price Widget */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="rounded-lg bg-gh-card px-3.5 py-1.5 border border-gh-border">
            <div className="text-[10px] text-gh-text-muted font-semibold uppercase tracking-wider">Ціна (TradingView)</div>
            <div className="flex items-baseline gap-2 font-mono">
              <span className={`text-lg sm:text-xl font-semibold tracking-tight transition-all duration-300 ${priceColor}`}>
                ${price.toFixed(4)}
              </span>
              <span className={`text-[10px] ${side === "LONG" ? "text-gh-green-text" : side === "SHORT" ? "text-gh-red" : "text-gh-text-muted"}`}>
                {side === "LONG" ? "▲ LONG" : side === "SHORT" ? "▼ SHORT" : "■ NEUTRAL"}
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-gh-card px-3.5 py-1.5 border border-gh-border">
            <div className="text-[10px] text-gh-text-muted font-semibold uppercase tracking-wider">Режим Ринку</div>
            <div className="font-mono text-sm font-semibold tracking-wide text-indigo-300 uppercase mt-0.5">
              {regime.replace(/_/g, " ")}
            </div>
          </div>
        </div>

        {/* Right Section: Timers & Actions */}
        <div className="flex items-center justify-between gap-4 sm:justify-end border-t border-gh-border pt-3 sm:border-0 sm:pt-0">
          <div className="text-right">
            <div className="text-[10px] text-gh-text-muted font-semibold tracking-wider uppercase">Оновлення через</div>
            <div className="font-mono text-sm font-bold text-gh-text-main">
              {countdown} <span className="text-xs text-gh-text-muted font-normal">сек</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-refresh"
              onClick={onRefresh}
              disabled={isLoading}
              title="Оновити зараз"
              className="flex h-9 w-9 items-center justify-center rounded bg-gh-btn border border-gh-border text-gh-text-muted hover:text-white hover:bg-gh-border active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin text-gh-green-text" : ""}`} />
            </button>
            <div className="hidden text-left md:block">
              <div className="text-[9px] font-semibold text-gh-text-muted uppercase tracking-wider">Останній запит</div>
              <div className="font-mono text-xs text-gh-text-muted">{formatTime(lastUpdated)}</div>
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}
