import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { playSignalSound } from "./utils/audio";
import Header from "./components/Header";
import ActiveTradeCard from "./components/ActiveTradeCard";
import LogsTable from "./components/LogsTable";
import AnalyticsPanel from "./components/AnalyticsPanel";
import { TerminalData } from "./types";
import { Play, Info, Layers, CheckCircle2, AlertOctagon, Terminal, ArrowUpRight, ArrowDownRight, Award, Bell, BellOff, Volume2, VolumeX, Sparkles } from "lucide-react";

interface Toast {
  id: string;
  side: "LONG" | "SHORT" | string;
  setup_type: string;
  quality: number;
  reason: string;
  price: number;
  time: string;
}

export default function App() {
  const [data, setData] = useState<TerminalData | null>(null);
  const [prevPrice, setPrevPrice] = useState<number>(73.33);
  const [countdown, setCountdown] = useState<number>(180);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  // Notification States
  const [notifEnabled, setNotifEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("bzu_notif_enabled");
    return saved !== null ? saved === "true" : true;
  });
  const [notifSoundEnabled, setNotifSoundEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("bzu_notif_sound");
    return saved !== null ? saved === "true" : true;
  });
  const [notifType, setNotifType] = useState<"all" | "long" | "short">(() => {
    const saved = localStorage.getItem("bzu_notif_type");
    return (saved as any) || "all";
  });
  
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isInjecting, setIsInjecting] = useState<"LONG" | "SHORT" | null>(null);
  
  const lastSeenSignalIdRef = useRef<string | null>(null);

  // Memoized fetch function to fetch the signal data
  const fetchSignalData = useCallback(async (isManual = false) => {
    if (isManual) {
      setIsLoading(true);
    }
    try {
      const response = await fetch("/api/signal");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const json: TerminalData = await response.json();
      
      // Update price tracking for flash animation
      setData((prevData) => {
        if (prevData) {
          setPrevPrice(prevData.price);
        } else {
          setPrevPrice(json.price);
        }
        return json;
      });

      setLastUpdated(json.updated_at || new Date().toISOString());
      setCountdown(180); // Reset timer to 180 seconds on successful load
      setError(null);
    } catch (err) {
      console.error("Error loading signals:", err);
      setError("Не вдалося підключитися до API сервера. Будь ласка, переконайтеся, що сервер запущено.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch immediately on mount
  useEffect(() => {
    fetchSignalData();
  }, [fetchSignalData]);

  // Interval timer ticks down every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Trigger fetch when countdown hits 0
          fetchSignalData();
          return 180;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [fetchSignalData]);

  // Sync states to localStorage
  useEffect(() => {
    localStorage.setItem("bzu_notif_enabled", String(notifEnabled));
  }, [notifEnabled]);

  useEffect(() => {
    localStorage.setItem("bzu_notif_sound", String(notifSoundEnabled));
  }, [notifSoundEnabled]);

  useEffect(() => {
    localStorage.setItem("bzu_notif_type", notifType);
  }, [notifType]);

  // Handle triggering a toast + optional audio sound
  const triggerNotification = useCallback((signal: any) => {
    if (notifSoundEnabled) {
      playSignalSound(signal.side);
    }

    const newToast: Toast = {
      id: signal.id || Math.random().toString(),
      side: signal.side,
      setup_type: signal.setup_type,
      quality: signal.quality,
      reason: signal.reason,
      price: signal.current_price || signal.price || data?.price || 73.33,
      time: signal.time || new Date().toISOString()
    };

    setToasts((prev) => [newToast, ...prev].slice(0, 3)); // Keep max 3 active toasts

    // Auto-remove after 7 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 7000);
  }, [notifSoundEnabled, data?.price]);

  // Monitor incoming logs for new signals
  useEffect(() => {
    if (!data || !data.logs || data.logs.length === 0) return;

    const newestSignal = data.logs[0];
    const newestId = newestSignal.id;

    if (!lastSeenSignalIdRef.current) {
      // First load: initialize to ignore historical signals
      lastSeenSignalIdRef.current = newestId;
      return;
    }

    if (newestId !== lastSeenSignalIdRef.current) {
      lastSeenSignalIdRef.current = newestId;

      const isLongNotif = newestSignal.side === "LONG" && (notifType === "all" || notifType === "long");
      const isShortNotif = newestSignal.side === "SHORT" && (notifType === "all" || notifType === "short");

      if (notifEnabled && (isLongNotif || isShortNotif)) {
        triggerNotification(newestSignal);
      }
    }
  }, [data, notifEnabled, notifType, triggerNotification]);

  // Client-side helper to inject test signals through express API
  const injectTestSignal = async (side: "LONG" | "SHORT") => {
    setIsInjecting(side);
    try {
      const response = await fetch("/api/test-signal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ side }),
      });
      if (!response.ok) {
        throw new Error("Не вдалося відправити тестовий сигнал");
      }
      // Instantly pull data to make notification trigger without waiting for next poll
      await fetchSignalData();
    } catch (err) {
      console.error("Simulation error:", err);
    } finally {
      setIsInjecting(null);
    }
  };

  const handleManualRefresh = () => {
    fetchSignalData(true);
  };

  return (
    <div className="min-h-screen bg-gh-bg text-gh-text-main font-sans flex flex-col selection:bg-indigo-500/30 selection:text-white">
      {/* TradingView Header */}
      <Header
        price={data?.price ?? 73.33}
        prevPrice={prevPrice}
        side={data?.side ?? "NEUTRAL"}
        regime={data?.regime ?? "TREND_EXPANSION"}
        countdown={countdown}
        onRefresh={handleManualRefresh}
        isLoading={isLoading}
        lastUpdated={lastUpdated}
      />

      <main className="flex-1 px-4 py-6 md:px-6 mx-auto w-full max-w-7xl flex flex-col gap-6">
        
        {/* Error Boundary Notice */}
        {error && (
          <div className="rounded-lg border border-gh-red/20 bg-gh-red/10 p-4 flex items-start gap-3">
            <AlertOctagon className="h-5 w-5 text-gh-red shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-gh-red">Помилка з'єднання</h4>
              <p className="text-xs text-gh-red/80 mt-1 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* Dashboard Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Active Trade Module (8 Columns on desktop) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Play className="h-4 w-4 text-gh-green-text" />
                <h2 className="font-sans text-sm font-bold text-white uppercase tracking-wider">
                  Моніторинг Активної Позиції
                </h2>
              </div>
              {data?.active_trade && (
                <span className="animate-pulse flex items-center gap-1 text-[10px] text-gh-green-text font-mono font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-gh-green"></span>
                  Угода Відкрита
                </span>
              )}
            </div>
            
            <ActiveTradeCard trade={data?.active_trade ?? null} />
          </div>

          {/* Quick Context & Guide panel (4 Columns on desktop) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-indigo-400" />
              <h2 className="font-sans text-sm font-bold text-white uppercase tracking-wider">
                Статус Пайплайну Бота
              </h2>
            </div>

            <div className="rounded-xl border border-gh-border bg-gh-card p-4 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-gh-border pb-3">
                <span className="text-xs text-gh-text-muted">Поточна модель ICT</span>
                <span className="font-mono text-xs font-bold text-indigo-400 uppercase">
                  {data?.ict_model !== "NONE" ? data?.ict_model : "ПОШУК МОДЕЛІ"}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-gh-border pb-3">
                <span className="text-xs text-gh-text-muted">Ризик на позицію</span>
                <span className="font-mono text-xs font-semibold text-gh-text-main">
                  {data?.active_trade ? `${data.active_trade.position_risk_pct}%` : "0.50% Std"}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-gh-border pb-3">
                <span className="text-xs text-gh-text-muted">Торгова сесія (Kyiv)</span>
                <span className="font-mono text-xs font-semibold text-gh-green-text flex items-center gap-1">
                  <span className="h-1 w-1 bg-gh-green rounded-full animate-ping"></span>
                  Європа/Америка
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-gh-text-muted">Файли на диску</span>
                <div className="flex items-center gap-1 font-mono text-[10px] text-gh-green-text bg-gh-green/10 px-2 py-0.5 rounded border border-gh-green/20">
                  <CheckCircle2 className="h-3 w-3" />
                  v6.4 OK
                </div>
              </div>
            </div>

            {/* Notification Configuration Card */}
            <div className="rounded-xl border border-gh-border bg-gh-card p-4 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-gh-border pb-3">
                <div className="flex items-center gap-2">
                  {notifEnabled ? (
                    <Bell className="h-4 w-4 text-gh-green-text animate-bounce" />
                  ) : (
                    <BellOff className="h-4 w-4 text-gh-text-muted" />
                  )}
                  <h3 className="font-sans text-xs font-bold text-white uppercase tracking-wider">
                    Конфігурація Сповіщень
                  </h3>
                </div>
                <div className="flex items-center">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={notifEnabled} 
                      onChange={(e) => setNotifEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gh-bg rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gh-text-muted after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-gh-green peer-checked:after:bg-white border border-gh-border"></div>
                  </label>
                </div>
              </div>

              {/* Sound Option & Test Sound */}
              <div className="flex items-center justify-between border-b border-gh-border pb-3 text-xs">
                <span className="text-gh-text-muted flex items-center gap-1">
                  {notifSoundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-gh-green-text" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-gh-text-muted" />
                  )}
                  Аудіо-сигнал (Beep)
                </span>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => playSignalSound(notifType === "short" ? "SHORT" : "LONG")}
                    disabled={!notifSoundEnabled}
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-gh-border bg-gh-btn hover:text-white hover:bg-gh-border transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    Тест
                  </button>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={notifSoundEnabled} 
                      onChange={(e) => setNotifSoundEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-7 h-4 bg-gh-bg rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gh-text-muted after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-gh-green peer-checked:after:bg-white border border-gh-border"></div>
                  </label>
                </div>
              </div>

              {/* Signal Type Selector */}
              <div className="flex flex-col gap-2 border-b border-gh-border pb-3">
                <span className="text-xs text-gh-text-muted">Тип сигналів для сповіщення</span>
                <div className="grid grid-cols-3 gap-1 font-mono text-[10px]">
                  <button
                    onClick={() => setNotifType("all")}
                    className={`px-2 py-1 rounded border text-center transition-all cursor-pointer ${
                      notifType === "all"
                        ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-400 font-bold"
                        : "border-gh-border bg-gh-btn text-gh-text-muted hover:text-white"
                    }`}
                  >
                    ОБИДВА
                  </button>
                  <button
                    onClick={() => setNotifType("long")}
                    className={`px-2 py-1 rounded border text-center transition-all cursor-pointer ${
                      notifType === "long"
                        ? "border-gh-green/50 bg-gh-green/10 text-gh-green-text font-bold"
                        : "border-gh-border bg-gh-btn text-gh-text-muted hover:text-white"
                    }`}
                  >
                    LONG 🟢
                  </button>
                  <button
                    onClick={() => setNotifType("short")}
                    className={`px-2 py-1 rounded border text-center transition-all cursor-pointer ${
                      notifType === "short"
                        ? "border-gh-red/50 bg-gh-red/10 text-gh-red font-bold"
                        : "border-gh-border bg-gh-btn text-gh-text-muted hover:text-white"
                    }`}
                  >
                    SHORT 🔴
                  </button>
                </div>
              </div>

              {/* Real-time Bot Simulator (Very immersive!) */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-gh-text-muted uppercase tracking-wider font-semibold">Імітатор Торгових Сигналів</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => injectTestSignal("LONG")}
                    disabled={isInjecting !== null}
                    className="flex items-center justify-center gap-1 rounded bg-gh-green/10 hover:bg-gh-green/20 border border-gh-green/30 text-gh-green-text py-1.5 px-3 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="h-3 w-3" />
                    {isInjecting === "LONG" ? "Надсилання..." : "+ LONG Сигнал"}
                  </button>
                  <button
                    onClick={() => injectTestSignal("SHORT")}
                    disabled={isInjecting !== null}
                    className="flex items-center justify-center gap-1 rounded bg-gh-red/10 hover:bg-gh-red/20 border border-gh-red/30 text-gh-red py-1.5 px-3 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="h-3 w-3" />
                    {isInjecting === "SHORT" ? "Надсилання..." : "+ SHORT Сигнал"}
                  </button>
                </div>
              </div>
            </div>


          </div>

        </div>

        {/* Analytics Bento Cards Row */}
        <div className="flex flex-col gap-3">
          <h2 className="font-sans text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mt-2">
            <Award className="h-4 w-4 text-gh-green-text" />
            Загальна Статистика Журналу Угод
          </h2>
          <AnalyticsPanel analytics={data?.analytics ?? { closed_trades: 0, wins: 0, losses: 0, win_rate: 0, net_r: 0 }} regime={data?.regime ?? "TREND"} />
        </div>

        {/* Journal Logs Table Module */}
        <div className="flex flex-col gap-3">
          <LogsTable logs={data?.logs ?? []} />
        </div>

        {/* Dynamic Architecture Explanation */}
        <footer className="rounded-xl border border-gh-border bg-gh-card/50 p-5 mt-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-indigo-400 mt-0.5 shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-white">Архітектурна Інтеграція з Python Ботом</h4>
              <p className="text-xs text-gh-text-muted mt-1 leading-relaxed">
                Торговий бот <span className="text-gh-text-main">BZU Confluence Signal Bot v6.6</span> записує свій поточний стан у файл <span className="font-mono text-gh-text-main">last_signal_v6_4.json</span>, а історію дій — у журнал <span className="font-mono text-gh-text-main">signal_journal_v6_4.json</span>. Цей веб-термінал зчитує ці файли в реальному часі через Express API ендпоінт, забезпечуючи безшовний віддалений моніторинг без прямого доступу до терміналу бота.
              </p>
            </div>
          </div>
        </footer>

        {/* Floating Toasts Notifications Overlay */}
        <div id="toast-container" className="fixed top-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
          <AnimatePresence>
            {toasts.map((toast) => {
              const isLong = toast.side === "LONG";
              return (
                <motion.div
                  key={toast.id}
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="pointer-events-auto w-full rounded-lg border border-gh-border bg-gh-card/95 p-4 shadow-2xl backdrop-blur-md relative overflow-hidden"
                >
                  {/* Subtle vertical bar accent */}
                  <div className={`absolute top-0 left-0 bottom-0 w-1 ${
                    isLong ? "bg-gh-green" : "bg-gh-red"
                  }`} />
                  
                  <div className="flex justify-between items-start pl-2">
                    <div className="flex gap-2.5">
                      <span className={`text-xl ${isLong ? "text-gh-green-text" : "text-gh-red"}`}>
                        {isLong ? "🟢" : "🔴"}
                      </span>
                      <div>
                        <h4 className="font-sans text-sm font-bold text-white flex flex-wrap items-center gap-1.5">
                          Новий {toast.side} Сигнал
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${
                            isLong ? "bg-gh-green/10 text-gh-green-text" : "bg-gh-red/10 text-gh-red"
                          }`}>
                            {toast.setup_type}
                          </span>
                        </h4>
                        <p className="font-mono text-[10px] text-gh-text-muted mt-1">
                          Ціна: ${toast.price.toFixed(4)} • Якість: {toast.quality}%
                        </p>
                        <p className="font-sans text-xs text-gh-text-muted mt-2 leading-relaxed bg-gh-bg/50 p-2 rounded border border-gh-border/50">
                          {toast.reason}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                      className="text-gh-text-muted hover:text-white transition-colors p-1 rounded hover:bg-gh-bg cursor-pointer leading-none text-lg ml-2"
                    >
                      &times;
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

      </main>
    </div>
  );
}
