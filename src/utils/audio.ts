/**
 * High-fidelity Web Audio API synthesizer for trading terminal alerts.
 * Generates custom, clean waveforms dynamically without requiring static sound file assets.
 */

export function playSignalSound(side: "LONG" | "SHORT" | "NEUTRAL" | string) {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    
    const ctx = new AudioContextClass();
    
    // Resume context if suspended (browser security policy)
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    if (side === "LONG") {
      // Pleasant dual-tone ascending beep for Buy/Long signals
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc1.type = "sine";
      osc2.type = "sine";
      
      gainNode.gain.setValueAtTime(0.0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      
      // First tone (C5 = 523.25 Hz)
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15); // Slide to E5
      
      // Second tone starts slightly later (G5 = 783.99 Hz)
      osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.12);
      osc2.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.35); // Slide to G5
      
      osc1.start(ctx.currentTime);
      osc1.stop(ctx.currentTime + 0.22);
      
      osc2.start(ctx.currentTime + 0.12);
      osc2.stop(ctx.currentTime + 0.45);
      
    } else if (side === "SHORT") {
      // Alert descending double-pulse triangle tone for Sell/Short signals
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.type = "triangle";
      
      gainNode.gain.setValueAtTime(0.0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      
      // Pitch drop from G4 (392.00 Hz) to D4 (293.66 Hz)
      osc.frequency.setValueAtTime(392.00, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(293.66, ctx.currentTime + 0.4);
      
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
      
    } else {
      // Light, high-pitched informational blip for neutral updates
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.type = "sine";
      
      gainNode.gain.setValueAtTime(0.0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      
      osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
      
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.25);
    }
  } catch (err) {
    console.warn("AudioContext failed to execute:", err);
  }
}
