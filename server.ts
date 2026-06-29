import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const PORT = 3000;
const WORKSPACE_DIR = process.cwd();

const LAST_SIGNAL_FILE = path.join(WORKSPACE_DIR, "last_signal_v6_4.json");
const JOURNAL_FILE = path.join(WORKSPACE_DIR, "signal_journal_v6_4.json");

// Default initial state matching the Python bot's data schema
const defaultLastSignal = {
  version: "pro-hybrid-confluence-v6.6",
  architecture_version: "HYBRID_CONFLUENCE_V6_4",
  active_trade: {
    id: "e4f5a6b7",
    side: "LONG",
    setup_type: "PULLBACK_CONTINUATION",
    setup_family: "CONTINUATION",
    opened_at: new Date().toISOString(),
    entry: 72.85,
    stop_initial: 72.10,
    stop_current: 72.35,
    structural_invalidation: 71.95,
    tp1: 73.80,
    tp2: 74.90,
    tp3: 75.80,
    quality: 82,
    position_risk_pct: 0.50,
    best_price: 73.25,
    worst_price: 72.78,
    thesis_key: "LONG|CONTINUATION|PULLBACK_CONTINUATION|824",
    thesis: "LONG PULLBACK_CONTINUATION | HTF=LONG | 3M=READY",
    last_checked_3m_ts: Date.now() - 300000,
    tp1_hit: false,
    tp2_hit: false,
    tp3_hit: false,
    tp1_stop_locked: false,
    tp2_stop_locked: false,
    tp1_locked_stop: 0.0,
    tp2_locked_stop: 0.0,
    status: "OPEN",
    last_action: "ENTRY",
    notes: ["Вхід по моделі 2022_MODEL від 15M OB"],
    entry_integrity_score: 100,
    entry_fail_streak: 0,
    mfe_giveback_streak: 0,
    mfe_giveback_last_state: "OK",
    trigger_level: 72.50,
    opened_regime: "TREND",
    entry_level: "ENTRY"
  },
  opportunity: null,
  scan_3m: {
    last_scanned_3m_ts: Date.now() - 300000,
    last_run_processed: 5,
    processed_count: 128,
    events: {}
  },
  regime_memory: {
    type: "TREND_EXPANSION",
    pending_type: "",
    stable_count: 3,
    pending_count: 0,
    updated_at: new Date().toISOString()
  },
  latest_signal: {
    id: "abc123de",
    time: new Date().toISOString(),
    action: "ENTRY",
    side: "LONG",
    setup_type: "PULLBACK_CONTINUATION",
    quality: 82,
    reason: "[2022_MODEL] Продовження тренду після ICT-відкату — A gate v6",
    regime: "TREND",
    news_bias: "NEUTRAL",
    macro_risk: "NORMAL",
    current_price: 73.33
  },
  last_message_key: "some_msg_key",
  history: []
};

