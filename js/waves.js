/**
 * "FOR YOU" (1982 City Pop / Eizin Suzuki) Interactive Wave, Palm & Surfer Engine
 * -------------------------------------------------------------------------------
 * 1. Diagonal Wave Panels (`canvas[data-wave-canvas]`):
 *    - Clean two-tone Pacific Cobalt (#0047AB) sky with crisp Turner's Turquoise
 *      (#00A8E8) silkscreen wave bands, mathematically seamless infinite drift,
 *      and smooth unbounded Gaussian hover lens.
 *    - Playful, stylized white cartoony palm silhouettes with crisp ink outlines
 *      gently swaying in the coastal breeze.
 *    - Vibrant Eizin Suzuki floating confetti (dots, curved ribbons, triangles,
 *      and diamonds) drifting gently over the waves.
 *
 * 2. Continuous Footer Surfer Wave (`canvas[data-surfer-wave]`):
 *    - Clean single-surface Electric Turquoise (#00A8E8) lower-edge swell over
 *      Pacific Cobalt sky with smooth wave-slope surfing physics.
 *
 * 3. Click-to-Spin Stars (`.star-icon:not(.nav-star)`):
 *    - Every non-nav star does a snappy 360-degree spin on click.
 */
(function () {
  'use strict';

  const SKY = '#0047AB';
  const CYAN = '#00A8E8';
  const STUCCO = '#F9F8F4';
  const RED = '#E82E21';
  const YELLOW = '#F9C80E';
  const ORANGE = '#F7941D';
  const PALM_GREEN = '#0B7A4B';
  const INK = '#0D1117';

  // Palm color preset: 'tropical' (yellow trunk + green leaves) or 'white' (solid white silhouette)
  const PALM_STYLE = 'tropical';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ========================================================================
     Stylized White Tropical Palm Tree Renderer (Reference-Inspired Silhouette)
     ======================================================================== */
  function createPalmSpec(config) {
    // 7 sweeping, arching umbrella-like fronds matching the classic twin-palm silhouette
    const fronds = [
      // Top crowning arch
      { rotDeg: -64, len: 0.86, flip: config.crownFlip || 1,  phase: 0.4 },
      // Right-sweeping fronds (high, wide, lower droop)
      { rotDeg: -26, len: 1.08, flip: 1,  phase: 1.3 },
      { rotDeg: 4,   len: 1.14, flip: 1,  phase: 2.2 },
      { rotDeg: 38,  len: 0.86, flip: 1,  phase: 3.1 },
      // Left-sweeping fronds (high, wide, lower droop)
      { rotDeg: -18, len: 1.04, flip: -1, phase: 4.0 },
      { rotDeg: 14,  len: 1.08, flip: -1, phase: 4.9 },
      { rotDeg: 48,  len: 0.82, flip: -1, phase: 5.7 }
    ];

    return {
      anchorX: config.anchorX,
      heightRatio: config.heightRatio,
      leanX: config.leanX,
      curveX: config.curveX,
      trunkBaseW: config.trunkBaseW,
      trunkTopW: config.trunkTopW,
      crownRadius: config.crownRadius,
      swayOffset: config.swayOffset || 0,
      fronds
    };
  }

  function traceTropicalFrond(ctx, cx, cy, rotRad, len, flip) {
    // Local coordinate frame: origin at crown, frond sweeps along +X (or -X if flip === -1)
    // with a single smooth convex top arch and 3 sleek backward-swept leaf splits underneath.
    ctx.save();
    ctx.translate(cx, cy);
    if (flip < 0) {
      ctx.scale(-1, 1);
    }
    ctx.rotate(rotRad);

    const L = len;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    // Smooth, sweeping outer arch tapering to a graceful drooping tip
    ctx.bezierCurveTo(L * 0.34, -L * 0.34, L * 0.74, -L * 0.24, L, L * 0.22);

    // Concave underside with 3 sleek, narrow tropical leaf splits flowing back toward crown
    ctx.quadraticCurveTo(L * 0.86, L * 0.10, L * 0.75, L * 0.08);
    ctx.lineTo(L * 0.69, -L * 0.02);
    ctx.lineTo(L * 0.66, L * 0.06);

    ctx.quadraticCurveTo(L * 0.58, L * 0.02, L * 0.50, L * 0.01);
    ctx.lineTo(L * 0.44, -L * 0.08);
    ctx.lineTo(L * 0.41, L * 0.01);

    ctx.quadraticCurveTo(L * 0.33, -L * 0.01, L * 0.26, -L * 0.02);
    ctx.lineTo(L * 0.21, -L * 0.09);
    ctx.lineTo(L * 0.18, -L * 0.01);

    ctx.quadraticCurveTo(L * 0.09, -L * 0.01, 0, L * 0.04);
    ctx.closePath();
    ctx.restore();
  }

  function drawCartoonyPalm(ctx, palm, w, h, timeSec) {
    const baseX = palm.anchorX * w;
    const baseY = h + 18;
    const sway = Math.sin(timeSec * 0.9 + palm.swayOffset) * 5;

    const topX = baseX + palm.leanX * w + sway;
    const topY = h * (1 - palm.heightRatio);
    const ctrlX = baseX + palm.curveX * w + sway * 0.45;
    const ctrlY = baseY - (baseY - topY) * 0.54;

    const trunkPoint = (t) => {
      const inv = 1 - t;
      return {
        x: inv * inv * baseX + 2 * inv * t * ctrlX + t * t * topX,
        y: inv * inv * baseY + 2 * inv * t * ctrlY + t * t * topY
      };
    };

    const trunkNormal = (t) => {
      const dx = 2 * (1 - t) * (ctrlX - baseX) + 2 * t * (topX - ctrlX);
      const dy = 2 * (1 - t) * (ctrlY - baseY) + 2 * t * (topY - ctrlY);
      const len = Math.hypot(dx, dy) || 1;
      return { x: -dy / len, y: dx / len };
    };

    // Precompute graceful tapered curved trunk
    const segments = 20;
    const leftPts = [];
    const rightPts = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const pt = trunkPoint(t);
      const norm = trunkNormal(t);
      // Slight flared taper like the reference illustration
      const easeT = Math.pow(t, 0.85);
      const halfW = (palm.trunkBaseW * (1 - easeT) + palm.trunkTopW * easeT) * 0.5;
      leftPts.push({ x: pt.x + norm.x * halfW, y: pt.y + norm.y * halfW });
      rightPts.push({ x: pt.x - norm.x * halfW, y: pt.y - norm.y * halfW });
    }

    const scaleBase = Math.min(w, h) * palm.crownRadius;
    const frondAngles = palm.fronds.map(
      (f) => (f.rotDeg * Math.PI) / 180 + Math.sin(timeSec * 1.15 + f.phase) * 0.038
    );

    const traceTrunk = () => {
      ctx.beginPath();
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      for (let i = 1; i < leftPts.length; i++) {
        ctx.lineTo(leftPts[i].x, leftPts[i].y);
      }
      for (let i = rightPts.length - 1; i >= 0; i--) {
        ctx.lineTo(rightPts[i].x, rightPts[i].y);
      }
      ctx.closePath();
    };

    const paintAllComponents = (mode) => {
      if (mode === 'fill') {
        ctx.fillStyle = PALM_STYLE === 'tropical' ? YELLOW : STUCCO;
      }
      traceTrunk();
      mode === 'stroke' ? ctx.stroke() : ctx.fill();

      if (mode === 'fill') {
        ctx.fillStyle = PALM_STYLE === 'tropical' ? PALM_GREEN : STUCCO;
      }
      // Smooth crown hub so trunk and fronds merge cleanly with zero pinch
      ctx.beginPath();
      ctx.arc(topX, topY, palm.trunkTopW * 0.72, 0, Math.PI * 2);
      mode === 'stroke' ? ctx.stroke() : ctx.fill();

      for (let f = 0; f < palm.fronds.length; f++) {
        const frond = palm.fronds[f];
        traceTropicalFrond(
          ctx,
          topX,
          topY,
          frondAngles[f],
          scaleBase * frond.len,
          frond.flip
        );
        mode === 'stroke' ? ctx.stroke() : ctx.fill();
      }
    };

    ctx.save();
    // Pass 1: Unified outer Ink outline around the entire merged palm silhouette
    // lineWidth = 5 yields a consistent 2.5px visible outer outline at every screen size
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    paintAllComponents('stroke');

    // Pass 2: Interior fills covering all interior seams (tropical or white preset)
    paintAllComponents('fill');
    ctx.restore();
  }

  /* ========================================================================
     1. Seamless Two-Tone Silkscreen Wave Field + Confetti + White Palms
     ======================================================================== */
  class WaveField {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.panel = canvas.parentElement;
      this.angleDeg = parseFloat(canvas.dataset.waveAngle || '36');
      this.speed = parseFloat(canvas.dataset.waveSpeed || '0.09');
      this.bandThickness = parseFloat(canvas.dataset.waveThickness || '58');
      this.spacing = parseFloat(canvas.dataset.waveDensity || String(this.bandThickness * 2));

      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.targetX = 0;
      this.targetY = 0;
      this.mouseX = 0;
      this.mouseY = 0;
      this.pointerActive = false;
      this.pointerStrength = 0;

      this.showPalms = canvas.dataset.wavePalms !== 'false';
      this.palms = this.showPalms ? this.createPalmsForPanel() : [];

      // Lively Eizin Suzuki floating confetti (dots, curved ribbons, triangles, diamonds)
      const confettiCount = parseInt(canvas.dataset.waveConfetti || '24', 10) || 24;
      this.confetti = this.createConfetti(confettiCount);

      this.resize();
      this.bindEvents();
    }

    createPalmsForPanel() {
      const isLeftCol = this.panel && this.panel.classList.contains('about-wave-col');

      if (isLeftCol) {
        // About page (waves on left): tall opposing-curve twin palms
        return [
          createPalmSpec({
            anchorX: 0.24,
            heightRatio: 0.78,
            leanX: -0.09,
            curveX: -0.01,
            trunkBaseW: 26,
            trunkTopW: 9,
            crownRadius: 0.29,
            crownFlip: 1,
            swayOffset: 0.3
          }),
          createPalmSpec({
            anchorX: 0.30,
            heightRatio: 0.54,
            leanX: 0.07,
            curveX: 0.01,
            trunkBaseW: 19,
            trunkTopW: 7,
            crownRadius: 0.21,
            crownFlip: -1,
            swayOffset: 1.9
          })
        ];
      }

      // Home & Contact pages (waves on right): tall opposing-curve twin palms
      return [
        createPalmSpec({
          anchorX: 0.74,
          heightRatio: 0.80,
          leanX: -0.10,
          curveX: -0.01,
          trunkBaseW: 26,
          trunkTopW: 9,
          crownRadius: 0.29,
          crownFlip: 1,
          swayOffset: 0.0
        }),
        createPalmSpec({
          anchorX: 0.80,
          heightRatio: 0.56,
          leanX: 0.07,
          curveX: 0.01,
          trunkBaseW: 19,
          trunkTopW: 7,
          crownRadius: 0.21,
          crownFlip: -1,
          swayOffset: 1.7
        })
      ];
    }

    createConfetti(count) {
      const palette = [RED, YELLOW, ORANGE, STUCCO, PALM_GREEN];
      const shapes = ['dot', 'dot', 'dot', 'ribbon', 'triangle', 'diamond'];
      const items = [];
      let seed = 1982;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      for (let i = 0; i < count; i++) {
        items.push({
          nx: rand(),
          ny: 0.05 + rand() * 0.88,
          shape: shapes[Math.floor(rand() * shapes.length)],
          color: palette[Math.floor(rand() * palette.length)],
          size: 4.5 + rand() * 7.5,
          rot: rand() * Math.PI * 2,
          rotSpeed: (rand() - 0.5) * 0.42,
          driftSpeed: 0.007 + rand() * 0.012,
          bobPhase: rand() * Math.PI * 2
        });
      }
      return items;
    }

    resize() {
      const rect = this.panel.getBoundingClientRect();
      this.width = Math.max(rect.width, 1);
      this.height = Math.max(rect.height, 1);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    bindEvents() {
      window.addEventListener('pointermove', (e) => {
        const rect = this.panel.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;

        this.pointerActive = inside;
        if (inside) {
          this.targetX = x;
          this.targetY = y;
        }
      });

      document.addEventListener('pointerleave', () => {
        this.pointerActive = false;
      });

      window.addEventListener('resize', () => this.resize());
    }

    toWaveSpace(px, py) {
      const rad = (-this.angleDeg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const dx = px - this.width / 2;
      const dy = py - this.height / 2;
      return {
        x: dx * cos - dy * sin,
        y: dx * sin + dy * cos
      };
    }

    baseWaveOffset(x, phase, worldBandIndex) {
      const freq1 = 0.0042;
      const freq2 = 0.0084;
      const bandShift = worldBandIndex * 0.38;
      const breathe = 1 + Math.sin(phase * 0.32 + bandShift) * 0.06;
      return (
        (Math.sin(x * freq1 + phase + bandShift) * 26 +
          Math.sin(x * freq2 + phase + bandShift * 0.5) * 7) *
        breathe
      );
    }

    drawConfetti(ctx, timeSec) {
      const w = this.width;
      const h = this.height;
      const radius = 190;
      const invTwoRadiusSq = 1 / (2 * radius * radius);

      for (let i = 0; i < this.confetti.length; i++) {
        const c = this.confetti[i];
        let x = ((c.nx + timeSec * c.driftSpeed) % 1.08) * w - w * 0.04;
        let y = c.ny * h + Math.sin(timeSec * 0.85 + c.bobPhase) * 9;

        if (this.pointerStrength > 0.005) {
          const dx = x - this.mouseX;
          const dy = y - this.mouseY;
          const distSq = dx * dx + dy * dy;
          const g = Math.exp(-distSq * invTwoRadiusSq) * 25 * this.pointerStrength;
          x += (dx / radius) * g;
          y += (dy / radius) * g;
        }

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(c.rot + timeSec * c.rotSpeed);
        ctx.fillStyle = c.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;

        if (c.shape === 'dot') {
          ctx.beginPath();
          ctx.arc(0, 0, c.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (c.shape === 'triangle') {
          const s = c.size * 0.92;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.88, s * 0.72);
          ctx.lineTo(-s * 0.88, s * 0.72);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (c.shape === 'diamond') {
          const s = c.size * 0.84;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.68, 0);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.68, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          const len = c.size * 2.5;
          const thick = c.size * 0.48;
          ctx.beginPath();
          ctx.moveTo(-len * 0.5, -thick * 0.5);
          ctx.quadraticCurveTo(0, -thick * 1.65, len * 0.5, -thick * 0.25);
          ctx.lineTo(len * 0.46, thick * 0.65);
          ctx.quadraticCurveTo(0, -thick * 0.45, -len * 0.5, thick * 0.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    draw(timeSec) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;

      if (this.pointerActive && this.pointerStrength < 0.02) {
        this.mouseX = this.targetX;
        this.mouseY = this.targetY;
      } else {
        this.mouseX += (this.targetX - this.mouseX) * 0.065;
        this.mouseY += (this.targetY - this.mouseY) * 0.065;
      }

      const targetStrength = this.pointerActive ? 1 : 0;
      this.pointerStrength += (targetStrength - this.pointerStrength) * 0.045;

      const localMouse = this.toWaveSpace(this.mouseX, this.mouseY);

      // Deep Pacific Cobalt Sky backdrop
      ctx.fillStyle = SKY;
      ctx.fillRect(0, 0, w, h);

      // Clean two-tone Turner's Turquoise wave bands with seamless infinite scroll
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate((this.angleDeg * Math.PI) / 180);

      const diag = Math.hypot(w, h) * 1.32;
      const halfSpanX = diag / 2;
      const stepX = 8;

      const phase = timeSec * this.speed * 2.0;

      // Seamless loop math: keep each band's persistent world index (i - bandCycle)
      // so wrapping driftY never shifts a band's horizontal wave phase
      const rawDrift = timeSec * this.speed * 18;
      const bandCycle = Math.floor(rawDrift / this.spacing);
      const driftY = rawDrift - bandCycle * this.spacing;

      const count = Math.ceil(diag / this.spacing) + 4;
      const halfCount = Math.floor(count / 2) + 2;
      const halfThick = this.bandThickness * 0.5;

      const radius = 230;
      const invTwoRadiusSq = 1 / (2 * radius * radius);
      const maxLensShift = 34 * this.pointerStrength;

      ctx.fillStyle = CYAN;

      for (let i = -halfCount; i <= halfCount; i++) {
        const baseY = i * this.spacing + driftY;
        const worldBandIndex = i - bandCycle;
        const xs = [];
        const ys = [];

        for (let x = -halfSpanX; x <= halfSpanX; x += stepX) {
          let y = baseY + this.baseWaveOffset(x, phase, worldBandIndex);

          if (this.pointerStrength > 0.002) {
            const dx = x - localMouse.x;
            const dy = y - localMouse.y;
            const distSq = dx * dx + dy * dy;
            const gaussian = Math.exp(-distSq * invTwoRadiusSq);
            y += (dy / radius) * gaussian * maxLensShift;
          }

          xs.push(x);
          ys.push(y);
        }

        ctx.beginPath();
        for (let idx = 0; idx < xs.length; idx++) {
          const ty = ys[idx] - halfThick;
          if (idx === 0) {
            ctx.moveTo(xs[idx], ty);
          } else {
            ctx.lineTo(xs[idx], ty);
          }
        }
        for (let idx = xs.length - 1; idx >= 0; idx--) {
          ctx.lineTo(xs[idx], ys[idx] + halfThick);
        }
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();

      // Eizin Suzuki floating confetti across the wave panel
      this.drawConfetti(ctx, timeSec);

      // Stylized white cartoony palm silhouettes swaying gently in the foreground
      for (let p = 0; p < this.palms.length; p++) {
        drawCartoonyPalm(ctx, this.palms[p], w, h, timeSec);
      }
    }
  }

  /* ========================================================================
     2. Clean Single-Surface Surfer Footer Wave & Wave-Slope Physics
     ======================================================================== */
  class SurferWave {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.bar = canvas.closest('.home-portfolio-bar');
      this.ctaEl = this.bar ? this.bar.querySelector('.home-portfolio-cta') : null;
      this.surferEl = document.getElementById('surfer-figure');

      this.wavelength = 480;
      this.amplitude = 9;
      this.speed = 0.085;
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.isHovered = false;

      this.cursorInBar = false;
      this.cursorX = 0;
      this.cursorY = 0;
      this.smoothCursorX = 0;
      this.cursorStrength = 0;

      this.minX = 62;
      this.maxX = 280;
      this.surferX = 160;
      this.surferVx = 0;
      this.smoothAngle = 0;

      this.resize(true);
      this.bindEvents();
    }

    resize(isInitial) {
      const rect = this.bar.getBoundingClientRect();
      this.width = Math.max(rect.width, 1);
      this.height = Math.max(rect.height, 1);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.minX = 62;
      if (this.ctaEl) {
        const ctaRect = this.ctaEl.getBoundingClientRect();
        const ctaLeft = ctaRect.left - rect.left;
        this.maxX = Math.max(this.minX + 30, ctaLeft - 78);
      } else {
        this.maxX = Math.max(this.minX + 30, this.width * 0.55);
      }

      if (isInitial) {
        this.surferX = Math.min(Math.max(this.width * 0.16, this.minX + 20), this.maxX - 20);
      } else {
        this.surferX = Math.min(Math.max(this.surferX, this.minX), this.maxX);
      }
    }

    bindEvents() {
      if (!this.bar) return;

      this.bar.addEventListener('pointerenter', () => {
        this.isHovered = true;
        this.cursorInBar = true;
      });

      this.bar.addEventListener('pointerleave', () => {
        this.isHovered = false;
        this.cursorInBar = false;
      });

      this.bar.addEventListener('pointermove', (e) => {
        const rect = this.bar.getBoundingClientRect();
        this.cursorX = e.clientX - rect.left;
        this.cursorY = e.clientY - rect.top;
        this.cursorInBar = true;
      });

      this.bar.addEventListener('focusin', () => {
        this.isHovered = true;
      });

      this.bar.addEventListener('focusout', () => {
        this.isHovered = false;
      });

      window.addEventListener('resize', () => this.resize(false));
    }

    swellOffsetAt(x) {
      if (this.cursorStrength <= 0.002) return 0;
      const dx = x - this.smoothCursorX;
      const radius = 105;
      return -Math.exp(-(dx * dx) / (2 * radius * radius)) * 16 * this.cursorStrength;
    }

    waveYAt(x, travelX) {
      const k = (Math.PI * 2) / this.wavelength;
      const baseLine = this.height - 26;
      return baseLine + Math.sin((x - travelX) * k) * this.amplitude + this.swellOffsetAt(x);
    }

    draw(timeSec, dt) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const clampedDt = Math.min(dt || 0.016, 0.05);
      const stepScale = clampedDt * 60;

      if (this.cursorInBar && this.cursorStrength < 0.02) {
        this.smoothCursorX = this.cursorX;
      } else if (this.cursorInBar) {
        this.smoothCursorX += (this.cursorX - this.smoothCursorX) * 0.12;
      }
      this.cursorStrength += ((this.cursorInBar ? 1 : 0) - this.cursorStrength) * 0.07;

      const travelX = timeSec * this.speed * 210;
      const currentWaveY = this.waveYAt(this.surferX, travelX);
      const surferCenterY = currentWaveY - 30;
      const distToSurfer = Math.hypot(this.cursorX - this.surferX, this.cursorY - surferCenterY);

      // Wave-slope surfing physics
      const swellLeft = this.swellOffsetAt(this.surferX - 6);
      const swellRight = this.swellOffsetAt(this.surferX + 6);
      const swellSlope = (swellRight - swellLeft) / 12;
      this.surferVx += swellSlope * 1.45 * stepScale;

      // Direct hover boost
      if (this.cursorInBar && distToSurfer < 56 && this.surferX < this.maxX - 4) {
        this.surferVx += 0.14 * stepScale;
      }

      this.surferVx *= Math.pow(0.94, stepScale);
      this.surferVx = Math.max(-3.6, Math.min(3.6, this.surferVx));
      if (Math.abs(this.surferVx) < 0.008) this.surferVx = 0;

      this.surferX += this.surferVx * stepScale;

      if (this.surferX < this.minX) {
        this.surferX = this.minX;
        if (this.surferVx < 0) this.surferVx = 0;
      } else if (this.surferX > this.maxX) {
        this.surferX = this.maxX;
        if (this.surferVx > 0) this.surferVx = 0;
      }

      // Draw clean single-surface Turquoise wave
      ctx.clearRect(0, 0, w, h);

      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 8; x += 6) {
        ctx.lineTo(x, this.waveYAt(x, travelX));
      }
      ctx.lineTo(w, h);
      ctx.closePath();

      ctx.fillStyle = CYAN;
      ctx.fill();

      // Position surfer via GPU transform
      if (this.surferEl) {
        const surfWaveY = this.waveYAt(this.surferX, travelX);
        const yLeft = this.waveYAt(this.surferX - 8, travelX);
        const yRight = this.waveYAt(this.surferX + 8, travelX);
        const slopeAngle = (Math.atan2(yRight - yLeft, 16) * 180) / Math.PI;
        const targetAngle = slopeAngle * 0.78 + this.surferVx * 0.85;

        this.smoothAngle += (targetAngle - this.smoothAngle) * 0.14;

        this.surferEl.style.transform =
          `translate3d(${this.surferX.toFixed(3)}px, ${surfWaveY.toFixed(3)}px, 0) ` +
          `translate(-50%, -92%) ` +
          `rotate(${this.smoothAngle.toFixed(3)}deg)`;
      }
    }
  }

  /* ========================================================================
     3. Interactive Click-to-Spin for All Non-Nav Stars
     ======================================================================== */
  function bindStarSpins() {
    document.addEventListener('click', (event) => {
      const star = event.target && event.target.closest
        ? event.target.closest('.star-icon:not(.nav-star)')
        : null;
      if (!star) return;
      event.stopPropagation();
      const nextDeg = (parseInt(star.dataset.spinDeg || '0', 10) || 0) + 360;
      star.dataset.spinDeg = String(nextDeg);
      star.style.transform = `rotate(${nextDeg}deg)`;
    }, true);
  }

  function initWaveFields() {
    bindStarSpins();

    const bgCanvases = Array.from(document.querySelectorAll('canvas[data-wave-canvas]'));
    const surferCanvases = Array.from(document.querySelectorAll('canvas[data-surfer-wave]'));

    const fields = bgCanvases.map((canvas) => new WaveField(canvas));
    const surferWaves = surferCanvases.map((canvas) => new SurferWave(canvas));

    if (!fields.length && !surferWaves.length) return;

    fields.forEach((field) => field.draw(0));
    surferWaves.forEach((sw) => sw.draw(0, 0.016));

    if (prefersReducedMotion.matches) {
      return;
    }

    const startTime = performance.now();
    let lastTime = startTime;

    function tick(now) {
      const elapsedSec = (now - startTime) / 1000;
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      for (let i = 0; i < fields.length; i++) {
        fields[i].draw(elapsedSec);
      }
      for (let i = 0; i < surferWaves.length; i++) {
        surferWaves[i].draw(elapsedSec, dt);
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWaveFields);
  } else {
    initWaveFields();
  }
})();
