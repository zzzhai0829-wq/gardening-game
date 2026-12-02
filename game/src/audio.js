// Verdant Acres — small synthesized sounds, no audio files. A soft pop
// for planting, a splash for watering, a bright chime for harvest, and a
// little jingle when a day ends. M mutes everything.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, when = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1200;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
  }

  return {
    plant() {
      tone(320, 0.12, "sine", 0.16);
      tone(480, 0.1, "sine", 0.1, 0.05);
    },
    water() {
      noise(0.35, 0.14);
      tone(220, 0.2, "sine", 0.05, 0.05);
    },
    harvest() {
      tone(660, 0.12, "triangle", 0.16);
      tone(880, 0.16, "triangle", 0.16, 0.08);
      tone(1320, 0.2, "triangle", 0.1, 0.16);
    },
    coin() {
      tone(990, 0.08, "square", 0.05);
      tone(1320, 0.12, "square", 0.05, 0.06);
    },
    dayEnd() {
      tone(523, 0.14, "triangle", 0.14);
      tone(659, 0.14, "triangle", 0.14, 0.12);
      tone(784, 0.22, "triangle", 0.14, 0.24);
    },
    error() {
      tone(160, 0.15, "square", 0.07);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
