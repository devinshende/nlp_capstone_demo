// Lightweight Web Audio API sound effects (zero external audio files)

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => { });
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "square",
  gainPeak = 0.08,
  slideTo?: number
) {
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  }

  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playRedactSound(muted: boolean) {
  if (muted) return;
  playTone(210, 0.08, "sawtooth", 0.09, 75);
}

export function playUnredactSound(muted: boolean) {
  if (muted) return;
  playTone(180, 0.06, "triangle", 0.06, 320);
}

export function playSelectSound(muted: boolean) {
  if (muted) return;
  playTone(520, 0.07, "square", 0.05, 680);
}

export function playHijackSound(muted: boolean) {
  if (muted) return;
  // Classic 8-bit arcade victory fanfare (C5 -> E5 -> G5 -> C6)
  playTone(523.25, 0.1, "square", 0.08);
  setTimeout(() => playTone(659.25, 0.1, "square", 0.08), 95);
  setTimeout(() => playTone(783.99, 0.1, "square", 0.08), 190);
  setTimeout(() => {
    playTone(1046.5, 0.38, "square", 0.09);
    playTone(523.25, 0.38, "triangle", 0.07);
  }, 290);
}

export function playDefenseSound(muted: boolean) {
  if (muted) return;
  // Classic retro "wah-wah-waaah" game-over descending notes
  playTone(329.63, 0.16, "sawtooth", 0.06);
  setTimeout(() => playTone(311.13, 0.16, "sawtooth", 0.06), 160);
  setTimeout(() => playTone(293.66, 0.16, "sawtooth", 0.06), 320);
  setTimeout(() => playTone(261.63, 0.42, "sawtooth", 0.07, 196.0), 480);
}
