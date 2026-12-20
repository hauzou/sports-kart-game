(function () {
  'use strict';

  let ctx = null;
  let muted = false;
  let engineOsc = null;
  let engineSubOsc = null;
  let engineFilter = null;
  let engineGain = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
      } catch (e) {
        return null;
      }
    }
    return ctx;
  }

  function unlock() {
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      try {
        c.resume();
      } catch (e) {
        // Ignore audio resume errors on restricted browsers
      }
    }
  }

  function isMuted() {
    return muted;
  }

  function setMuted(val) {
    muted = !!val;
    if (engineGain && ctx) {
      try {
        engineGain.gain.setTargetAtTime(muted ? 0 : 0.035, ctx.currentTime, 0.04);
      } catch (e) {
        // Ignore
      }
    }
  }

  function playTone(freq, endFreq, duration, type, volume, delay) {
    if (muted) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;
    const t0 = c.currentTime + (delay || 0);
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(volume || 0.12, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    } catch (e) {
      // Safe no-op
    }
  }

  function startEngine() {
    const c = ensureContext();
    if (!c) return;
    unlock();
    if (engineOsc) return;
    try {
      engineOsc = c.createOscillator();
      engineSubOsc = c.createOscillator();
      engineFilter = c.createBiquadFilter();
      engineGain = c.createGain();

      engineOsc.type = 'sawtooth';
      engineSubOsc.type = 'triangle';
      engineOsc.frequency.setValueAtTime(62, c.currentTime);
      engineSubOsc.frequency.setValueAtTime(31, c.currentTime);

      engineFilter.type = 'lowpass';
      engineFilter.frequency.setValueAtTime(220, c.currentTime);
      engineFilter.Q.setValueAtTime(2.0, c.currentTime);

      engineGain.gain.setValueAtTime(0.0001, c.currentTime);

      engineOsc.connect(engineFilter);
      engineSubOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(c.destination);

      engineOsc.start();
      engineSubOsc.start();
    } catch (e) {
      stopEngine();
    }
  }

  function updateEngine(speedRatio, boosting, starActive) {
    if (!ctx || !engineOsc || !engineGain || !engineFilter) return;
    const now = ctx.currentTime;
    const clamped = Math.max(0, Math.min(1.5, speedRatio || 0));
    const boostPitch = boosting ? 28 : 0;
    const starPitch = starActive ? 18 : 0;
    const baseFreq = 58 + clamped * 115 + boostPitch + starPitch;
    const targetVol = muted ? 0 : (0.022 + Math.min(1, clamped) * 0.032 + (boosting ? 0.012 : 0));
    try {
      engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.06);
      engineSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.06);
      engineFilter.frequency.setTargetAtTime(210 + clamped * 680 + (boosting ? 420 : 0), now, 0.06);
      engineGain.gain.setTargetAtTime(targetVol, now, 0.06);
    } catch (e) {
      // Safe no-op
    }
  }

  function stopEngine() {
    try {
      if (engineOsc) {
        engineOsc.stop();
        engineOsc.disconnect();
      }
      if (engineSubOsc) {
        engineSubOsc.stop();
        engineSubOsc.disconnect();
      }
      if (engineFilter) engineFilter.disconnect();
      if (engineGain) engineGain.disconnect();
    } catch (e) {
      // Ignore cleanup errors
    }
    engineOsc = null;
    engineSubOsc = null;
    engineFilter = null;
    engineGain = null;
  }

  function playClick() {
    unlock();
    playTone(540, 760, 0.07, 'triangle', 0.12);
  }

  function playRev() {
    unlock();
    playTone(90, 290, 0.24, 'sawtooth', 0.08, 0);
    playTone(290, 150, 0.18, 'sawtooth', 0.06, 0.22);
    playTone(150, 340, 0.26, 'sawtooth', 0.08, 0.36);
    playTone(340, 110, 0.28, 'triangle', 0.06, 0.6);
  }

  function playCountdown(isGo) {
    unlock();
    if (isGo) {
      playTone(523.25, 523.25, 0.18, 'square', 0.08, 0);
      playTone(659.25, 659.25, 0.18, 'square', 0.08, 0.05);
      playTone(1046.5, 1046.5, 0.42, 'triangle', 0.15, 0.08);
    } else {
      playTone(440, 420, 0.22, 'triangle', 0.14, 0);
    }
  }

  function playCoin() {
    playTone(987.77, 987.77, 0.08, 'sine', 0.12, 0);
    playTone(1318.51, 1318.51, 0.18, 'sine', 0.12, 0.07);
  }

  function playDash() {
    playTone(220, 880, 0.26, 'sawtooth', 0.09, 0);
    playTone(440, 1180, 0.3, 'triangle', 0.09, 0.04);
  }

  function playItemTick() {
    playTone(680 + Math.random() * 260, 520, 0.05, 'triangle', 0.07);
  }

  function playItemGet() {
    playTone(523.25, 523.25, 0.09, 'triangle', 0.13, 0);
    playTone(659.25, 659.25, 0.09, 'triangle', 0.13, 0.08);
    playTone(783.99, 783.99, 0.09, 'triangle', 0.13, 0.16);
    playTone(1046.5, 1046.5, 0.24, 'triangle', 0.15, 0.24);
  }

  function playRocket() {
    playTone(740, 220, 0.28, 'sawtooth', 0.09, 0);
    playTone(1200, 480, 0.2, 'triangle', 0.08, 0.02);
  }

  function playBananaDrop() {
    playTone(420, 190, 0.16, 'sine', 0.12, 0);
  }

  function playSpinOut() {
    playTone(560, 240, 0.14, 'sawtooth', 0.09, 0);
    playTone(420, 180, 0.14, 'sawtooth', 0.09, 0.14);
    playTone(320, 140, 0.22, 'sawtooth', 0.08, 0.28);
  }

  function playBump() {
    playTone(150, 55, 0.14, 'square', 0.11, 0);
  }

  function playStarNote(step) {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25];
    const freq = notes[Math.abs(step || 0) % notes.length];
    playTone(freq, freq * 1.02, 0.11, 'square', 0.055, 0);
  }

  function playLap(isFinal) {
    if (isFinal) {
      playTone(587.33, 587.33, 0.11, 'triangle', 0.14, 0);
      playTone(739.99, 739.99, 0.11, 'triangle', 0.14, 0.1);
      playTone(880.0, 880.0, 0.11, 'triangle', 0.14, 0.2);
      playTone(1174.66, 1174.66, 0.32, 'triangle', 0.16, 0.3);
    } else {
      playTone(523.25, 523.25, 0.11, 'triangle', 0.13, 0);
      playTone(659.25, 659.25, 0.11, 'triangle', 0.13, 0.1);
      playTone(783.99, 783.99, 0.24, 'triangle', 0.13, 0.2);
    }
  }

  function playFinish(rank) {
    stopEngine();
    if (rank === 1) {
      const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
      const times = [0, 0.1, 0.2, 0.3, 0.46, 0.56, 0.68];
      const durs = [0.1, 0.1, 0.1, 0.15, 0.09, 0.11, 0.55];
      for (let i = 0; i < seq.length; i++) {
        playTone(seq[i], seq[i], durs[i], 'triangle', 0.15, times[i]);
      }
    } else if (rank <= 3) {
      const seq = [440, 554.37, 659.25, 880];
      for (let i = 0; i < seq.length; i++) {
        playTone(seq[i], seq[i], i === 3 ? 0.45 : 0.12, 'triangle', 0.13, i * 0.12);
      }
    } else {
      const seq = [392, 440, 523.25];
      for (let i = 0; i < seq.length; i++) {
        playTone(seq[i], seq[i], i === 2 ? 0.4 : 0.14, 'triangle', 0.12, i * 0.14);
      }
    }
  }

  function playEvolve(stage) {
    unlock();
    const isLegend = (stage || 2) >= 3;
    const arp = isLegend
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
      : [440, 554.37, 659.25, 880, 1108.73];
    for (let i = 0; i < arp.length; i++) {
      playTone(arp[i], arp[i] * 1.03, 0.14, 'triangle', 0.12, i * 0.075);
    }
    const baseDelay = arp.length * 0.075;
    playTone(isLegend ? 1046.5 : 880, isLegend ? 1046.5 : 880, 0.55, 'sawtooth', 0.055, baseDelay);
    playTone(isLegend ? 1318.51 : 1108.73, isLegend ? 1318.51 : 1108.73, 0.55, 'triangle', 0.13, baseDelay);
    playTone(isLegend ? 1567.98 : 1318.51, isLegend ? 1567.98 : 1318.51, 0.65, 'sine', 0.12, baseDelay + 0.03);
  }

  window.SoundManager = {
    unlock,
    isMuted,
    setMuted,
    startEngine,
    updateEngine,
    stopEngine,
    playClick,
    playRev,
    playCountdown,
    playCoin,
    playDash,
    playItemTick,
    playItemGet,
    playRocket,
    playBananaDrop,
    playSpinOut,
    playBump,
    playStarNote,
    playLap,
    playFinish,
    playEvolve
  };
})();