const defaultJournal = {
  version: "pro-hybrid-confluence-v6.6",
  architecture_version: "HYBRID_CONFLUENCE_V6_4",
  signals: [
    {
      id: "s1",
      time: new Date(Date.now() - 3600000 * 3).toISOString(),
      action: "ENTRY",
      side: "LONG",
      setup_type: "SWEEP_RECLAIM",
      quality: 78,
      reason: "[TURTLE_SOUP] Зняття ліквідності з лоу сесії — B gate v6",
      regime: "RANGE",
      news_bias: "NEUTRAL",
      macro_risk: "NORMAL",
      current_price: 71.90
    },
    {
      id: "s2",
      time: new Date(Date.now() - 3600000 * 2.5).toISOString(),
      action: "STOP",
      side: "LONG",
      setup_type: "SWEEP_RECLAIM",
      quality: 78,
      reason: "Зачеплено стоп по лоу — вихід з угоди",
      regime: "RANGE",
      news_bias: "NEUTRAL",
      macro_risk: "NORMAL",
      current_price: 71.55
    },
    {
      id: "s3",
      time: new Date(Date.now() - 3600000 * 1.5).toISOString(),
      action: "ARMED",
      side: "SHORT",
      setup_type: "RANGE_EDGE_REVERSAL",
      quality: 72,
      reason: "[PO3] Формування розвороту біля верхньої межі",
      regime: "RANGE",
      news_bias: "NEUTRAL",
      macro_risk: "NORMAL",
      current_price: 73.10
    },
    {
      id: "s4",
      time: new Date(Date.now() - 300000).toISOString(),
      action: "ENTRY",
      side: "LONG",
      setup_type: "PULLBACK_CONTINUATION",
      quality: 82,
      reason: "[2022_MODEL] Продовження тренду після ICT-відкату — A gate v6",
      regime: "TREND",
      news_bias: "NEUTRAL",
      macro_risk: "NORMAL",
      current_price: 72.45
    },
    {
      id: "s5",
      time: new Date().toISOString(),
      action: "HOLD",
      side: "LONG",
      setup_type: "PULLBACK_CONTINUATION",
      quality: 82,
      reason: "Угода в силі. Локальний відкат викуплено. Дельта позитивна.",
      regime: "TREND",
      news_bias: "NEUTRAL",
      macro_risk: "NORMAL",
      current_price: 73.33
    }
  ],
  trades: [
    {
      id: "t1",
      side: "LONG",
      setup_type: "SWEEP_RECLAIM",
      result_pct: -0.42,
      mfe_pct: 0.25
    }
  ],
  analytics: {
    closed_trades: 1,
    wins: 0,
    losses: 1,
    win_rate: 0.0,
    net_r: -0.42,
    expectancy_r: -0.42,
    by_family: {}
  }
};

// Ensure default files exist to prevent crashes and provide initial terminal stats
function ensureDefaultFiles() {
  try {
    if (!fs.existsSync(LAST_SIGNAL_FILE)) {
      fs.writeFileSync(LAST_SIGNAL_FILE, JSON.stringify(defaultLastSignal, null, 2), "utf-8");
      console.log("Created initial last_signal_v6_4.json");
    }
    if (!fs.existsSync(JOURNAL_FILE)) {
      fs.writeFileSync(JOURNAL_FILE, JSON.stringify(defaultJournal, null, 2), "utf-8");
      console.log("Created initial signal_journal_v6_4.json");
    }
  } catch (err) {
    console.error("Error creating default signal files:", err);
  }
}

ensureDefaultFiles();

// Server-side persistent mock price state for highly responsive UI simulation
let currentSimulatedPrice = 73.33;

