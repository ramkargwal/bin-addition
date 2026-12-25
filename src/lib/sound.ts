let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  startOffsetSec = 0,
  endFrequency?: number
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (endFrequency !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFrequency, now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio scheduling errors in restricted WebViews
  }
}

function triggerHaptic(pattern: number | number[]): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore vibration errors in restricted contexts
  }
}

export function playBitSound(bit: '0' | '1', enabled: boolean): void {
  if (!enabled) return;
  triggerHaptic(10);
  if (bit === '0') {
    playTone(320, 0.065, 'triangle', 0.07, 0, 260);
  } else {
    playTone(540, 0.07, 'triangle', 0.08, 0, 620);
  }
}

export function playBackspaceSound(enabled: boolean): void {
  if (!enabled) return;
  triggerHaptic(8);
  playTone(210, 0.06, 'sine', 0.06, 0, 145);
}

export function playCarrySound(enabled: boolean): void {
  if (!enabled) return;
  triggerHaptic(8);
  playTone(680, 0.045, 'sine', 0.045);
}

export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  triggerHaptic([16, 40, 22]);
  playTone(523.25, 0.14, 'triangle', 0.085, 0);
  playTone(659.25, 0.16, 'triangle', 0.085, 0.08);
  playTone(783.99, 0.28, 'triangle', 0.095, 0.16);
}

export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  triggerHaptic([32, 30, 32]);
  playTone(220, 0.14, 'sawtooth', 0.055, 0, 185);
  playTone(175, 0.2, 'sawtooth', 0.05, 0.1, 145);
}

export function playNewProblemSound(enabled: boolean): void {
  if (!enabled) return;
  triggerHaptic(8);
  playTone(420, 0.06, 'sine', 0.045, 0, 520);
}

export function playQuizCompleteSound(
  percentage: number,
  enabled: boolean
): void {
  if (!enabled) return;
  if (percentage >= 80) {
    triggerHaptic([18, 40, 22, 40, 28]);
    playTone(523.25, 0.14, 'triangle', 0.085, 0);
    playTone(659.25, 0.14, 'triangle', 0.085, 0.09);
    playTone(783.99, 0.16, 'triangle', 0.09, 0.18);
    playTone(1046.5, 0.34, 'triangle', 0.095, 0.27);
  } else if (percentage >= 50) {
    triggerHaptic([14, 35, 18]);
    playTone(440, 0.14, 'triangle', 0.075, 0);
    playTone(554.37, 0.24, 'triangle', 0.08, 0.1);
  } else {
    triggerHaptic(18);
    playTone(349.23, 0.18, 'sine', 0.065, 0, 329.63);
  }
}
