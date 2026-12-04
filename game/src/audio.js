// audio.js — tiny WebAudio bleeps, synthesised at run time: no sound files,
// no network. Silent until the player first interacts (browser autoplay rule).
export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = AudioContext ? new AudioContext() : null;
    } catch {
      context = null;
    }
    return context;
  }

  function blip(frequency, seconds, type, gainValue) {
    const ctx = ensure();
    if (!ctx || ctx.state === 'suspended') return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(gainValue, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + seconds);
    } catch {
      // Sound is garnish: a failure here must never break the game.
    }
  }

  return {
    unlock() { ensure(); },
    scan() { blip(880, 0.35, 'sine', 0.08); },
    mine() { blip(220, 0.25, 'square', 0.05); },
    discover() { blip(660, 0.2, 'sine', 0.09); setTimeout(() => blip(990, 0.3, 'sine', 0.09), 120); },
    win() { blip(523, 0.25, 'sine', 0.09); setTimeout(() => blip(784, 0.4, 'sine', 0.09), 180); },
  };
}
