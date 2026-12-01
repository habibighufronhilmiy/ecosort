'use client';

let sharedAudioCtx: AudioContext | null = null;
let muted = false;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

async function getRunningAudioContext(): Promise<AudioContext | null> {
  if (muted) return null;
  const AudioCtx = getAudioContextConstructor();
  if (!AudioCtx) return null;

  try {
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      await sharedAudioCtx.resume().catch(() => undefined);
    }
    return sharedAudioCtx.state === 'running' ? sharedAudioCtx : null;
  } catch {
    return null;
  }
}

export function isUiSoundMuted(): boolean {
  return muted;
}

export function setUiSoundMuted(nextMuted: boolean): void {
  muted = nextMuted;
}

/** Play a subtle, soft tactile tap sound for button and navigation presses. */
export async function playTapSound(): Promise<void> {
  const ctx = await getRunningAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.032);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.038);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.042);
  } catch {
    // Ignore transient Web Audio scheduling errors.
  }
}

/** Play a cute bubbly party-popper "pop!" and bright glockenspiel sparkle chime. */
export async function playCelebrationSound(): Promise<boolean> {
  const ctx = await getRunningAudioContext();
  if (!ctx) return false;

  try {
    const now = ctx.currentTime;

    // 1. Cute bouncy "pop!" bubble sweep (680Hz -> 190Hz).
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(680, now);
    popOsc.frequency.exponentialRampToValueAtTime(190, now + 0.065);
    popGain.gain.setValueAtTime(0.13, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.075);

    // 2. Soft crisp paper flutter (high-frequency sparkle).
    const bufferSize = Math.floor(ctx.sampleRate * 0.06);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      channelData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(2800, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.06, now + 0.01);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    noise.connect(highpass);
    highpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now + 0.01);

    // 3. Playful high glockenspiel sparkle arpeggio (C6 -> E6 -> G6 -> C7).
    const notes = [1046.5, 1318.51, 1567.98, 2093.0];
    notes.forEach((freq, idx) => {
      const start = now + 0.07 + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(idx === notes.length - 1 ? 0.09 : 0.07, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        start + (idx === notes.length - 1 ? 0.42 : 0.24)
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });

    return true;
  } catch {
    return false;
  }
}
