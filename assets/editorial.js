(() => {
  'use strict';

  const menu = document.querySelector('[data-menu]');
  if (menu) {
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', event => {
      if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
    });
    document.addEventListener('focusin', event => {
      if (!menu.contains(event.target)) menu.open = false;
    });
  }

  const root = document.documentElement;
  const tone = document.querySelector('[data-tone-toggle]');
  const updateTone = () => {
    const night = root.dataset.tone === 'night';
    tone.setAttribute('aria-pressed', String(night));
    tone.title = night ? 'Switch to light mode' : 'Switch to dark mode';
  };

  updateTone();
  tone.addEventListener('click', () => {
    root.dataset.tone = root.dataset.tone === 'night' ? 'paper' : 'night';
    try {
      localStorage.setItem('aditya-site-tone', root.dataset.tone);
    } catch (error) {}
    updateTone();
    window.dispatchEvent(new Event('aditya:tonechange'));
  });

  const filters = document.querySelector('[data-filters]');
  if (filters) {
    const buttons = filters.querySelectorAll('[data-filter]');
    const entries = document.querySelectorAll('[data-format]');
    const resultCount = filters.querySelector('[data-result-count]');
    filters.addEventListener('click', event => {
      const selected = event.target.closest('[data-filter]');
      if (!selected) return;
      const format = selected.dataset.filter;
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button === selected));
      }
      let count = 0;
      for (const entry of entries) {
        entry.hidden = Boolean(format && entry.dataset.format !== format);
        if (!entry.hidden) count++;
      }
      resultCount.textContent = count + (count === 1 ? ' piece' : ' pieces');
    });
  }

  // Both controls share a single soundscape, created on the first play.
  const soundButtons = document.querySelectorAll('[data-audio-toggle]');
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    for (const button of soundButtons) button.hidden = true;
    return;
  }
  let audioCtx;
  let masterGain;
  let suspendTimer;

  function initAudio() {
    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(audioCtx.destination);

    // Gentle filtered noise surf
    const bufferSize = audioCtx.sampleRate * 4;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
    }

    const surf = audioCtx.createBufferSource();
    surf.buffer = noiseBuffer;
    surf.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = 0.083;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 170;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const surfGain = audioCtx.createGain();
    surfGain.gain.value = 0.55;

    surf.connect(filter);
    filter.connect(surfGain);
    surfGain.connect(masterGain);

    // Soft harmonic fifth drone (A2 + E3)
    const oscA = audioCtx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 110;
    const gainA = audioCtx.createGain();
    gainA.gain.value = 0.032;
    oscA.connect(gainA);
    gainA.connect(masterGain);

    const oscE = audioCtx.createOscillator();
    oscE.type = 'sine';
    oscE.frequency.value = 164.81;
    const gainE = audioCtx.createGain();
    gainE.gain.value = 0.018;
    oscE.connect(gainE);
    gainE.connect(masterGain);

    surf.start();
    lfo.start();
    oscA.start();
    oscE.start();
  }

  function setAudioState(playing) {
    for (const button of soundButtons) {
      button.setAttribute('aria-pressed', String(playing));
      button.title = playing ? 'Pause ambient coastal sound' : 'Play ambient coastal sound';
      const label = button.querySelector('[data-play-label]');
      if (label) label.textContent = playing ? 'Pause' : 'Play';
    }
  }

  async function toggleAudio(event) {
    clearTimeout(suspendTimer);
    const play = event.currentTarget.getAttribute('aria-pressed') !== 'true';
    try {
      if (!audioCtx) initAudio();
      if (play) await audioCtx.resume();
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(play ? 0.32 : 0.0001, now, play ? 0.45 : 0.18);
      if (!play) suspendTimer = setTimeout(() => audioCtx.suspend(), 1200);
      setAudioState(play);
    } catch (error) {
      setAudioState(false);
      for (const button of soundButtons) button.title = 'Ambient audio unavailable';
    }
  }

  for (const button of soundButtons) button.addEventListener('click', toggleAudio);

  window.addEventListener('pagehide', () => {
    clearTimeout(suspendTimer);
    if (audioCtx) audioCtx.suspend();
    setAudioState(false);
  });
})();
