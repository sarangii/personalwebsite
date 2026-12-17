/* Aditya Sarangi — Breathe & Coastal Sand Interactive Sanctuaries */
(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isPaperTone = () => document.documentElement.getAttribute('data-tone') === 'paper';

  /* 1. Guided 4-2-6 Breathing Sanctuary (/breathe/) */
  const breatheCanvas = document.getElementById('breathe-canvas');
  const breathePhaseNode = document.querySelector('[data-breathe-phase]');

  if (breatheCanvas) {
    const ctx = breatheCanvas.getContext('2d');
    if (ctx) {
      const inhaleSec = 4;
      const holdSec = 2;
      const exhaleSec = 6;
      const totalSec = inhaleSec + holdSec + exhaleSec;
      const particles = [];
      const count = 200;

      for (let i = 0; i < count; i += 1) {
        particles.push({
          angle: Math.random() * Math.PI * 2,
          baseRadius: 0.7 + Math.random() * 0.6,
          speed: 0.0003 + Math.random() * 0.0008,
          size: 1.5 + Math.random() * 3,
          opacity: 0.3 + Math.random() * 0.7,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.001 + Math.random() * 0.002,
        });
      }

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        breatheCanvas.width = Math.floor(window.innerWidth * dpr);
        breatheCanvas.height = Math.floor(window.innerHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();
      window.addEventListener('resize', resize);

      const start = performance.now();
      let lastLabel = 'inhale';

      const tick = (now) => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const paper = isPaperTone();
        const elapsed = reducedMotionQuery.matches ? 2.5 : ((now - start) / 1000) % totalSec;

        let scale = 0.7;
        let phase = 'inhale';
        if (elapsed < inhaleSec) {
          phase = 'inhale';
          const t = elapsed / inhaleSec;
          scale = 0.4 + 0.6 * (1 - Math.pow(1 - t, 3));
        } else if (elapsed < inhaleSec + holdSec) {
          phase = 'hold';
          scale = 1;
        } else {
          phase = 'exhale';
          const t = (elapsed - inhaleSec - holdSec) / exhaleSec;
          scale = 1 - 0.6 * (t * t * (3 - 2 * t));
        }

        if (breathePhaseNode && phase !== lastLabel) {
          lastLabel = phase;
          breathePhaseNode.textContent = phase;
        }

        ctx.fillStyle = paper ? '#e8e4da' : '#1a1a18';
        ctx.fillRect(0, 0, w, h);

        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(w, h) * 0.25;
        const clayRgb = paper ? '158, 83, 54' : '196, 127, 98';
        const sandRgb = paper ? '26, 26, 24' : '227, 224, 215';

        const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * scale * 1.5);
        halo.addColorStop(0, `rgba(${clayRgb}, 0.16)`);
        halo.addColorStop(0.5, `rgba(${clayRgb}, 0.05)`);
        halo.addColorStop(1, `rgba(${clayRgb}, 0)`);
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);

        for (const p of particles) {
          if (!reducedMotionQuery.matches) {
            p.angle += p.speed;
            p.wobble += p.wobbleSpeed;
          }
          const offset = Math.sin(p.wobble) * 15;
          const r = radius * scale * p.baseRadius + offset;
          const px = cx + Math.cos(p.angle) * r;
          const py = cy + Math.sin(p.angle) * r;
          const alpha = p.opacity * (0.6 + scale * 0.4);

          const pg = ctx.createRadialGradient(px, py, 0, px, py, p.size * 3);
          pg.addColorStop(0, `rgba(${sandRgb}, ${alpha})`);
          pg.addColorStop(0.4, `rgba(${clayRgb}, ${alpha * 0.5})`);
          pg.addColorStop(1, `rgba(${clayRgb}, 0)`);

          ctx.beginPath();
          ctx.arc(px, py, p.size * 2, 0, Math.PI * 2);
          ctx.fillStyle = pg;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(px, py, p.size * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${sandRgb}, ${alpha})`;
          ctx.fill();
        }

        const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 30 * scale);
        core.addColorStop(0, `rgba(${sandRgb}, 0.28)`);
        core.addColorStop(0.5, `rgba(${clayRgb}, 0.12)`);
        core.addColorStop(1, `rgba(${clayRgb}, 0)`);
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(cx, cy, 30 * scale, 0, Math.PI * 2);
        ctx.fill();

        if (!reducedMotionQuery.matches) {
          window.requestAnimationFrame(tick);
        }
      };

      window.requestAnimationFrame(tick);
      window.addEventListener('aditya:tonechange', () => {
        if (reducedMotionQuery.matches) window.requestAnimationFrame(tick);
      });
    }
  }

  /* 2. Interactive ASCII Sand & Coastal Tide Canvas (/sand/) */
  const sandCanvas = document.getElementById('sand-canvas');
  const sandSurface = document.getElementById('sand-surface');
  const brushSlider = document.getElementById('sand-brush');
  const clearBtn = document.getElementById('sand-clear');

  if (sandCanvas && sandSurface) {
    const ctx = sandCanvas.getContext('2d');
    if (ctx) {
      const CELL = 14;
      const FONT_SIZE = 16;
      const SAND_CHARS = ['@', '#', '8', '&', '%', '$', 'X', 'W', 'M', 'Q', '*', '~', '·', '°'];
      const WAVE_CHARS = ['~', '≈', '-', '=', '·', '°', '∿', '∼'];
      const TIDE_PERIOD = 20000;
      const MAX_TIDE_REACH = 0.75;

      let grid = [];
      let state = { cols: 0, rows: 0, width: 0, height: 0 };
      let pointer = { x: 0, y: 0, isDown: false };
      let brushSize = brushSlider ? Number(brushSlider.value) : 2;

      const makeGrid = (cols, rows) =>
        Array.from({ length: rows }, () => new Array(cols).fill(null));

      const resizeSand = () => {
        const w = sandSurface.clientWidth;
        const h = sandSurface.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        sandCanvas.width = Math.floor(w * dpr);
        sandCanvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const cols = Math.ceil(w / CELL);
        const rows = Math.ceil(h / CELL);
        state = { cols, rows, width: w, height: h };
        if (grid.length !== rows || (grid[0] && grid[0].length !== cols)) {
          grid = makeGrid(cols, rows);
        }
      };

      const paintSand = () => {
        const rect = sandCanvas.getBoundingClientRect();
        const cx = Math.floor((pointer.x - rect.left) / CELL);
        const cy = Math.floor((pointer.y - rect.top) / CELL);
        for (let dy = -brushSize; dy <= brushSize; dy += 1) {
          for (let dx = -brushSize; dx <= brushSize; dx += 1) {
            const gx = cx + dx;
            const gy = cy + dy;
            if (gx >= 0 && gx < state.cols && gy >= 0 && gy < state.rows && Math.random() > 0.25) {
              grid[gy][gx] = {
                char: SAND_CHARS[Math.floor(Math.random() * SAND_CHARS.length)],
                opacity: 0.8 + Math.random() * 0.2,
                rotation: (Math.random() - 0.5) * 0.3,
                colorT: (gx * CELL) / Math.max(1, state.width),
              };
            }
          }
        }
      };

      const updatePointer = (event) => {
        if (event.touches && event.touches[0]) {
          pointer.x = event.touches[0].clientX;
          pointer.y = event.touches[0].clientY;
        } else {
          pointer.x = event.clientX;
          pointer.y = event.clientY;
        }
      };

      sandSurface.addEventListener('mousedown', (e) => {
        pointer.isDown = true;
        updatePointer(e);
        paintSand();
      });
      sandSurface.addEventListener('mousemove', (e) => {
        updatePointer(e);
        if (pointer.isDown) paintSand();
      });
      window.addEventListener('mouseup', () => {
        pointer.isDown = false;
      });
      sandSurface.addEventListener(
        'touchstart',
        (e) => {
          pointer.isDown = true;
          updatePointer(e);
          paintSand();
        },
        { passive: true }
      );
      sandSurface.addEventListener(
        'touchmove',
        (e) => {
          updatePointer(e);
          if (pointer.isDown) paintSand();
        },
        { passive: true }
      );
      window.addEventListener('touchend', () => {
        pointer.isDown = false;
      });

      if (brushSlider) {
        brushSlider.addEventListener('input', (e) => {
          brushSize = Number(e.target.value);
        });
      }
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          grid = makeGrid(state.cols, state.rows);
        });
      }

      const drawSand = (now) => {
        const { width, height, cols, rows } = state;
        if (cols === 0 || rows === 0) {
          window.requestAnimationFrame(drawSand);
          return;
        }

        const paper = isPaperTone();
        const progress = reducedMotionQuery.matches ? 0.06 : (now % TIDE_PERIOD) / (TIDE_PERIOD * 0.6);
        const tide = progress <= 1 ? Math.pow(Math.sin(progress * Math.PI), 2) : 0;
        const baseWaveY = height - tide * height * MAX_TIDE_REACH;

        ctx.fillStyle = paper ? '#e8e4da' : '#1a1a18';
        ctx.fillRect(0, 0, width, height);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${FONT_SIZE}px "Space Mono", monospace`;

        const half = CELL / 2;
        const c1 = paper ? [74, 86, 75] : [138, 154, 138];
        const c2 = paper ? [158, 83, 54] : [196, 127, 98];

        let hasMarks = false;
        for (let r = 0; r < rows; r += 1) {
          const py = r * CELL + half;
          for (let c = 0; c < cols; c += 1) {
            const cell = grid[r] && grid[r][c];
            if (!cell) continue;
            const px = c * CELL + half;
            const waveOffset =
              Math.sin(c * 0.15 + now * 0.003) * 20 +
              Math.sin(c * 0.05 - now * 0.001) * 15;
            if (py > baseWaveY + waveOffset + 8) {
              grid[r][c] = null;
              continue;
            }
            hasMarks = true;
            const t = cell.colorT;
            const cr = Math.floor(c1[0] + (c2[0] - c1[0]) * t);
            const cg = Math.floor(c1[1] + (c2[1] - c1[1]) * t);
            const cb = Math.floor(c1[2] + (c2[2] - c1[2]) * t);
            ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${cell.opacity})`;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(cell.rotation);
            ctx.fillText(cell.char, 0, 0);
            ctx.restore();
          }
        }

        // Animated Coastal Foam & Waterline
        for (let c = 0; c < cols; c += 1) {
          const waveOffset =
            Math.sin(c * 0.15 + now * 0.003) * 20 +
            Math.sin(c * 0.05 - now * 0.001) * 15;
          const startRow = Math.floor((baseWaveY + waveOffset) / CELL);
          if (startRow < rows) {
            const px = c * CELL + half;
            for (let r = Math.max(0, startRow); r < rows; r += 1) {
              const depth = r - startRow;
              if (depth < 4) {
                const ch = WAVE_CHARS[Math.abs((c + r + Math.floor(now / 100)) % WAVE_CHARS.length)];
                if (depth === 0) {
                  ctx.fillStyle = paper ? 'rgba(26, 26, 24, 0.72)' : 'rgba(227, 224, 215, 0.8)';
                } else if (depth === 1) {
                  ctx.fillStyle = paper ? 'rgba(74, 86, 75, 0.55)' : 'rgba(138, 154, 138, 0.6)';
                } else {
                  ctx.fillStyle = paper ? 'rgba(100, 107, 103, 0.35)' : 'rgba(74, 80, 77, 0.4)';
                }
                ctx.fillText(ch, px, r * CELL + half);
              }
            }
          }
        }

        if (!hasMarks && tide < 0.12) {
          ctx.font = '12px "Space Mono", monospace';
          ctx.fillStyle = paper ? 'rgba(74, 86, 75, 0.55)' : 'rgba(138, 154, 138, 0.55)';
          ctx.textAlign = 'center';
          ctx.fillText('draw in the sand', width / 2, height / 2);
          ctx.fillText('the tide will wash it away', width / 2, height / 2 + 20);
        }

        if (!reducedMotionQuery.matches) {
          window.requestAnimationFrame(drawSand);
        }
      };

      resizeSand();
      window.addEventListener('resize', resizeSand);
      window.requestAnimationFrame(drawSand);
    }
  }
})();
