/* Aditya Sarangi — Coastal Sibling Motion, ASCII Field & Audio Engine */
(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isPaperTone = () => document.documentElement.getAttribute('data-tone') === 'paper';

  /* 1. Responsive Header Drawer */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mainNav = document.querySelector('[data-nav]');

  if (menuToggle && mainNav) {
    const setMenuOpen = (open) => {
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      mainNav.classList.toggle('is-open', open);
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mainNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenuOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        menuToggle.getAttribute('aria-expanded') === 'true' &&
        !event.target.closest('[data-header]')
      ) {
        setMenuOpen(false);
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 769px)');
    desktopMedia.addEventListener('change', (event) => {
      if (event.matches) setMenuOpen(false);
    });
  }

  /* 2. Sibling Palette Tone Switch (Nocturnal Coastal <-> Paper Heritage) */
  const toneButtons = Array.from(document.querySelectorAll('[data-tone-toggle]'));
  const syncToneUI = () => {
    const paper = isPaperTone();
    for (const btn of toneButtons) {
      btn.setAttribute('aria-pressed', paper ? 'true' : 'false');
      const label = btn.querySelector('[data-tone-label]');
      if (label) label.textContent = paper ? 'NIGHT' : 'PAPER';
    }
  };

  if (toneButtons.length > 0) {
    syncToneUI();
    for (const btn of toneButtons) {
      btn.addEventListener('click', () => {
        const nextPaper = !isPaperTone();
        if (nextPaper) {
          document.documentElement.setAttribute('data-tone', 'paper');
        } else {
          document.documentElement.removeAttribute('data-tone');
        }
        try {
          localStorage.setItem('aditya-site-tone', nextPaper ? 'paper' : 'night');
        } catch (e) {}
        syncToneUI();
        window.dispatchEvent(new CustomEvent('aditya:tonechange', { detail: { paper: nextPaper } }));
      });
    }
  }

  /* 3. Ambient Coastal Soundscape + ASCII Equalizer */
  const audioButtons = Array.from(document.querySelectorAll('[data-audio-toggle]'));
  if (audioButtons.length > 0) {
    const bars = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
    const phases = [0.2, 1.4, 2.8, 4.1, 5.2];
    const speeds = [0.09, 0.13, 0.11, 0.15, 0.1];
    let playing = false;
    let eqRaf = 0;
    let lastTime = 0;
    let audioCtx = null;
    let masterGain = null;

    const initAudio = () => {
      if (audioCtx) return true;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;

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
      return true;
    };

    const renderEq = (text, isPlaying) => {
      for (const btn of audioButtons) {
        btn.textContent = text;
        btn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
        btn.setAttribute('aria-label', isPlaying ? 'Pause ambient soundscape' : 'Play ambient soundscape');
      }
    };

    const stepEq = (now) => {
      if (!playing) return;
      if (!lastTime) lastTime = now;
      const dt = Math.min(48, now - lastTime) / 16;
      lastTime = now;

      let out = '';
      for (let i = 0; i < phases.length; i += 1) {
        phases[i] += speeds[i] * dt;
        const val =
          Math.sin(phases[i]) * 0.5 +
          Math.sin(phases[i] * 1.7 + i) * 0.3 +
          Math.sin(phases[i] * 0.5 + i * 0.8) * 0.2;
        const idx = Math.max(0, Math.min(7, Math.floor((val + 1) * 3.5)));
        out += bars[idx];
      }
      renderEq(out, true);
      eqRaf = window.requestAnimationFrame(stepEq);
    };

    const toggleAudio = () => {
      if (!playing) {
        const ready = initAudio();
        if (ready && audioCtx) {
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const now = audioCtx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setTargetAtTime(0.32, now, 0.45);
        }
        playing = true;
        lastTime = 0;
        if (reducedMotionQuery.matches) {
          renderEq('▂▄▆▄▂', true);
        } else {
          eqRaf = window.requestAnimationFrame(stepEq);
        }
      } else {
        playing = false;
        window.cancelAnimationFrame(eqRaf);
        if (audioCtx && masterGain) {
          const now = audioCtx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
        }
        renderEq('▁▁▁▁▁', false);
      }
    };

    for (const btn of audioButtons) {
      btn.addEventListener('click', toggleAudio);
    }
  }

  /* 4. Hero Word Cycler */
  const cycleNode = document.querySelector('[data-cycle-words]');
  if (cycleNode && !reducedMotionQuery.matches) {
    const words = (cycleNode.dataset.cycleWords || '')
      .split(',')
      .map((w) => w.trim())
      .filter(Boolean);
    if (words.length > 1) {
      let idx = 0;
      window.setInterval(() => {
        if (document.hidden) return;
        cycleNode.classList.add('is-fading');
        window.setTimeout(() => {
          idx = (idx + 1) % words.length;
          cycleNode.textContent = words[idx];
          cycleNode.classList.remove('is-fading');
        }, 480);
      }, 3400);
    }
  }

  /* 5. Live Generative ASCII Tide Backdrop */
  const asciiCanvas = document.getElementById('ascii-field');
  if (asciiCanvas) {
    const ctx = asciiCanvas.getContext('2d');
    if (ctx) {
      const cellW = 10;
      const cellH = 18;
      let cols = 0;
      let rows = 0;
      let width = 0;
      let height = 0;
      let phase = 0;
      let lastFrame = 0;
      let rafId = 0;

      const resizeAscii = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        asciiCanvas.width = Math.floor(width * dpr);
        asciiCanvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cols = Math.ceil(width / cellW);
        rows = Math.ceil(height / cellH);
      };

      const drawAscii = (time) => {
        if (document.hidden) {
          rafId = window.requestAnimationFrame(drawAscii);
          return;
        }
        if (time - lastFrame < 33 && time !== 0) {
          rafId = window.requestAnimationFrame(drawAscii);
          return;
        }
        lastFrame = time;

        ctx.clearRect(0, 0, width, height);
        ctx.font = '12px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isPaperTone()
          ? 'rgba(74, 86, 75, 0.36)'
          : 'rgba(138, 154, 138, 0.56)';

        for (let y = 0; y < rows; y += 1) {
          const ny = y / Math.max(1, rows);
          for (let x = 0; x < cols; x += 1) {
            const nx = x / Math.max(1, cols);
            const waveA = Math.sin(nx * 6 + phase + ny * 4);
            const waveB = Math.cos(nx * 12 - phase * 2);
            const val = waveA * 0.5 + waveB * 0.2 + (ny * 2 - 0.92);
            let ch = '';
            if (val > 1.0) ch = '·';
            else if (val > 0.78) ch = '-';
            else if (val > 0.48) ch = '~';
            if (ch) {
              ctx.fillText(ch, x * cellW + cellW * 0.5, y * cellH + cellH * 0.5);
            }
          }
        }

        if (!reducedMotionQuery.matches) {
          phase += 0.025;
          rafId = window.requestAnimationFrame(drawAscii);
        }
      };

      resizeAscii();
      window.addEventListener('resize', () => {
        resizeAscii();
        if (reducedMotionQuery.matches) drawAscii(0);
      });
      window.addEventListener('aditya:tonechange', () => {
        if (reducedMotionQuery.matches) drawAscii(0);
      });
      drawAscii(0);
    }
  }

  /* 6. Rotating 3D ASCII Gyroscopic Torus in #coordinates */
  const sculptureNode = document.getElementById('ascii-sculpture');
  if (sculptureNode) {
    const cols = 40;
    const rows = 20;
    const shades = '.,-~:;=!*#$@';
    let angleA = 0.65;
    let angleB = 0.35;

    const renderTorus = () => {
      const output = new Array(cols * rows).fill(' ');
      const zbuf = new Array(cols * rows).fill(0);
      const cosA = Math.cos(angleA);
      const sinA = Math.sin(angleA);
      const cosB = Math.cos(angleB);
      const sinB = Math.sin(angleB);

      const R1 = 0.95;
      const R2 = 2.05;
      const K2 = 5.4;
      const K1 = (cols * K2 * 3) / (15 * (R1 + R2));

      for (let theta = 0; theta < Math.PI * 2; theta += 0.14) {
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        for (let phi = 0; phi < Math.PI * 2; phi += 0.07) {
          const cosP = Math.cos(phi);
          const sinP = Math.sin(phi);

          const circleX = R2 + R1 * cosT;
          const circleY = R1 * sinT;

          const x = circleX * (cosB * cosP + sinA * sinB * sinP) - circleY * cosA * sinB;
          const y = circleX * (sinB * cosP - sinA * cosB * sinP) + circleY * cosA * cosB;
          const z = K2 + cosA * circleX * sinP + circleY * sinA;
          const ooz = 1 / z;

          const xp = Math.floor(cols / 2 + K1 * ooz * x * 1.15);
          const yp = Math.floor(rows / 2 - K1 * ooz * y * 0.58);

          const L =
            cosP * cosT * sinB -
            cosA * cosT * sinP -
            sinA * sinT +
            cosB * (cosA * sinT - cosT * sinA * sinP);

          if (xp >= 0 && xp < cols && yp >= 0 && yp < rows) {
            const idx = yp * cols + xp;
            if (ooz > zbuf[idx]) {
              zbuf[idx] = ooz;
              const lumIdx = Math.max(0, Math.min(shades.length - 1, Math.floor((L + 0.35) * 6.5)));
              output[idx] = shades[lumIdx];
            }
          }
        }
      }

      let frame = '';
      for (let r = 0; r < rows; r += 1) {
        frame += output.slice(r * cols, (r + 1) * cols).join('') + '\n';
      }
      sculptureNode.textContent = frame;
    };

    renderTorus();
    if (!reducedMotionQuery.matches) {
      window.setInterval(() => {
        if (document.hidden) return;
        angleA += 0.04;
        angleB += 0.028;
        renderTorus();
      }, 55);
    }
  }

  /* 7. Active Section Nav Marker on Home */
  const isHome = document.body.classList.contains('page-home');
  if (isHome && mainNav) {
    const writingLink = mainNav.querySelector('a[href$="#writing"]');
    const roomsLink = mainNav.querySelector('a[href$="#rooms"]');
    const aboutLink = mainNav.querySelector('a[href$="#about"]');
    const writingSection = document.getElementById('writing');
    const roomsSection = document.getElementById('rooms');
    const aboutSection = document.getElementById('about');

    const setActiveHomeLink = (active) => {
      const links = [writingLink, roomsLink, aboutLink].filter(Boolean);
      for (const link of links) link.removeAttribute('aria-current');
      if (active === 'about' && aboutLink) aboutLink.setAttribute('aria-current', 'location');
      else if (active === 'rooms' && roomsLink) roomsLink.setAttribute('aria-current', 'location');
      else if (writingLink) writingLink.setAttribute('aria-current', 'location');
    };

    if ('IntersectionObserver' in window && writingSection && roomsSection && aboutSection) {
      const visible = { writing: false, rooms: false, about: false };
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target === writingSection) visible.writing = entry.isIntersecting;
            if (entry.target === roomsSection) visible.rooms = entry.isIntersecting;
            if (entry.target === aboutSection) visible.about = entry.isIntersecting;
          }
          if (visible.about) setActiveHomeLink('about');
          else if (visible.rooms) setActiveHomeLink('rooms');
          else if (visible.writing) setActiveHomeLink('writing');
        },
        { rootMargin: '-30% 0px -45% 0px', threshold: 0 }
      );
      observer.observe(writingSection);
      observer.observe(roomsSection);
      observer.observe(aboutSection);
    }
  }

  /* 8. Interactive #writing Darkroom Plate Swap */
  const storyList = document.querySelector('[data-story-list]');
  const storyPreview = document.querySelector('[data-story-preview]');
  const storyCaption = document.querySelector('[data-story-caption]');

  if (storyList && storyPreview) {
    const items = Array.from(storyList.querySelectorAll('[data-story-item]'));
    let activeSrc = storyPreview.getAttribute('src') || '';
    let swapTimer = null;

    window.addEventListener(
      'load',
      () => {
        for (const item of items) {
          const src = item.dataset.storyImg;
          if (src && src !== activeSrc) {
            const preload = new Image();
            preload.src = src;
          }
        }
      },
      { once: true }
    );

    const activateStory = (item) => {
      const nextSrc = item.dataset.storyImg;
      const nextAlt = item.dataset.storyAlt || '';
      const nextCaption = item.dataset.storyCaption || '';

      for (const el of items) el.classList.toggle('is-active', el === item);
      if (storyCaption && nextCaption) storyCaption.textContent = nextCaption;
      if (!nextSrc || nextSrc === activeSrc) return;
      activeSrc = nextSrc;

      if (reducedMotionQuery.matches) {
        storyPreview.src = nextSrc;
        storyPreview.alt = nextAlt;
        return;
      }

      window.clearTimeout(swapTimer);
      storyPreview.classList.add('is-swapping');
      swapTimer = window.setTimeout(() => {
        storyPreview.src = nextSrc;
        storyPreview.alt = nextAlt;
        storyPreview.classList.remove('is-swapping');
      }, 150);
    };

    for (const item of items) {
      item.addEventListener('mouseenter', () => activateStory(item));
      item.addEventListener('focusin', () => activateStory(item));
    }
  }

  /* 9. Subtle 2-4% Parallax on #about Layer */
  const parallaxNodes = Array.from(document.querySelectorAll('[data-parallax]'));
  if (parallaxNodes.length > 0 && !reducedMotionQuery.matches) {
    let ticking = false;
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    const updateParallax = () => {
      ticking = false;
      if (reducedMotionQuery.matches) return;
      const vh = window.innerHeight || 900;

      const measurements = parallaxNodes.map((el) => {
        const kind = el.dataset.parallax;
        const host = el.closest('.about-visual') || el;
        return { el, kind, rect: host.getBoundingClientRect() };
      });

      for (const { el, kind, rect } of measurements) {
        if (rect.bottom < -120 || rect.top > vh + 120) continue;
        const progress = (rect.top + rect.height * 0.5) / vh - 0.5;
        const amp = kind === 'inset' ? -18 : 12;
        const offset = clamp(progress * amp, -16, 16);
        el.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
      }
    };

    const requestParallax = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax, { passive: true });
  }
})();
