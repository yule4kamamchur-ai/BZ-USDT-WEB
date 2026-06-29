import React from "react";
import { Shield, ArrowUpRight, ArrowDownRight, TrendingUp, Anchor, CheckCircle2, AlertTriangle } from "lucide-react";
import { ActiveTrade } from "../types";

interface ActiveTradeCardProps {
  trade: ActiveTrade | null;
}

export default function ActiveTradeCard({ trade }: ActiveTradeCardProps) {
  if (!trade) {
    return (
      <div id="no-active-trade" className="rounded-xl border border-dashed border-gh-border bg-gh-card/50 p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gh-bg text-gh-text-muted mb-4 ring-1 ring-gh-border">
          <TrendingUp className="h-6 w-6" />
        </div>
        <h3 className="font-sans text-md font-semibold text-gh-text-main">Немає активних угод</h3>
        <p className="mt-1 font-sans text-sm text-gh-text-muted max-w-sm">
          Бот наразі моніторить 3M/15M структуру BZ-USDT-SWAP для виявлення оптимального сетапу ICT у Premium/Discount зонах.
        </p>
        <div className="mt-5 flex gap-2">
          <span className="inline-flex items-center gap-1 rounded bg-gh-btn px-2.5 py-1 text-xs font-mono text-gh-text-muted border border-gh-border">
            Очікування тригера
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-gh-btn px-2.5 py-1 text-xs font-mono text-gh-text-muted border border-gh-border">
            CVD: NEUTRAL
          </span>
        </div>
      </div>
    );
  }

  const isLong = trade.side === "LONG";
  const pnlValue = trade.pnl_pct;
  const isProfit = pnlValue >= 0;

  // Formatting date
  const formatTime = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "00:00";
    }
  };

  return (
    <div id="active-trade-card" className="rounded-xl border border-gh-border bg-gh-card shadow-2xl overflow-hidden">
      {/* Top Banner */}
      <div className={`px-4 py-3 border-b border-gh-border flex items-center justify-between ${
        isLong ? "bg-gh-green/10" : "bg-gh-red/10"
      }`}>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-bold tracking-wide uppercase ${
            isLong ? "bg-gh-green/20 text-gh-green-text" : "bg-gh-red/20 text-gh-red"
          }`}>
            {isLong ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {trade.side} {trade.quality}% Якість
          </span>
          <span className="text-xs text-gh-text-muted font-mono">
            {trade.setup_family} • {formatTime(trade.opened_at)}
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs text-gh-text-muted font-mono">
          <Anchor className="h-3.5 w-3.5 text-indigo-400" />
          <span>Леверидж 5x</span>
        </div>
      </div>

      <div className="p-4 md:p-6">
        {/* Main Indicators Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center mb-6">
          {/* PNL Block */}
          <div>
            <div className="text-xs text-gh-text-muted font-semibold uppercase tracking-wider mb-1">Поточний PnL (З Плечем)</div>
            <div className="flex items-baseline gap-2">
              <span className={`text-4xl md:text-5xl font-mono font-bold tracking-tight ${
                isProfit ? "text-gh-green-text" : "text-gh-red"
              }`}>
                {isProfit ? "+" : ""}{pnlValue.toFixed(2)}%
              </span>
              <span className={`text-sm font-mono font-semibold ${isProfit ? "text-gh-green-text" : "text-gh-red"}`}>
                ({(pnlValue / 5).toFixed(2)}% базовий)
              </span>
            </div>
          </div>

          {/* Current vs Entry Price */}
          <div className="grid grid-cols-2 gap-4 border-l border-gh-border pl-6">
            <div>
              <div className="text-xs text-gh-text-muted font-semibold uppercase tracking-wider mb-1">Вхід в уряду</div>
              <div className="font-mono text-lg font-bold text-white">${trade.entry.toFixed(4)}</div>
            </div>
            <div>
              <div className="text-xs text-gh-text-muted font-semibold uppercase tracking-wider mb-1">Ціна зараз</div>
              <div className="font-mono text-lg font-bold text-white">${trade.current_price.toFixed(4)}</div>
            </div>
          </div>
        </div>

        {/* Model Thesis */}
        {trade.thesis && (
          <div className="mb-6 p-3 rounded-lg bg-gh-bg border border-gh-border flex items-start gap-2">
            <Shield className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />
            <div className="text-xs text-gh-text-muted">
              <span className="font-semibold text-gh-text-main">Теза: </span>
              {trade.thesis}
            </div>
          </div>
        )}

        {/* Targets Visual Matrix */}
        <div className="border-t border-gh-border pt-5">
          <h4 className="text-xs font-semibold text-gh-text-muted uppercase tracking-wider mb-3">Рівні у угоді та тригери</h4>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            
            {/* Stop Loss */}
            <div className="rounded-lg bg-gh-bg border border-gh-red/20 p-2.5">
              <div className="text-[10px] text-gh-red font-bold tracking-wider uppercase mb-1">STOP LOSS</div>
              <div className="font-mono text-sm font-bold text-gh-red">${trade.stop_current.toFixed(4)}</div>
              <div className="text-[9px] text-gh-text-muted mt-1 flex items-center gap-1 font-mono">
                {trade.tp1_stop_locked ? (
                  <span className="text-gh-green-text">Locked Entry</span>
                ) : (
                  <span>Initial</span>
                )}
              </div>
            </div>

            {/* Entry Price */}
            <div className="rounded-lg bg-gh-bg border border-gh-border p-2.5">
              <div className="text-[10px] text-gh-text-muted font-bold tracking-wider uppercase mb-1">ENTRY LEVEL</div>
              <div className="font-mono text-sm font-bold text-gh-text-main">${trade.entry.toFixed(4)}</div>
              <div className="text-[9px] text-gh-text-muted mt-1 font-mono">Base reference</div>
            </div>

            {/* Target 1 */}
            <div className={`rounded-lg bg-gh-bg border p-2.5 ${
              trade.tp1_hit ? "border-gh-green/30 bg-gh-green/5" : "border-gh-border"
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gh-green-text font-bold tracking-wider uppercase">TAKE PROFIT 1</span>
                {trade.tp1_hit && <CheckCircle2 className="h-3 w-3 text-gh-green" />}
              </div>
              <div className="font-mono text-sm font-bold text-gh-text-main">${trade.tp1.toFixed(4)}</div>
              <div className="text-[9px] text-gh-text-muted mt-1 font-mono">
                {trade.tp1_hit ? <span className="text-gh-green-text font-semibold">HIT (Locked)</span> : "RR ~1.2x"}
              </div>
            </div>

            {/* Target 2 */}
            <div className={`rounded-lg bg-gh-bg border p-2.5 ${
              trade.tp2_hit ? "border-gh-green/30 bg-gh-green/5" : "border-gh-border"
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gh-green-text font-bold tracking-wider uppercase">TAKE PROFIT 2</span>
                {trade.tp2_hit && <CheckCircle2 className="h-3 w-3 text-gh-green" />}
              </div>
              <div className="font-mono text-sm font-bold text-gh-text-main">${trade.tp2.toFixed(4)}</div>
              <div className="text-[9px] text-gh-text-muted mt-1 font-mono">
                {trade.tp2_hit ? <span className="text-gh-green-text font-semibold">HIT</span> : "RR ~2.4x"}
              </div>
            </div>

            {/* Target 3 */}
            <div className="rounded-lg bg-gh-bg border border-gh-border p-2.5">
              <div className="text-[10px] text-gh-green-text font-bold tracking-wider uppercase mb-1">TAKE PROFIT 3</div>
              <div className="font-mono text-sm font-bold text-gh-text-main">${trade.tp3.toFixed(4)}</div>
              <div className="text-[9px] text-gh-text-muted mt-1 font-mono">RR ~3.6x</div>
            </div>

          </div>
        </div>

        {/* Warning or Notes */}
        {trade.notes && trade.notes.length > 0 && (
          <div className="mt-4 flex flex-col gap-1.5">
            {trade.notes.map((note, index) => (
              <div key={index} className="flex items-center gap-1.5 text-xs text-amber-400 font-sans">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>{note}</span>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
