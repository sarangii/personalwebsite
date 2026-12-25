/* Aditya Sarangi — Breathe & Coastal Sand Interactive Sanctuaries */
(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isPaperTone = () => document.documentElement.getAttribute('data-tone') === 'paper';

  // Keep a single frame pending. With reduced motion only input and phase changes redraw the canvas.
  function scheduleCanvas(draw, resize) {
    let frame;
    let timer;
    function requestDraw() {
      if (frame) return;
      window.clearTimeout(timer);
      frame = window.requestAnimationFrame(now => {
        frame = null;
        const nextChange = draw(now);
        if (!reducedMotionQuery.matches) requestDraw();
        else if (nextChange) timer = window.setTimeout(requestDraw, nextChange);
      });
    }
    window.addEventListener('resize', () => {
      resize();
      requestDraw();
    });
    reducedMotionQuery.addEventListener('change', requestDraw);
    window.addEventListener('aditya:tonechange', requestDraw);
    resize();
    requestDraw();
    return requestDraw;
  }

  // Breathe
  const breatheCanvas = document.getElementById('breathe-canvas');
  const breathePhaseNode = document.querySelector('[data-breathe-phase]');

  if (breatheCanvas) {
    const ctx = breatheCanvas.getContext('2d');
    if (ctx) {
      const inhaleSec = 4;
      const holdSec = 2;
      const exhaleSec = 6;
      const totalSec = inhaleSec + holdSec + exhaleSec;
      // The twelve rays of the journal's sun become a set of engraved contours.
      const contour = new Path2D();
      for (let i = 0; i <= 360; i++) {
        const angle = i * Math.PI / 180;
        const radius = 1 + .045 * Math.cos(12 * angle) + .014 * Math.sin(5 * angle);
        contour.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      contour.closePath();

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        breatheCanvas.width = Math.floor(window.innerWidth * dpr);
        breatheCanvas.height = Math.floor(window.innerHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const start = performance.now();
      let lastLabel = 'inhale';

      const tick = (now) => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const paper = isPaperTone();
        const elapsed = ((now - start) / 1000) % totalSec;

        let scale;
        let phase = 'inhale';
        if (elapsed < inhaleSec) {
          const t = Math.max(0, elapsed) / inhaleSec;
          scale = t * t * (3 - 2 * t);
        } else if (elapsed < inhaleSec + holdSec) {
          phase = 'hold';
          scale = 1;
        } else {
          phase = 'exhale';
          const t = (elapsed - inhaleSec - holdSec) / exhaleSec;
          scale = 1 - t * t * (3 - 2 * t);
        }

        if (breathePhaseNode && phase !== lastLabel) {
          lastLabel = phase;
          breathePhaseNode.textContent = phase[0].toUpperCase() + phase.slice(1);
        }

        if (reducedMotionQuery.matches) scale = .65;
        ctx.clearRect(0, 0, w, h);
        const maxRadius = Math.min(w * .39, h * .247);
        const radius = maxRadius * (.44 + .56 * scale);
        const rings = Math.min(42, Math.max(18, Math.round(maxRadius / 6)));
        ctx.save();
        ctx.translate(w / 2, h * .45);
        ctx.strokeStyle = ctx.fillStyle = paper ? '#d73d16' : '#ff8a5e';
        ctx.beginPath();
        ctx.arc(0, 0, radius * .22, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < rings; i++) {
          const t = i / (rings - 1);
          const r = radius * (.26 + .74 * t);
          ctx.save();
          ctx.rotate(t * (1.5 - .65 * scale));
          ctx.scale(r, r);
          ctx.globalAlpha = .98 - .44 * t;
          ctx.lineWidth = (1.65 - t * .85) / r;
          ctx.stroke(contour);
          ctx.restore();
        }
        ctx.restore();

        const boundary = phase === 'inhale' ? inhaleSec : phase === 'hold' ? inhaleSec + holdSec : totalSec;
        return Math.ceil((boundary - elapsed) * 1000);
      };

      scheduleCanvas(tick, resize);
    }
  }

  // Sand & Tide
  const guide = document.querySelector('.sand-guide');
  const sandCanvas = document.getElementById('sand-canvas');
  const sandSurface = document.getElementById('sand-surface');
  const sandQuote = document.querySelector('.sand-epigraph');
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

      let grid = [];
      let state = { cols: 0, rows: 0, width: 0, height: 0 };
      const pointer = { x: 0, y: 0 };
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
        const shore = Math.max(h * .22, sandQuote.getBoundingClientRect().bottom + CELL * 2);
        state = { cols, rows, width: w, height: h, shore };
        if (grid.length !== rows || (grid[0] && grid[0].length !== cols)) {
          grid = makeGrid(cols, rows);
          pointer.x = w / 2;
          pointer.y = h / 2;
        }
      };

      const paintSand = () => {
        const cx = Math.floor(pointer.x / CELL);
        const cy = Math.floor(pointer.y / CELL);
        for (let dy = -brushSize; dy <= brushSize; dy += 1) {
          for (let dx = -brushSize; dx <= brushSize; dx += 1) {
            const gx = cx + dx;
            const gy = cy + dy;
            if (gx >= 0 && gx < state.cols && gy >= 0 && gy < state.rows && (brushSize === 0 || Math.random() > 0.25)) {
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

      const drawSand = (now) => {
        const { width, height, cols, rows, shore } = state;
        if (cols === 0 || rows === 0) return;

        const paper = isPaperTone();
        if (reducedMotionQuery.matches) now = 0;
        const progress = (now % TIDE_PERIOD) / (TIDE_PERIOD * 0.6);
        const tide = progress <= 1 ? Math.pow(Math.sin(progress * Math.PI), 2) : 0;
        const lowWater = height - CELL * 5;
        const baseWaveY = lowWater - tide * (lowWater - shore);
        const wave = Array.from({ length: cols }, (_, c) =>
          Math.max(shore, baseWaveY + Math.sin(c * .15 + now * .002) * 18 + Math.sin(c * .05 - now * .001) * 12));

        ctx.clearRect(0, 0, width, height);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${FONT_SIZE}px "Space Mono", monospace`;

        const half = CELL / 2;
        const c1 = paper ? [27, 25, 20] : [248, 240, 225];
        const c2 = paper ? [187, 50, 23] : [255, 146, 111];

        let hasMarks = false;
        for (let r = 0; r < rows; r += 1) {
          const py = r * CELL + half;
          for (let c = 0; c < cols; c += 1) {
            const cell = grid[r] && grid[r][c];
            if (!cell) continue;
            const px = c * CELL + half;
            if (py > wave[c] + 8) {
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

        // The same waterline erases the marks and places the foam.
        for (let c = 0; c < cols; c += 1) {
          const px = c * CELL + half;
          for (let depth = 0; depth < 7; depth++) {
            const y = wave[c] + depth * CELL;
            if (y > height + half) break;
            const ch = WAVE_CHARS[(c + depth + Math.floor(now / 230)) % WAVE_CHARS.length];
            ctx.fillStyle = paper ? '#155751' : '#95d8ce';
            ctx.globalAlpha = .92 * Math.pow(.74, depth);
            ctx.fillText(ch, px, y);
          }
        }
        ctx.globalAlpha = 1;
        guide.hidden = hasMarks || tide >= 0.38;
      };

      const redraw = scheduleCanvas(drawSand, resizeSand);
      const drawAtPointer = event => {
        const rect = sandCanvas.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
        paintSand();
        redraw();
      };

      sandCanvas.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        sandCanvas.setPointerCapture(event.pointerId);
        drawAtPointer(event);
      });
      sandCanvas.addEventListener('pointermove', event => {
        if (sandCanvas.hasPointerCapture(event.pointerId)) drawAtPointer(event);
      });
      sandCanvas.addEventListener('keydown', event => {
        const steps = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
        if (!steps[event.key]) return;
        event.preventDefault();
        const [dx, dy] = steps[event.key];
        pointer.x = Math.min(state.width - 1, Math.max(0, pointer.x + dx * CELL));
        pointer.y = Math.min(state.height - 1, Math.max(0, pointer.y + dy * CELL));
        paintSand();
        redraw();
      });
      brushSlider.addEventListener('input', () => {
        brushSize = Number(brushSlider.value);
      });
      clearBtn.addEventListener('click', () => {
        grid = makeGrid(state.cols, state.rows);
        redraw();
      });
    }
  }
})();