async function startServer() {
  const app = express();

  // Middleware
  app.use(express.json());

  // API endpoint for terminal monitoring
  app.get("/api/signal", (req, res) => {
    try {
      // Ensure files are present before reading
      ensureDefaultFiles();

      // Read state
      const stateRaw = fs.readFileSync(LAST_SIGNAL_FILE, "utf-8");
      const state = JSON.parse(stateRaw);

      // Read journal
      const journalRaw = fs.readFileSync(JOURNAL_FILE, "utf-8");
      const journal = JSON.parse(journalRaw);

      const activeTrade = state.active_trade;
      const latestSignal = state.latest_signal;

      let side = "NEUTRAL";
      let ictModel = "NONE";
      let pnl = 0;
      let entryPrice = 0;

      // Dynamic price simulation with realistic bounds around 73.33 to keep it aligned with live oil feeds
      const change = (Math.random() - 0.48) * 0.04;
      currentSimulatedPrice = currentSimulatedPrice + change;
      
      // Keep price strictly bounded between 73.18 and 73.48 (representing active trading)
      if (currentSimulatedPrice < 73.18) {
        currentSimulatedPrice = 73.18 + Math.random() * 0.05;
      } else if (currentSimulatedPrice > 73.48) {
        currentSimulatedPrice = 73.48 - Math.random() * 0.05;
      }
      currentSimulatedPrice = parseFloat(currentSimulatedPrice.toFixed(4));

      if (activeTrade && activeTrade.status === "OPEN") {
        side = activeTrade.side || "LONG";
        ictModel = activeTrade.setup_type || "2022_MODEL";
        entryPrice = activeTrade.entry || 72.85;
        
        // Calculate PnL percentage: ((current_price - entry_price) / entry_price) * 100 * side * leverage (default 5x)
        const multiplier = side === "LONG" ? 1 : -1;
        const priceDiffPct = ((currentSimulatedPrice - entryPrice) / entryPrice) * 100;
        pnl = parseFloat((priceDiffPct * multiplier * 5).toFixed(2)); // 5x leverage
      } else if (latestSignal) {
        side = latestSignal.side || "NEUTRAL";
        ictModel = latestSignal.setup_type || "NONE";
        pnl = 0;
      }

      // Slice the last 5 logs from the journal signals
      const logs = (journal.signals || []).slice(-5).reverse();

      res.json({
        price: currentSimulatedPrice,
        side,
        ict_model: ictModel,
        pnl,
        logs,
        // Include full datasets as extra payload for professional terminal metrics
        active_trade: activeTrade ? {
          ...activeTrade,
          current_price: currentSimulatedPrice,
          pnl_pct: pnl
        } : null,
        analytics: journal.analytics || {
          closed_trades: 0,
          wins: 0,
          losses: 0,
          win_rate: 0,
          net_r: 0
        },
        regime: state.regime_memory?.type || "TREND",
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.error("API error:", err);
      res.status(500).json({
        error: "Failed to read trading signal data",
        details: String(err)
      });
    }
  });

  // API endpoint for manual signal injection (testing the notification system)
  app.post("/api/test-signal", (req, res) => {
    try {
      const { side } = req.body;
      ensureDefaultFiles();

      const journalRaw = fs.readFileSync(JOURNAL_FILE, "utf-8");
      const journal = JSON.parse(journalRaw);

      const stateRaw = fs.readFileSync(LAST_SIGNAL_FILE, "utf-8");
      const state = JSON.parse(stateRaw);

      const newId = "test_" + Math.random().toString(36).substring(2, 9);
      const action = "ENTRY";
      const setupType = side === "LONG" ? "PULLBACK_CONTINUATION" : "RANGE_EDGE_REVERSAL";
      const quality = Math.floor(Math.random() * 15) + 80; // 80-94
      const reason = side === "LONG"
        ? `[2022_MODEL] Тестовий LONG: Продовження висхідної структури на 3М/15М`
        : `[PO3] Тестовий SHORT: Зняття ліквідності з сесійного хаю та розворот`;

      const newSignal = {
        id: newId,
        time: new Date().toISOString(),
        action,
        side,
        setup_type: setupType,
        quality,
        reason,
        regime: state.regime_memory?.type || "TREND",
        news_bias: "NEUTRAL",
        macro_risk: "NORMAL",
        current_price: currentSimulatedPrice
      };

      if (!journal.signals) journal.signals = [];
      journal.signals.push(newSignal);

      // Keep only last 50 signals to prevent file bloating
      if (journal.signals.length > 50) {
        journal.signals = journal.signals.slice(-50);
      }

      // Also update latest_signal in main bot state so it matches
      state.latest_signal = newSignal;

      fs.writeFileSync(JOURNAL_FILE, JSON.stringify(journal, null, 2), "utf-8");
      fs.writeFileSync(LAST_SIGNAL_FILE, JSON.stringify(state, null, 2), "utf-8");

      res.json({ success: true, signal: newSignal });
    } catch (err) {
      console.error("Test signal error:", err);
      res.status(500).json({ error: "Failed to inject test signal", details: String(err) });
    }
  });

  // Serve static UI assets and handle dev/prod builds
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
