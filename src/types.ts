export interface SignalLog {
  id: string;
  time: string;
  action: string;
  side: string;
  setup_type: string;
  quality: number;
  reason: string;
  current_price: number;
}

export interface ActiveTrade {
  id: string;
  side: "LONG" | "SHORT" | "NEUTRAL";
  setup_type: string;
  setup_family: string;
  opened_at: string;
  entry: number;
  stop_initial: number;
  stop_current: number;
  tp1: number;
  tp2: number;
  tp3: number;
  quality: number;
  position_risk_pct: number;
  best_price: number;
  worst_price: number;
  current_price: number;
  pnl_pct: number;
  thesis?: string;
  notes?: string[];
  tp1_stop_locked?: boolean;
  tp1_hit?: boolean;
  tp2_hit?: boolean;
}

export interface Analytics {
  closed_trades: number;
  wins: number;
  losses: number;
  win_rate: number;
  net_r: number;
  expectancy_r?: number;
}

export interface TerminalData {
  price: number;
  side: "LONG" | "SHORT" | "NEUTRAL";
  ict_model: string;
  pnl: number;
  logs: SignalLog[];
  active_trade: ActiveTrade | null;
  analytics: Analytics;
  regime: string;
  updated_at: string;
}
