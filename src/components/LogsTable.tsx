import React from "react";
import { SignalLog } from "../types";
import { Clock, ShieldCheck, Zap, AlertCircle } from "lucide-react";

interface LogsTableProps {
  logs: SignalLog[];
}

export default function LogsTable({ logs }: LogsTableProps) {
  const getActionBadge = (action: string) => {
    const formattedAction = action.toUpperCase();
    switch (formattedAction) {
      case "ENTRY":
      case "RISKY_ENTRY":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-gh-green/10 px-2 py-0.5 text-xs font-semibold text-gh-green-text ring-1 ring-gh-green/20">
            <Zap className="h-3 w-3" />
            ВХІД / {formattedAction === "ENTRY" ? "ENTRY" : "RISKY"}
          </span>
        );
      case "STOP":
      case "EXIT":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-gh-red/10 px-2 py-0.5 text-xs font-semibold text-gh-red ring-1 ring-gh-red/20">
            <AlertCircle className="h-3 w-3" />
            СТОП / {formattedAction}
          </span>
        );
      case "ARMED":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-400 ring-1 ring-amber-500/20">
            <Clock className="h-3 w-3" />
            СИГНАЛ / ARMED
          </span>
        );
      case "HOLD":
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded bg-blue-500/10 px-2 py-0.5 text-xs font-semibold text-blue-400 ring-1 ring-blue-500/20">
            <ShieldCheck className="h-3 w-3" />
            УТРИМАННЯ / HOLD
          </span>
        );
    }
  };

  const getSideColor = (side: string) => {
    if (side === "LONG") return "text-gh-green-text font-bold";
    if (side === "SHORT") return "text-gh-red font-bold";
    return "text-gh-text-muted";
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch {
      return "--:--:--";
    }
  };

  const formatSetup = (setup: string) => {
    if (!setup) return "-";
    return setup.replace(/_/g, " ").toLowerCase();
  };

  return (
    <div id="logs-panel" className="rounded-xl border border-gh-border bg-gh-card overflow-hidden">
      <div className="border-b border-gh-border px-4 py-3 bg-gh-bg/50 flex items-center justify-between">
        <h3 className="font-sans text-sm font-semibold text-white">
          Останні 5 Сигналів (signal_journal_v6_4.json)
        </h3>
        <span className="font-mono text-[10px] text-gh-text-muted">Live journal pipeline</span>
      </div>

      <div className="overflow-x-auto">
        {logs.length === 0 ? (
          <div className="py-8 text-center text-gh-text-muted font-sans text-sm">
            Немає логів у журналі
          </div>
        ) : (
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-gh-border bg-gh-bg/30 text-gh-text-muted font-semibold">
                <th className="p-3">Час</th>
                <th className="p-3">Дія</th>
                <th className="p-3">Напрямок</th>
                <th className="p-3">Модель ICT</th>
                <th className="p-3">Ціна</th>
                <th className="p-3">Якість</th>
                <th className="p-3 min-w-[240px]">Аналіз / Причина</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gh-border/50">
              {logs.map((log) => (
                <tr key={log.id || Math.random()} className="hover:bg-gh-bg/40 transition-colors">
                  <td className="p-3 text-gh-text-muted whitespace-nowrap">{formatTime(log.time)}</td>
                  <td className="p-3 whitespace-nowrap">{getActionBadge(log.action)}</td>
                  <td className="p-3 whitespace-nowrap">
                    <span className={getSideColor(log.side)}>{log.side}</span>
                  </td>
                  <td className="p-3 whitespace-nowrap text-gh-text-main capitalize">{formatSetup(log.setup_type)}</td>
                  <td className="p-3 whitespace-nowrap font-semibold text-white">${log.current_price?.toFixed(4) || "-"}</td>
                  <td className="p-3 whitespace-nowrap">
                    <span className={`font-semibold ${
                      log.quality >= 80 ? "text-gh-green-text" : log.quality >= 70 ? "text-amber-400" : "text-gh-text-muted"
                    }`}>
                      {log.quality}%
                    </span>
                  </td>
                  <td className="p-3 text-gh-text-muted font-sans leading-relaxed">{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
