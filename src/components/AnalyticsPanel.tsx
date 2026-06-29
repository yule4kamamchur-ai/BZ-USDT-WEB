import React from "react";
import { Analytics } from "../types";
import { Percent, TrendingUp, BarChart2, ShieldAlert, CheckCircle2 } from "lucide-react";

interface AnalyticsPanelProps {
  analytics: Analytics;
  regime: string;
}

export default function AnalyticsPanel({ analytics, regime }: AnalyticsPanelProps) {
  const winRate = analytics.win_rate;
  const expectancy = analytics.expectancy_r || (analytics.closed_trades > 0 ? analytics.net_r / analytics.closed_trades : 0);

  return (
    <div id="analytics-panel" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* Closed Trades */}
      <div className="rounded-xl border border-gh-border bg-gh-card p-4 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-semibold text-gh-text-muted uppercase tracking-wider">Закриті Угоди</span>
          <div className="font-mono text-2xl font-bold text-white mt-1">{analytics.closed_trades}</div>
          <span className="text-[10px] text-gh-text-muted font-sans mt-1 block">
            {analytics.wins} W / {analytics.losses} L
          </span>
        </div>
        <div className="rounded-lg bg-gh-bg p-2 text-indigo-400 ring-1 ring-gh-border">
          <BarChart2 className="h-5 w-5" />
        </div>
      </div>

      {/* Win Rate */}
      <div className="rounded-xl border border-gh-border bg-gh-card p-4 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-semibold text-gh-text-muted uppercase tracking-wider">Відсоток Перемог</span>
          <div className="font-mono text-2xl font-bold text-gh-green-text mt-1">{winRate.toFixed(1)}%</div>
          <div className="w-24 bg-gh-bg h-1 rounded-full mt-2 overflow-hidden">
            <div 
              className="bg-gh-green h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, winRate))}%` }}
            ></div>
          </div>
        </div>
        <div className="rounded-lg bg-gh-bg p-2 text-gh-green-text ring-1 ring-gh-border">
          <Percent className="h-5 w-5" />
        </div>
      </div>

      {/* Cumulative Net R */}
      <div className="rounded-xl border border-gh-border bg-gh-card p-4 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-semibold text-gh-text-muted uppercase tracking-wider">Сумарний Net R</span>
          <div className={`font-mono text-2xl font-bold mt-1 ${
            analytics.net_r >= 0 ? "text-gh-green-text" : "text-gh-red"
          }`}>
            {analytics.net_r >= 0 ? "+" : ""}{analytics.net_r.toFixed(2)}R
          </div>
          <span className="text-[10px] text-gh-text-muted font-sans mt-1 block">
            R-Multiple performance
          </span>
        </div>
        <div className={`rounded-lg p-2 ring-1 ${
          analytics.net_r >= 0 ? "bg-gh-bg text-gh-green-text ring-gh-border" : "bg-gh-bg text-gh-red ring-gh-border"
        }`}>
          <TrendingUp className="h-5 w-5" />
        </div>
      </div>

      {/* Database sync parameters */}
      <div className="rounded-xl border border-gh-border bg-gh-card p-4 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-semibold text-gh-text-muted uppercase tracking-wider">Синхронізація Локальних Файлів</span>
          <div className="flex items-center gap-1.5 mt-1">
            <CheckCircle2 className="h-4 w-4 text-gh-green-text" />
            <span className="font-sans text-xs font-semibold text-gh-green-text">Синхронізовано</span>
          </div>
          <span className="text-[10px] text-gh-text-muted font-mono mt-2 block">
            last_signal_v6_4.json
          </span>
        </div>
        <div className="rounded-lg bg-gh-bg p-2 text-gh-green-text ring-1 ring-gh-border">
          <CheckCircle2 className="h-5 w-5" />
        </div>
      </div>

    </div>
  );
}
