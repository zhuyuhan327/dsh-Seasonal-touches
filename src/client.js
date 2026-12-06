// The Harness browser loader runs this lazy CommonJS factory with its own React.
window.__ModuleLoader__.load({
  id: 'dsh-seasonal-touches',
  factory(require) {
    const React = require('react');
    const { createElement: h, useEffect, useId, useRef, useState, useSyncExternalStore } = React;
    const ID = 'dsh-seasonal-touches';
    const SKY = 120;
    const RIM = 10;
    const BLEED = 8;
    const SEASONS = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer',
      'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];

    const copy = {
      zh: {
        title: '输入框四季天气',
        description: '根据设备的本地月份，在输入框及上方呈现四季天气与打字联动动效。',
        'hide.spring': '隐藏春花', 'hide.summer': '隐藏夏雨',
        'hide.autumn': '隐藏秋叶', 'hide.winter': '隐藏冬雪',
        failed: '保存失败，请重试。',
      },
      en: {
        title: 'Seasonal weather',
        description: 'Show interactive seasonal weather and typing effects around the composer based on your local month.',
        'hide.spring': 'Hide petals', 'hide.summer': 'Hide rain',
        'hide.autumn': 'Hide leaves', 'hide.winter': 'Hide snow',
        failed: 'Could not save. Try again.',
      },
    };

    const styles = `
      .dsh-weather-layer {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .dsh-weather-layer canvas {
        position: absolute;
        inset: -${SKY}px 0 auto;
        width: 100%;
        height: ${SKY + RIM}px;
        pointer-events: none;
      }
      .dsh-weather-dismiss {
        position: absolute;
        inset-inline-end: 6px;
        bottom: 73px;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        min-height: 28px;
        padding: 3px 10px;
        border: 1px solid var(--dsw-alias-border-l2, #80808055);
        border-radius: 999px;
        background: var(--dsw-specific-input-major, Canvas);
        color: var(--dsw-alias-label-secondary, CanvasText);
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
        box-shadow: var(--dsw-elevation-soft);
        backdrop-filter: blur(8px);
        cursor: pointer;
        opacity: 0;
        pointer-events: none;
        transition: opacity 160ms ease, color 140ms ease, border-color 140ms ease;
      }
      .dsh-weather-layer[data-near] .dsh-weather-dismiss,
      .dsh-weather-dismiss:focus-visible {
        opacity: 1;
        pointer-events: auto;
      }
      .dsh-weather-dismiss:hover { color: var(--dsw-alias-label-primary, CanvasText); }
      .dsh-weather-dismiss:focus-visible,
      .dsh-weather-switch:focus-visible {
        outline: 2px solid var(--dsw-alias-state-business-primary, Highlight);
        outline-offset: 3px;
      }
      .dsh-weather-setting {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        min-height: 32px;
        color: var(--dsw-alias-label-primary, CanvasText);
      }
      .dsh-weather-description, .dsh-weather-failure {
        display: block;
        margin: 4px 0 0;
        font-size: 12px;
        line-height: 18px;
        color: var(--dsw-alias-label-secondary, CanvasText);
      }
      .dsh-weather-failure { color: var(--dsw-alias-state-danger, #c74747); }
      .dsh-weather-switch {
        appearance: none;
        position: relative;
        flex: none;
        width: 36px;
        height: 20px;
        margin: 0;
        border: 1px solid var(--dsw-alias-border-l2, #80808055);
        border-radius: 999px;
        background: var(--dsw-alias-label-caption, #737881);
        cursor: pointer;
        transition: background-color 140ms ease;
      }
      .dsh-weather-switch::before {
        content: '';
        position: absolute;
        inset: 2px auto auto 2px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: white;
        transition: transform 140ms ease;
      }
      .dsh-weather-switch:checked { background: var(--dsw-alias-state-business-primary, #3368eb); }
      .dsh-weather-switch:checked::before { transform: translateX(16px); }
      .dsh-weather-switch:disabled { opacity: .55; cursor: default; }
      @media (hover: none) {
        .dsh-weather-dismiss { opacity: 1; pointer-events: auto; }
      }
      @media (prefers-reduced-motion: reduce) {
        .dsh-weather-dismiss,
        .dsh-weather-switch,
        .dsh-weather-switch::before { transition: none; }
      }
      @media (forced-colors: active) {
        .dsh-weather-layer canvas { display: none; }
        .dsh-weather-switch { appearance: auto; }
        .dsh-weather-switch::before { content: none; }
      }
    `;

    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const smoothstep = (e0, e1, x) => {
      const t = clamp((x - e0) / (e1 - e0), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const rand = (lo, hi) => lo + Math.random() * (hi - lo);

    function roundedRectPath(ctx, x, y, w, h, r) {
      const rr = clamp(r, 0, Math.min(w, h) * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.arcTo(x + w, y, x + w, y + rr, rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
      ctx.lineTo(x + rr, y + h);
      ctx.arcTo(x, y + h, x, y + h - rr, rr);
      ctx.lineTo(x, y + rr);
      ctx.arcTo(x, y, x + rr, y, rr);
      ctx.closePath();
    }

    function perimeterLength(w, h, r) {
      const rr = clamp(r, 0, Math.min(w, h) * 0.5);
      return 2 * Math.max(0, w - 2 * rr) + 2 * Math.max(0, h - 2 * rr) + 2 * Math.PI * rr;
    }

    // 顺时针采样圆角矩形边框上的点（从上边左圆角终点开始）
    function samplePerimeter(dist, w, h, r) {
      const rr = clamp(r, 0, Math.min(w, h) * 0.5);
      const top = Math.max(0, w - 2 * rr);
      const side = Math.max(0, h - 2 * rr);
      const arc = Math.PI * 0.5 * rr;
      const total = 2 * top + 2 * side + 4 * arc;
      if (total <= 0) return { x: 0, y: 0 };
      let d = ((dist % total) + total) % total;

      if (d <= top) return { x: rr + d, y: 0 };
      d -= top;
      if (d <= arc) {
        const a = -Math.PI * 0.5 + (d / Math.max(1e-4, arc)) * Math.PI * 0.5;
        return { x: w - rr + Math.cos(a) * rr, y: rr + Math.sin(a) * rr };
      }
      d -= arc;
      if (d <= side) return { x: w, y: rr + d };
      d -= side;
      if (d <= arc) {
        const a = (d / Math.max(1e-4, arc)) * Math.PI * 0.5;
        return { x: w - rr + Math.cos(a) * rr, y: h - rr + Math.sin(a) * rr };
      }
      d -= arc;
      if (d <= top) return { x: w - rr - d, y: h };
      d -= top;
      if (d <= arc) {
        const a = Math.PI * 0.5 + (d / Math.max(1e-4, arc)) * Math.PI * 0.5;
        return { x: rr + Math.cos(a) * rr, y: h - rr + Math.sin(a) * rr };
      }
      d -= arc;
      if (d <= side) return { x: 0, y: h - rr - d };
      d -= side;
      const a = Math.PI + (d / Math.max(1e-4, arc)) * Math.PI * 0.5;
      return { x: rr + Math.cos(a) * rr, y: rr + Math.sin(a) * rr };
    }

    function tracePerimeterArc(ctx, ox, oy, w, h, r, startDist, length, steps = 28) {
      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const pt = samplePerimeter(startDist + (length * i) / steps, w, h, r);
        if (i === 0) ctx.moveTo(ox + pt.x, oy + pt.y);
        else ctx.lineTo(ox + pt.x, oy + pt.y);
      }
    }

    function strokePerimeterRibbon(ctx, ox, oy, w, h, r, centerDist, halfLen, color, lineWidth, alpha, steps = 26) {
      if (halfLen <= 1 || alpha <= 0.005) return;
      const startPt = samplePerimeter(centerDist - halfLen, w, h, r);
      const endPt = samplePerimeter(centerDist + halfLen, w, h, r);
      const grad = ctx.createLinearGradient(ox + startPt.x, oy + startPt.y, ox + endPt.x, oy + endPt.y);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, color);
      grad.addColorStop(1, 'transparent');
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = grad;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      tracePerimeterArc(ctx, ox, oy, w, h, r, centerDist - halfLen, halfLen * 2, steps);
      ctx.stroke();
      ctx.restore();
    }

    function makeSprite(w, h, draw) {
      const dpr = 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(w * dpr);
      canvas.height = Math.ceil(h * dpr);
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      draw(ctx, w, h);
      return { canvas, w, h };
    }

    function drawSakuraShape(ctx, slender) {
      ctx.beginPath();
      if (!slender) {
        ctx.moveTo(-9.5, 0);
        ctx.bezierCurveTo(-5.2, -6.2, 4.6, -7.8, 9.6, -3.5);
        ctx.quadraticCurveTo(8.1, -1.2, 6.2, 0);
        ctx.quadraticCurveTo(8.1, 1.2, 9.6, 3.5);
        ctx.bezierCurveTo(4.6, 7.8, -5.2, 6.2, -9.5, 0);
      } else {
        ctx.moveTo(-9.8, 0.8);
        ctx.bezierCurveTo(-4.4, -5.8, 5.2, -5.6, 9.8, -1.8);
        ctx.quadraticCurveTo(7.4, -0.3, 6.6, 0.6);
        ctx.quadraticCurveTo(8.4, 1.6, 8.9, 2.7);
        ctx.bezierCurveTo(3.2, 5.4, -4.8, 4.4, -9.8, 0.8);
      }
      ctx.closePath();
    }

    function drawMapleLeaf(ctx, base, tip, vein) {
      ctx.save();
      if (vein) {
        ctx.beginPath();
        ctx.moveTo(0, 5.2);
        ctx.quadraticCurveTo(-0.5, 9.5, -1.8, 12.6);
        ctx.strokeStyle = vein;
        ctx.lineWidth = 1.05;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, 5.4);
      ctx.lineTo(-4.2, 6.6);
      ctx.lineTo(-7.8, 4.8);
      ctx.lineTo(-5.8, 2.5);
      ctx.lineTo(-11.4, -0.6);
      ctx.lineTo(-8.4, -2.5);
      ctx.lineTo(-9.8, -5.4);
      ctx.lineTo(-4.6, -3.8);
      ctx.lineTo(-5.2, -8.8);
      ctx.lineTo(-2.4, -7.2);
      ctx.lineTo(0, -12.6);
      ctx.lineTo(2.4, -7.2);
      ctx.lineTo(5.2, -8.8);
      ctx.lineTo(4.6, -3.8);
      ctx.lineTo(9.8, -5.4);
      ctx.lineTo(8.4, -2.5);
      ctx.lineTo(11.4, -0.6);
      ctx.lineTo(5.8, 2.5);
      ctx.lineTo(7.8, 4.8);
      ctx.lineTo(4.2, 6.6);
      ctx.closePath();

      const grad = ctx.createRadialGradient(0, 2, 1.2, 0, -2, 13.5);
      grad.addColorStop(0, base);
      grad.addColorStop(1, tip);
      ctx.fillStyle = grad;
      ctx.fill();

      if (vein) {
        ctx.strokeStyle = vein;
        ctx.lineWidth = 0.65;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 4.6); ctx.lineTo(0, -9.8);
        ctx.moveTo(0, 3.6); ctx.lineTo(-7.8, -1.6);
        ctx.moveTo(0, 3.6); ctx.lineTo(7.8, -1.6);
        ctx.moveTo(0, 4.4); ctx.lineTo(-5.4, 4.2);
        ctx.moveTo(0, 4.4); ctx.lineTo(5.4, 4.2);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawGinkgoLeaf(ctx, base, tip, vein) {
      ctx.save();
      if (vein) {
        ctx.beginPath();
        ctx.moveTo(0, 4.8);
        ctx.quadraticCurveTo(0.8, 8.8, 2.2, 11.8);
        ctx.strokeStyle = vein;
        ctx.lineWidth = 0.95;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, 5.4);
      ctx.bezierCurveTo(-5.5, 2.4, -10.8, -1.8, -10.2, -6.2);
      ctx.bezierCurveTo(-8.4, -9.8, -3.2, -10.4, -0.9, -7.8);
      ctx.quadraticCurveTo(0, -6.2, 0.9, -7.8);
      ctx.bezierCurveTo(3.2, -10.4, 8.4, -9.8, 10.2, -6.2);
      ctx.bezierCurveTo(10.8, -1.8, 5.5, 2.4, 0, 5.4);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, 5.5, 0, -10.5);
      grad.addColorStop(0, base);
      grad.addColorStop(1, tip);
      ctx.fillStyle = grad;
      ctx.fill();

      if (vein) {
        ctx.strokeStyle = vein;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        for (const ang of [-0.62, -0.34, -0.14, 0.14, 0.34, 0.62]) {
          ctx.moveTo(0, 4.4);
          ctx.lineTo(Math.sin(ang) * 10.8, 4.4 - Math.cos(ang) * 11.4);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawBirchLeaf(ctx, base, tip, vein) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-10.5, 0.5);
      ctx.quadraticCurveTo(-8.2, 0.2, -7.2, 0);
      ctx.strokeStyle = vein;
      ctx.lineWidth = 0.95;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-7.6, 0);
      ctx.bezierCurveTo(-3.4, -7.2, 5.2, -6.2, 10.8, -0.8);
      ctx.bezierCurveTo(5.6, 6.2, -3.2, 6.8, -7.6, 0);
      ctx.closePath();

      const grad = ctx.createLinearGradient(-7.6, 0, 10.8, -0.8);
      grad.addColorStop(0, base);
      grad.addColorStop(1, tip);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = vein;
      ctx.lineWidth = 0.58;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7.2, 0);
      ctx.quadraticCurveTo(1.2, -0.4, 8.6, -0.7);
      ctx.moveTo(-3.2, -0.2); ctx.lineTo(0.2, -3.3);
      ctx.moveTo(-2.6, 0.1); ctx.lineTo(0.6, 3.1);
      ctx.moveTo(1.4, -0.4); ctx.lineTo(4.6, -2.7);
      ctx.moveTo(1.8, -0.2); ctx.lineTo(4.9, 2.3);
      ctx.stroke();
      ctx.restore();
    }

    function drawSnowCrystal(ctx, variant, dark) {
      const r = 10.5;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const strokeCrystal = (color, width, blur) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.shadowColor = blur ? (dark ? 'rgba(180,222,255,0.75)' : 'rgba(104,148,194,0.45)') : 'transparent';
        ctx.shadowBlur = blur;
        for (let i = 0; i < 6; i += 1) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -r);
          if (variant === 0) {
            ctx.moveTo(0, -r * 0.42); ctx.lineTo(-r * 0.28, -r * 0.65);
            ctx.moveTo(0, -r * 0.42); ctx.lineTo(r * 0.28, -r * 0.65);
            ctx.moveTo(0, -r * 0.72); ctx.lineTo(-r * 0.2, -r * 0.88);
            ctx.moveTo(0, -r * 0.72); ctx.lineTo(r * 0.2, -r * 0.88);
          } else {
            ctx.moveTo(0, -r * 0.34); ctx.lineTo(-r * 0.24, -r * 0.54);
            ctx.moveTo(0, -r * 0.34); ctx.lineTo(r * 0.24, -r * 0.54);
            ctx.moveTo(0, -r * 0.66); ctx.lineTo(-r * 0.16, -r * 0.82);
            ctx.moveTo(0, -r * 0.66); ctx.lineTo(r * 0.16, -r * 0.82);
          }
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        const cr = variant === 0 ? 2.4 : 3.0;
        for (let i = 0; i < 6; i += 1) {
          const a = (i * Math.PI) / 3;
          const px = Math.sin(a) * cr;
          const py = -Math.cos(a) * cr;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      };

      if (!dark) {
        strokeCrystal('rgba(98, 144, 192, 0.68)', 1.75, 1.5);
        strokeCrystal('rgba(255, 255, 255, 0.96)', 0.9, 0);
      } else {
        strokeCrystal('rgba(232, 245, 255, 0.96)', 1.05, 3);
      }
      ctx.restore();
    }

    function buildSprites(season, dark) {
      if (season === 'spring') {
        const palettes = dark
          ? [
              ['#ec669a', '#ffa4c6', '#ffeaf2', 'rgba(255,255,255,0.58)'],
              ['#f486b0', '#ffbdd5', '#fff4f8', 'rgba(255,255,255,0.65)'],
              ['#e0558a', '#f790b8', '#ffd9e8', 'rgba(255,250,252,0.52)'],
            ]
          : [
              ['#d64d82', '#ef87b0', '#fbd5e3', 'rgba(255,250,252,0.55)'],
              ['#e46c9b', '#f5a5c4', '#fde6ef', 'rgba(255,252,253,0.6)'],
              ['#c33f73', '#e2749f', '#f6c2d7', 'rgba(255,246,250,0.5)'],
            ];
        const petals = [];
        for (const [base, mid, tip, sheen] of palettes) {
          for (const slender of [false, true]) {
            petals.push(makeSprite(24, 20, (ctx, w, h) => {
              ctx.translate(w / 2, h / 2);
              drawSakuraShape(ctx, slender);
              const grad = ctx.createLinearGradient(-9.5, 0, 9.6, 0);
              grad.addColorStop(0, base);
              grad.addColorStop(0.52, mid);
              grad.addColorStop(1, tip);
              ctx.fillStyle = grad;
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(-6.2, 0.1);
              ctx.quadraticCurveTo(0.2, -1.6, 5.2, -0.7);
              ctx.strokeStyle = sheen;
              ctx.lineWidth = 0.9;
              ctx.lineCap = 'round';
              ctx.stroke();
            }));
          }
        }
        const mote = makeSprite(14, 14, (ctx, w, h) => {
          const g = ctx.createRadialGradient(w / 2, h / 2, 0.4, w / 2, h / 2, w / 2);
          if (dark) {
            g.addColorStop(0, 'rgba(255, 236, 244, 0.94)');
            g.addColorStop(0.45, 'rgba(255, 186, 212, 0.36)');
            g.addColorStop(1, 'rgba(255, 186, 212, 0)');
          } else {
            g.addColorStop(0, 'rgba(242, 132, 174, 0.85)');
            g.addColorStop(0.5, 'rgba(255, 198, 218, 0.32)');
            g.addColorStop(1, 'rgba(255, 198, 218, 0)');
          }
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        });
        return { petals, mote };
      }

      if (season === 'summer') {
        const layers = dark
          ? [
              { tail: 'rgba(116,184,236,0)', mid: 'rgba(136,204,248,0.48)', tip: 'rgba(208,240,255,0.86)', lw: 0.95 },
              { tail: 'rgba(132,202,250,0)', mid: 'rgba(160,218,255,0.72)', tip: 'rgba(236,249,255,0.96)', lw: 1.28 },
              { tail: 'rgba(164,220,255,0)', mid: 'rgba(192,235,255,0.86)', tip: 'rgba(255,255,255,1)', lw: 1.62 },
            ]
          : [
              { tail: 'rgba(72,148,210,0)', mid: 'rgba(66,144,208,0.46)', tip: 'rgba(48,128,196,0.78)', lw: 0.98 },
              { tail: 'rgba(54,132,198,0)', mid: 'rgba(44,124,196,0.68)', tip: 'rgba(28,104,176,0.92)', lw: 1.3 },
              { tail: 'rgba(40,118,188,0)', mid: 'rgba(32,110,184,0.82)', tip: 'rgba(140,208,255,0.98)', lw: 1.65 },
            ];
        const drops = layers.map(({ tail, mid, tip, lw }) => makeSprite(10, 38, (ctx, w, h) => {
          const cx = w / 2;
          const grad = ctx.createLinearGradient(cx, 2, cx, h - 3);
          grad.addColorStop(0, tail);
          grad.addColorStop(0.58, mid);
          grad.addColorStop(1, tip);
          ctx.beginPath();
          ctx.moveTo(cx, 2);
          ctx.lineTo(cx, h - 3.5);
          ctx.strokeStyle = grad;
          ctx.lineWidth = lw;
          ctx.lineCap = 'round';
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(cx, h - 3.5, lw * 0.62, 0, Math.PI * 2);
          ctx.fillStyle = tip;
          ctx.fill();
        }));

        const bead = makeSprite(14, 14, (ctx, w, h) => {
          const cx = w / 2;
          const cy = h / 2;
          // 柔和玻璃水珠阴影（下沿微折射）
          ctx.beginPath();
          ctx.arc(cx, cy + 0.7, 4.4, 0, Math.PI * 2);
          ctx.fillStyle = dark ? 'rgba(10, 26, 48, 0.36)' : 'rgba(34, 92, 152, 0.22)';
          ctx.fill();
          // 透亮水珠主体
          const g = ctx.createRadialGradient(cx - 1.3, cy - 1.4, 0.4, cx, cy, 4.3);
          if (dark) {
            g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
            g.addColorStop(0.35, 'rgba(164, 222, 255, 0.66)');
            g.addColorStop(0.82, 'rgba(92, 174, 236, 0.32)');
            g.addColorStop(1, 'rgba(180, 232, 255, 0.52)');
          } else {
            g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
            g.addColorStop(0.38, 'rgba(96, 172, 232, 0.56)');
            g.addColorStop(0.84, 'rgba(54, 134, 202, 0.34)');
            g.addColorStop(1, 'rgba(42, 118, 186, 0.52)');
          }
          ctx.beginPath();
          ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
          // 顶部高光点
          ctx.beginPath();
          ctx.ellipse(cx - 1.4, cy - 1.5, 1.2, 0.8, -0.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.fill();
        });
        return { drops, bead };
      }

      if (season === 'autumn') {
        const specs = dark
          ? [
              { kind: 'maple', base: '#ff9648', tip: '#e34232', vein: 'rgba(120,30,18,0.58)' },
              { kind: 'maple', base: '#ffb14a', tip: '#e85f2a', vein: 'rgba(128,42,16,0.55)' },
              { kind: 'ginkgo', base: '#e0a02c', tip: '#ffd966', vein: 'rgba(148,96,18,0.48)' },
              { kind: 'ginkgo', base: '#eb9a34', tip: '#ffe27a', vein: 'rgba(154,90,18,0.46)' },
              { kind: 'birch', base: '#e57628', tip: '#ffbd59', vein: 'rgba(116,48,14,0.52)' },
              { kind: 'birch', base: '#d95e26', tip: '#ffa147', vein: 'rgba(112,38,14,0.54)' },
            ]
          : [
              { kind: 'maple', base: '#e36e28', tip: '#b82920', vein: 'rgba(92,24,14,0.55)' },
              { kind: 'maple', base: '#e6842a', tip: '#c4421c', vein: 'rgba(98,32,14,0.52)' },
              { kind: 'ginkgo', base: '#c48316', tip: '#ebb738', vein: 'rgba(118,74,10,0.48)' },
              { kind: 'ginkgo', base: '#cf8b1c', tip: '#f0c248', vein: 'rgba(124,78,12,0.46)' },
              { kind: 'birch', base: '#be5816', tip: '#e08e32', vein: 'rgba(92,36,10,0.52)' },
              { kind: 'birch', base: '#a94216', tip: '#d47024', vein: 'rgba(88,28,10,0.54)' },
            ];
        const leaves = specs.map(({ kind, base, tip, vein }) => makeSprite(30, 30, (ctx, w, h) => {
          ctx.translate(w / 2, h / 2);
          if (kind === 'maple') drawMapleLeaf(ctx, base, tip, vein);
          else if (kind === 'ginkgo') drawGinkgoLeaf(ctx, base, tip, vein);
          else drawBirchLeaf(ctx, base, tip, vein);
        }));
        // 输入框四角柔和剪影叶影
        const shadowMaple = makeSprite(34, 34, (ctx, w, h) => {
          ctx.translate(w / 2, h / 2);
          const col = dark ? 'rgba(255, 168, 76, 0.85)' : 'rgba(182, 92, 24, 0.85)';
          drawMapleLeaf(ctx, col, col, null);
        });
        const shadowGinkgo = makeSprite(34, 34, (ctx, w, h) => {
          ctx.translate(w / 2, h / 2);
          const col = dark ? 'rgba(255, 206, 98, 0.85)' : 'rgba(196, 128, 22, 0.85)';
          drawGinkgoLeaf(ctx, col, col, null);
        });
        const ember = makeSprite(14, 14, (ctx, w, h) => {
          const g = ctx.createRadialGradient(w / 2, h / 2, 0.4, w / 2, h / 2, w / 2);
          if (dark) {
            g.addColorStop(0, 'rgba(255, 242, 198, 0.98)');
            g.addColorStop(0.42, 'rgba(255, 178, 72, 0.56)');
            g.addColorStop(1, 'rgba(255, 140, 42, 0)');
          } else {
            g.addColorStop(0, 'rgba(255, 232, 156, 0.96)');
            g.addColorStop(0.48, 'rgba(224, 134, 34, 0.58)');
            g.addColorStop(1, 'rgba(224, 134, 34, 0)');
          }
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        });
        return { leaves, shadowMaple, shadowGinkgo, ember };
      }

      // winter
      const bokeh = makeSprite(18, 18, (ctx, w, h) => {
        const cx = w / 2;
        const g = ctx.createRadialGradient(cx, cx, 0.5, cx, cx, cx);
        if (dark) {
          g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
          g.addColorStop(0.38, 'rgba(218, 236, 255, 0.58)');
          g.addColorStop(0.75, 'rgba(176, 210, 248, 0.18)');
          g.addColorStop(1, 'rgba(176, 210, 248, 0)');
        } else {
          g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
          g.addColorStop(0.36, 'rgba(148, 186, 224, 0.72)');
          g.addColorStop(0.72, 'rgba(98, 142, 190, 0.36)');
          g.addColorStop(1, 'rgba(98, 142, 190, 0)');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      const flake = makeSprite(14, 14, (ctx, w, h) => {
        const cx = w / 2;
        const g = ctx.createRadialGradient(cx, cx, 0.6, cx, cx, 5.4);
        if (dark) {
          g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
          g.addColorStop(0.55, 'rgba(226, 242, 255, 0.85)');
          g.addColorStop(1, 'rgba(196, 224, 255, 0)');
        } else {
          g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
          g.addColorStop(0.46, 'rgba(130, 172, 214, 0.88)');
          g.addColorStop(0.82, 'rgba(84, 130, 178, 0.44)');
          g.addColorStop(1, 'rgba(84, 130, 178, 0)');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      const crystals = [0, 1].map(v => makeSprite(28, 28, (ctx, w, h) => {
        ctx.translate(w / 2, h / 2);
        drawSnowCrystal(ctx, v, dark);
      }));
      const sparkle = makeSprite(16, 16, (ctx, w, h) => {
        const cx = w / 2;
        ctx.translate(cx, cx);
        const color = dark ? 'rgba(244, 250, 255, 0.98)' : 'rgba(118, 164, 212, 0.92)';
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -6.5);
        ctx.quadraticCurveTo(0.8, -0.8, 6.5, 0);
        ctx.quadraticCurveTo(0.8, 0.8, 0, 6.5);
        ctx.quadraticCurveTo(-0.8, 0.8, -6.5, 0);
        ctx.quadraticCurveTo(-0.8, -0.8, 0, -6.5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, 1.35, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 1)';
        ctx.fill();
      });
      const hearthMote = makeSprite(14, 14, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 0.4, w / 2, h / 2, w / 2);
        if (dark) {
          g.addColorStop(0, 'rgba(255, 245, 210, 0.98)');
          g.addColorStop(0.45, 'rgba(255, 184, 92, 0.58)');
          g.addColorStop(1, 'rgba(255, 148, 56, 0)');
        } else {
          g.addColorStop(0, 'rgba(255, 236, 174, 0.96)');
          g.addColorStop(0.5, 'rgba(232, 142, 42, 0.56)');
          g.addColorStop(1, 'rgba(232, 142, 42, 0)');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      return { bokeh, flake, crystals, sparkle, hearthMote };
    }

    function rimCurve(x, width, corner) {
      const r = clamp(corner, 6, Math.min(28, width * 0.25));
      if (x < r) {
        const dx = r - x;
        const drop = r - Math.sqrt(Math.max(0, r * r - dx * dx));
        return { y: SKY + Math.min(drop * 0.62, 4.2), edge: smoothstep(r * 0.16, r * 0.96, x) };
      }
      if (x > width - r) {
        const dx = x - (width - r);
        const drop = r - Math.sqrt(Math.max(0, r * r - dx * dx));
        return { y: SKY + Math.min(drop * 0.62, 4.2), edge: smoothstep(r * 0.16, r * 0.96, width - x) };
      }
      return { y: SKY, edge: 1 };
    }

    function buildSnowProfile(width, corner) {
      const step = 2;
      const len = Math.max(2, Math.ceil(width / step) + 1);
      const topY = new Float32Array(len);
      const baseY = new Float32Array(len);
      for (let i = 0; i < len; i += 1) {
        const x = Math.min(width, i * step);
        const { y: rimY, edge } = rimCurve(x, width, corner);
        const mound =
          4.5 +
          1.85 * Math.sin(x * 0.017 + 0.7) +
          1.15 * Math.sin(x * 0.043 + 2.1) +
          0.55 * Math.cos(x * 0.091) +
          0.22 * Math.sin(x * 0.165);
        const thickness = edge * mound;
        topY[i] = rimY + 0.8 - thickness;
        baseY[i] = rimY + 0.9 + edge * 3.2;
      }
      return { step, len, topY, baseY };
    }

    function snowSurfaceAt(profile, x) {
      if (!profile) return SKY;
      const idx = clamp(Math.round(x / profile.step), 0, profile.len - 1);
      return profile.topY[idx];
    }

    function getWind(season, t, x, y) {
      if (season === 'spring') {
        const gust = 11 * Math.sin(t * 0.44) + 7 * Math.sin(t * 0.91 + 1.4);
        const eddy = 5.5 * Math.sin(x * 0.013 + t * 0.75 + y * 0.018);
        return { wx: 15 + gust + eddy, wy: -2.2 * Math.sin(t * 0.62 + x * 0.011) };
      }
      if (season === 'summer') {
        const gust = -12 * Math.sin(t * 0.38) - 6 * Math.sin(t * 1.15 + 0.8);
        return { wx: -24 + gust, wy: 0 };
      }
      if (season === 'autumn') {
        const gust = 18 * Math.sin(t * 0.36) + 11 * Math.sin(t * 0.84 + 2.1);
        const swirl = 8 * Math.sin(x * 0.011 + t * 0.68);
        return { wx: 23 + gust + swirl, wy: -3.5 * Math.sin(t * 0.72 + x * 0.015) };
      }
      const gust = 8.5 * Math.sin(t * 0.32) + 4.5 * Math.sin(t * 0.78 + 1.1);
      const eddy = 4.2 * Math.cos(x * 0.014 + t * 0.52 + y * 0.02);
      return { wx: 6.5 + gust + eddy, wy: -1.8 * Math.sin(t * 0.48 + x * 0.014) };
    }

    function spawnParticle(season, width, warm) {
      const z = Math.random();
      const x = warm ? rand(-12, width + 12) : rand(-26, width + 26);
      const y = warm ? rand(4, SKY - 6) : rand(-24, -4);

      if (season === 'spring') {
        return {
          x, y, z,
          vx: rand(6, 18),
          vy: lerp(11, 21, z) * rand(0.82, 1.18),
          rot: rand(0, Math.PI * 2),
          vrot: rand(-1.3, 1.3),
          tilt: rand(0, Math.PI * 2),
          vtilt: rand(1.1, 2.3),
          sway: rand(0, Math.PI * 2),
          vsway: rand(1.2, 2.2),
          amp: lerp(12, 26, z),
          scale: lerp(0.32, 0.64, z) * rand(0.88, 1.14),
          variant: Math.floor(Math.random() * 6),
        };
      }
      if (season === 'summer') {
        const layer = z < 0.38 ? 0 : z < 0.78 ? 1 : 2;
        return {
          x, y: warm ? rand(0, SKY) : rand(-36, -6), z, layer,
          vx: -24 * lerp(0.75, 1.15, z),
          vy: lerp(135, 255, z) * rand(0.88, 1.14),
          len: lerp(0.55, 1.12, z) * rand(0.85, 1.15),
        };
      }
      if (season === 'autumn') {
        return {
          x, y, z,
          variant: Math.floor(Math.random() * 6),
          vx: rand(10, 26),
          vy: lerp(14, 24, z) * rand(0.85, 1.18),
          rot: rand(-0.6, 0.6),
          vrot: rand(-0.9, 0.9),
          tilt: rand(0, Math.PI * 2),
          vtilt: rand(0.9, 1.85),
          sway: rand(0, Math.PI * 2),
          vsway: rand(1.3, 2.3),
          amp: lerp(18, 36, z),
          tumbler: Math.random() < 0.28,
          scale: lerp(0.42, 0.72, z) * rand(0.9, 1.12),
        };
      }
      const kind = z > 0.72 && Math.random() < 0.62 ? 'crystal' : z < 0.4 ? 'bokeh' : 'flake';
      return {
        x, y, z, kind,
        variant: Math.floor(Math.random() * 2),
        vx: rand(-3, 9),
        vy: lerp(10, 24, z) * rand(0.8, 1.22),
        rot: rand(0, Math.PI * 2),
        vrot: rand(-0.85, 0.85),
        sway: rand(0, Math.PI * 2),
        vsway: rand(0.7, 1.5),
        amp: lerp(6, 16, z),
        scale: kind === 'crystal'
          ? lerp(0.32, 0.54, z) * rand(0.86, 1.16)
          : kind === 'bokeh'
            ? lerp(0.26, 0.48, z) * rand(0.85, 1.18)
            : lerp(0.28, 0.52, z) * rand(0.85, 1.18),
      };
    }

    function targetCount(season, width) {
      if (season === 'spring') return clamp(Math.round(width / 22), 16, 46);
      if (season === 'summer') return clamp(Math.round(width / 10.5), 32, 86);
      if (season === 'autumn') return clamp(Math.round(width / 22), 15, 38);
      return clamp(Math.round(width / 12.5), 26, 76);
    }

    function strokeInnerBloom(ctx, x, y, w, h, r, rgb, baseAlpha, spread) {
      if (baseAlpha <= 0.004) return;
      roundedRectPath(ctx, x, y, w, h, r);
      const passes = [
        { lw: spread, a: baseAlpha * 0.24 },
        { lw: spread * 0.56, a: baseAlpha * 0.44 },
        { lw: spread * 0.24, a: baseAlpha * 0.78 },
      ];
      for (const p of passes) {
        ctx.strokeStyle = `rgba(${rgb}, ${p.a})`;
        ctx.lineWidth = p.lw;
        ctx.stroke();
      }
    }

    // 构造春季四角枝蔓上的花苞节点
    function buildSpringBuds(width, cardH, corner) {
      if (cardH <= 0) return [];
      const r = clamp(corner, 10, Math.min(26, cardH * 0.45));
      const nodes = [
        // 左上角花枝（沿圆角外缘轻拂）
        { x: r + 32, y: SKY + 0.5, ang: -0.4, size: 5.4, delay: 0.04, open: 0, pop: 0, phase: 0.3 },
        { x: r + 14, y: SKY + 2.0, ang: -0.8, size: 6.4, delay: 0.18, open: 0, pop: 0, phase: 1.4 },
        { x: 4.5, y: SKY + r * 0.65, ang: -1.35, size: 5.6, delay: 0.34, open: 0, pop: 0, phase: 2.3 },
        { x: 1.2, y: SKY + r + 16, ang: -1.75, size: 4.8, delay: 0.54, open: 0, pop: 0, phase: 3.1 },
        // 右上角花枝
        { x: width - r - 30, y: SKY + 0.5, ang: 0.45, size: 5.6, delay: 0.08, open: 0, pop: 0, phase: 0.9 },
        { x: width - r - 12, y: SKY + 2.0, ang: 0.85, size: 6.2, delay: 0.24, open: 0, pop: 0, phase: 2.0 },
        { x: width - 4.5, y: SKY + r * 0.68, ang: 1.38, size: 5.4, delay: 0.42, open: 0, pop: 0, phase: 2.8 },
        { x: width - 1.2, y: SKY + r + 15, ang: 1.78, size: 4.6, delay: 0.6, open: 0, pop: 0, phase: 3.9 },
        // 底角轻巧点缀花苞（贴边不碰底部按钮）
        { x: r + 8, y: SKY + cardH - 1.2, ang: 2.4, size: 4.8, delay: 0.48, open: 0, pop: 0, phase: 4.2 },
        { x: width - r - 10, y: SKY + cardH - 1.2, ang: -2.4, size: 4.8, delay: 0.52, open: 0, pop: 0, phase: 5.1 },
      ];
      return nodes;
    }

    // 构造夏季附着在输入框边缘与角落的玻璃雨珠
    function seedGlassDrops(width, cardH, corner) {
      if (cardH <= 0) return [];
      const r = clamp(corner, 10, 26);
      const drops = [];
      // 左侧窗边雨珠
      for (let i = 0; i < 6; i += 1) {
        const y = SKY + lerp(r * 0.6, Math.max(r + 12, cardH - r * 0.9), (i + rand(0.1, 0.9)) / 6);
        drops.push(makeGlassDrop(rand(3.5, 11.5), y, 'side', width, cardH, r));
      }
      // 右侧窗边雨珠
      for (let i = 0; i < 6; i += 1) {
        const y = SKY + lerp(r * 0.6, Math.max(r + 12, cardH - r * 0.9), (i + rand(0.1, 0.9)) / 6);
        drops.push(makeGlassDrop(width - rand(3.5, 11.5), y, 'side', width, cardH, r));
      }
      // 上沿内侧凝结细水珠
      const topN = clamp(Math.round(width / 110), 4, 8);
      for (let i = 0; i < topN; i += 1) {
        const x = lerp(r + 14, width - r - 14, (i + rand(0.15, 0.85)) / topN);
        drops.push(makeGlassDrop(x, SKY + rand(2.5, 7.5), 'top', width, cardH, r));
      }
      return drops;
    }

    function makeGlassDrop(x, y, zone, width, cardH, r) {
      return {
        x, y,
        homeX: x,
        homeY: y,
        zone,
        r: rand(1.9, zone === 'top' ? 3.0 : 3.6),
        condense: rand(0.55, 1),
        sliding: false,
        vy: 0,
        shiver: 0,
        trailLen: 0,
        wait: rand(2.5, 9),
        phase: rand(0, Math.PI * 2),
      };
    }

    function seedCornerGlints(width, cardH, corner) {
      if (cardH <= 0) return [];
      const r = clamp(corner, 10, 26);
      const spots = [
        { x: r * 0.55, y: SKY + r * 0.55 },
        { x: width - r * 0.55, y: SKY + r * 0.55 },
        { x: 5, y: SKY + cardH * 0.52 },
        { x: width - 5, y: SKY + cardH * 0.48 },
        { x: r + 18, y: SKY + cardH - 2 },
        { x: width - r - 18, y: SKY + cardH - 2 },
      ];
      return spots.map((pt, i) => ({
        x: pt.x, y: pt.y,
        age: rand(0, 2.6),
        life: rand(2.2, 3.8),
        scale: rand(0.36, 0.62),
        idx: i,
      }));
    }

    function createSimulation(season, width, cardH, corner) {
      const safeW = Math.max(120, width || 360);
      const count = targetCount(season, safeW);
      const particles = Array.from({ length: count }, () => spawnParticle(season, safeW, true));
      particles.sort((a, b) => a.z - b.z);

      const sim = {
        season,
        width: safeW,
        cardH: Math.max(0, cardH || 0),
        corner,
        time: 3.4,
        particles,
        motes: [],
        settled: [],
        splashes: [],
        ripples: [],
        beads: [],
        puffs: [],
        sparkles: [],
        snowProfile: null,
        // 输入框本体交互状态
        energy: 0,        // 打字活跃度 0..1（平稳爬升，停笔后自然回落）
        pulse: 0,         // 瞬时按键冲击 0..1
        borderPulses: [], // 沿输入框圆角边框扩散的敲击光波
        cardMotes: [],    // 敲击激起的边缘浮光微粒 / 脱落花瓣
        buds: [],         // 春季枝头花苞
        glassDrops: [],   // 夏季玻璃窗沿凝珠
        cornerGlints: [], // 冬季四角月光星芒
        lanternPhase: 0.15,
      };

      if (season === 'spring') {
        const moteCount = clamp(Math.round(safeW / 85), 5, 11);
        sim.motes = Array.from({ length: moteCount }, () => ({
          x: rand(24, safeW - 24),
          y: rand(18, SKY - 12),
          vx: rand(3, 9),
          vy: rand(-4.5, -1.2),
          phase: rand(0, Math.PI * 2),
          scale: rand(0.32, 0.62),
        }));
        seedSettled(sim, clamp(Math.round(safeW / 210), 2, 4));
        sim.buds = buildSpringBuds(safeW, sim.cardH, corner);
      } else if (season === 'autumn') {
        seedSettled(sim, clamp(Math.round(safeW / 230), 2, 4));
      } else if (season === 'summer') {
        seedBeads(sim);
        sim.glassDrops = seedGlassDrops(safeW, sim.cardH, corner);
        for (let i = 0; i < 3; i += 1) {
          const rx = rand(corner + 18, Math.max(corner + 24, safeW - corner - 18));
          sim.ripples.push({ x: rx, y: SKY + 0.5, age: rand(0.06, 0.16), life: 0.32, maxR: rand(7, 11) });
        }
      } else if (season === 'winter') {
        sim.snowProfile = buildSnowProfile(safeW, corner);
        seedSparkles(sim);
        sim.cornerGlints = seedCornerGlints(safeW, sim.cardH, corner);
      }

      return sim;
    }

    function seedSettled(sim, count) {
      const margin = Math.max(sim.corner + 12, 26);
      if (sim.width <= margin * 2 + 20) return;
      for (let i = 0; i < count; i += 1) {
        const x = lerp(margin, sim.width - margin, (i + rand(0.2, 0.8)) / count);
        const { y: rimY } = rimCurve(x, sim.width, sim.corner);
        sim.settled.push({
          x,
          y: rimY - rand(-0.4, 1.2),
          vx: 0, vy: 0,
          rot: rand(-0.38, 0.38),
          scale: sim.season === 'spring' ? rand(0.45, 0.62) : rand(0.48, 0.66),
          squash: rand(0.56, 0.72),
          variant: Math.floor(Math.random() * 6),
          age: rand(0, 3.2),
          hold: rand(5.0, 9.5),
          lifting: false,
          liftTime: 0,
          alpha: 0.94,
        });
      }
    }

    function seedBeads(sim) {
      const margin = Math.max(sim.corner + 10, 24);
      const count = clamp(Math.round(sim.width / 105), 4, 9);
      sim.beads = [];
      if (sim.width <= margin * 2 + 16) return;
      for (let i = 0; i < count; i += 1) {
        const x = lerp(margin, sim.width - margin, (i + rand(0.15, 0.85)) / count);
        const { y: rimY } = rimCurve(x, sim.width, sim.corner);
        sim.beads.push({
          x,
          y: rimY + rand(0.6, 2.2),
          baseScale: rand(0.28, 0.48),
          pulse: rand(0, 0.4),
          phase: rand(0, Math.PI * 2),
        });
      }
    }

    function seedSparkles(sim) {
      const margin = Math.max(sim.corner + 8, 22);
      const count = clamp(Math.round(sim.width / 130), 4, 8);
      sim.sparkles = [];
      if (sim.width <= margin * 2 + 16) return;
      for (let i = 0; i < count; i += 1) {
        const x = rand(margin, sim.width - margin);
        sim.sparkles.push({
          x,
          y: snowSurfaceAt(sim.snowProfile, x) + rand(0.4, 2.8),
          age: rand(0, 2.2),
          life: rand(1.6, 2.8),
          scale: rand(0.38, 0.72),
        });
      }
    }

    function resizeSimulation(sim, width, cardH, corner) {
      const nextW = Math.max(120, width);
      const nextH = Math.max(0, cardH || 0);
      const ratio = sim.width ? nextW / sim.width : 1;
      const dimChanged = Math.abs(nextW - sim.width) > 1 || Math.abs(nextH - sim.cardH) > 1;
      sim.width = nextW;
      sim.cardH = nextH;
      sim.corner = corner;

      for (const p of sim.particles) p.x *= ratio;
      for (const m of sim.motes) m.x *= ratio;
      for (const s of sim.settled) {
        s.x *= ratio;
        if (!s.lifting) s.y = rimCurve(s.x, nextW, corner).y;
      }

      const desired = targetCount(sim.season, nextW);
      while (sim.particles.length < desired) {
        sim.particles.push(spawnParticle(sim.season, nextW, true));
      }
      if (sim.particles.length > desired) sim.particles.length = desired;
      sim.particles.sort((a, b) => a.z - b.z);

      if (dimChanged) {
        if (sim.season === 'spring') {
          const prevOpen = sim.buds.map(b => b.open);
          sim.buds = buildSpringBuds(nextW, nextH, corner);
          sim.buds.forEach((b, i) => { if (prevOpen[i] !== undefined) b.open = prevOpen[i]; });
        } else if (sim.season === 'summer') {
          seedBeads(sim);
          sim.glassDrops = seedGlassDrops(nextW, nextH, corner);
        } else if (sim.season === 'winter') {
          sim.snowProfile = buildSnowProfile(nextW, corner);
          seedSparkles(sim);
          sim.cornerGlints = seedCornerGlints(nextW, nextH, corner);
        }
      }
    }

    // 处理一次敲击/聚焦/发送事件，为输入框本体注入季节响应
    function consumeTypingEvents(sim, typing) {
      if (!typing.pending.length) return;
      const { season, width, cardH, corner } = sim;
      const r = clamp(corner, 6, Math.min(26, width * 0.25));

      for (const ev of typing.pending) {
        const originX = clamp(ev.x ?? width * 0.35, r, Math.max(r, width - r));
        const originDist = originX - r;

        if (ev.type === 'focus') {
          sim.energy = Math.max(sim.energy, 0.22);
          sim.pulse = Math.max(sim.pulse, 0.35);
          if (sim.borderPulses.length < 6 && cardH > 0) {
            sim.borderPulses.push({ originDist, age: 0, life: 0.85, strength: 0.52, isSend: false });
          }
          continue;
        }

        const isSend = ev.type === 'send';
        sim.energy = clamp(sim.energy + (isSend ? 0.35 : 0.17), 0, 1);
        sim.pulse = clamp(sim.pulse + (isSend ? 0.9 : 0.55), 0, 1);

        if (cardH > 0 && sim.borderPulses.length < 7) {
          sim.borderPulses.push({
            originDist,
            age: 0,
            life: isSend ? 1.15 : 0.78,
            strength: isSend ? 1.0 : 0.76,
            isSend,
          });
        }

        if (season === 'spring') {
          // 敲击轻摇花苞，达到一定花期时从枝头飘落零星樱瓣
          for (const b of sim.buds) {
            b.pop = Math.min(1, b.pop + (isSend ? 0.9 : 0.42));
          }
          if (sim.cardMotes.length < 22 && (isSend || (sim.energy > 0.28 && Math.random() < 0.65))) {
            const burst = isSend ? 4 : 1;
            for (let k = 0; k < burst; k += 1) {
              const bud = sim.buds.length
                ? sim.buds[Math.floor(Math.random() * Math.min(8, sim.buds.length))]
                : { x: originX, y: SKY + 2 };
              sim.cardMotes.push({
                kind: 'petal',
                x: bud.x + rand(-4, 4),
                y: bud.y + rand(-3, 2),
                vx: rand(12, 34) * (bud.x > width * 0.5 ? -0.4 : 1),
                vy: -rand(16, 36),
                rot: rand(0, Math.PI * 2),
                vrot: rand(-3, 3),
                scale: rand(0.32, 0.52),
                variant: Math.floor(Math.random() * 6),
                age: 0,
                life: rand(1.1, 1.9),
              });
            }
          }
        } else if (season === 'summer') {
          // 敲击微震让玻璃边缘雨珠颤动、突破表面张力滑落拭清
          for (const d of sim.glassDrops) {
            d.shiver = Math.min(1, d.shiver + (isSend ? 1 : 0.58));
            if (!d.sliding && d.condense > 0.35) {
              const chance = isSend ? 0.68 : 0.22;
              if (Math.random() < chance) {
                d.sliding = true;
                d.vy = rand(52, 115);
              }
            } else if (d.sliding) {
              d.vy += rand(25, 55);
            }
          }
          if (sim.ripples.length < 20) {
            sim.ripples.push({
              x: originX,
              y: SKY + 0.5,
              age: 0,
              life: isSend ? 0.5 : 0.36,
              maxR: isSend ? 18 : 13,
            });
          }
        } else if (season === 'autumn') {
          // 拨亮秋夜案头暖灯，边缘升起暖金微尘
          if (cardH > 0 && sim.cardMotes.length < 24) {
            const n = isSend ? 5 : 2;
            for (let k = 0; k < n; k += 1) {
              const side = Math.random() < 0.5;
              const mx = side
                ? (Math.random() < 0.5 ? rand(3, 18) : width - rand(3, 18))
                : clamp(originX + rand(-48, 48), r, width - r);
              const my = side ? SKY + rand(cardH * 0.35, cardH - 6) : SKY + cardH - rand(2, 10);
              sim.cardMotes.push({
                kind: 'ember',
                x: mx, y: my,
                vx: rand(-10, 18),
                vy: -rand(16, 38),
                scale: rand(0.34, 0.68),
                age: 0,
                life: rand(0.95, 1.75),
              });
            }
          }
        } else if (season === 'winter') {
          // 点亮雪夜小屋暖灯，角落升起暖光烛火微芒，并轻颤顶部雪脊星光
          if (cardH > 0 && sim.cardMotes.length < 24) {
            const n = isSend ? 5 : 2;
            for (let k = 0; k < n; k += 1) {
              const fromBottom = Math.random() < 0.65;
              const mx = fromBottom
                ? clamp(originX + rand(-64, 64), r, width - r)
                : (Math.random() < 0.5 ? rand(4, 16) : width - rand(4, 16));
              const my = fromBottom ? SKY + cardH - rand(2, 10) : SKY + rand(cardH * 0.4, cardH - 8);
              sim.cardMotes.push({
                kind: 'hearth',
                x: mx, y: my,
                vx: rand(-9, 12),
                vy: -rand(14, 34),
                scale: rand(0.36, 0.72),
                age: 0,
                life: rand(1.0, 1.85),
              });
            }
          }
          if (sim.puffs.length < 22) {
            const sx = clamp(originX + rand(-26, 26), r + 8, width - r - 8);
            sim.puffs.push({
              x: sx,
              y: snowSurfaceAt(sim.snowProfile, sx),
              age: 0,
              life: rand(0.42, 0.68),
              maxR: isSend ? 9.5 : 6.2,
              warm: true,
            });
          }
        }
      }
      typing.pending.length = 0;
    }

    function applyPointerBreeze(p, pointer, strength) {
      if (!pointer.active) return;
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const distSq = dx * dx + dy * dy;
      const radius = 82;
      if (distSq >= radius * radius || distSq < 0.01) return;
      const dist = Math.sqrt(distSq);
      const falloff = 1 - dist / radius;
      const weight = falloff * falloff * strength * lerp(0.45, 1.15, p.z ?? 0.8);
      p.vx += (pointer.vx * 0.24 + (dx / dist) * 24) * weight;
      p.vy += (pointer.vy * 0.16 + (dy / dist) * 14) * weight;
    }

    function stepSimulation(sim, dt, pointer, typing) {
      sim.time += dt;
      const t = sim.time;
      const { season, width, cardH, corner } = sim;

      consumeTypingEvents(sim, typing);

      // 停笔超过 2.0 秒后，打字活跃度柔和回落回静谧闲置态
      const idleSec = typing.lastTypeAt ? (performance.now() - typing.lastTypeAt) / 1000 : 99;
      if (idleSec > 2.0) {
        const decayRate = typing.focused ? 0.42 : 0.78;
        sim.energy = Math.max(0, sim.energy - decayRate * dt);
      }
      sim.pulse = Math.max(0, sim.pulse - 2.1 * dt);
      sim.lanternPhase = (sim.lanternPhase + dt * (0.045 + sim.energy * 0.11)) % 1;

      pointer.vx *= Math.pow(0.06, dt);
      pointer.vy *= Math.pow(0.06, dt);

      const margin = Math.max(corner + 10, 24);
      const maxSettled = clamp(Math.round(width / 130), 3, 6);

      // 更新边框光波与边缘微粒
      for (let i = sim.borderPulses.length - 1; i >= 0; i -= 1) {
        const bp = sim.borderPulses[i];
        bp.age += dt;
        if (bp.age >= bp.life) sim.borderPulses.splice(i, 1);
      }
      for (let i = sim.cardMotes.length - 1; i >= 0; i -= 1) {
        const cm = sim.cardMotes[i];
        cm.age += dt;
        if (cm.age >= cm.life) {
          sim.cardMotes.splice(i, 1);
          continue;
        }
        cm.x += cm.vx * dt;
        cm.y += cm.vy * dt;
        if (cm.kind === 'petal') {
          cm.vy += 18 * dt;
          cm.rot += cm.vrot * dt;
        } else {
          cm.vx += Math.sin(t * 4 + i) * 14 * dt;
          cm.vy *= Math.pow(0.55, dt);
        }
      }

      if (season === 'spring') {
        // 更新枝头花苞绽放度
        for (const b of sim.buds) {
          const targetOpen = smoothstep(b.delay, b.delay + 0.44, sim.energy * 1.15 + sim.pulse * 0.22);
          const speed = targetOpen > b.open ? 5.2 : 1.5;
          b.open = lerp(b.open, targetOpen, 1 - Math.exp(-speed * dt));
          b.pop = Math.max(0, b.pop - 3.2 * dt);
        }

        for (const p of sim.particles) {
          const { wx, wy } = getWind(season, t, p.x, p.y);
          p.sway += p.vsway * dt;
          p.tilt += p.vtilt * dt;
          const targetVx = wx * lerp(0.65, 1.12, p.z) + Math.sin(p.sway) * p.amp;
          const flutterDrag = 0.72 + 0.38 * Math.abs(Math.cos(p.tilt));
          const targetVy = lerp(11, 21, p.z) * flutterDrag + wy;
          p.vx = lerp(p.vx, targetVx, 1 - Math.exp(-3.2 * dt));
          p.vy = lerp(p.vy, targetVy, 1 - Math.exp(-3.2 * dt));
          applyPointerBreeze(p, pointer, 0.22);

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += (p.vrot + Math.cos(p.sway) * 0.7) * dt;

          const { y: rimY } = rimCurve(p.x, width, corner);
          if (p.y >= rimY + 1) {
            if (p.z > 0.35 && p.x > margin && p.x < width - margin &&
                sim.settled.length < maxSettled && Math.random() < 0.36) {
              sim.settled.push({
                x: p.x, y: rimY - rand(-0.4, 1.2),
                vx: 0, vy: 0,
                rot: clamp(Math.sin(p.rot) * 0.4, -0.4, 0.4),
                scale: p.scale * 0.96,
                squash: rand(0.56, 0.72),
                variant: p.variant,
                age: 0, hold: rand(4.5, 9.5),
                lifting: false, liftTime: 0, alpha: 0.94,
              });
            }
            Object.assign(p, spawnParticle(season, width, false));
          } else if (p.x > width + 32) {
            p.x = -22;
          } else if (p.x < -32) {
            p.x = width + 22;
          }
        }

        for (const m of sim.motes) {
          m.phase += dt * 1.4;
          m.x += (m.vx + Math.sin(m.phase) * 4) * dt;
          m.y += (m.vy + Math.cos(m.phase * 0.8) * 2) * dt;
          if (m.x > width + 12) m.x = -10;
          if (m.y < 6) {
            m.y = SKY - rand(6, 22);
            m.x = rand(16, width - 16);
          }
        }
      } else if (season === 'summer') {
        // 更新输入框窗边雨珠的凝结、颤动与滑落拭清
        const maxBottom = SKY + Math.max(0, cardH - 8);
        for (const d of sim.glassDrops) {
          d.phase += dt * 2.2;
          d.shiver = Math.max(0, d.shiver - 3.6 * dt);
          if (d.sliding) {
            d.vy = Math.min(180, d.vy + 145 * dt);
            const prevY = d.y;
            d.y += d.vy * dt;
            d.trailLen = Math.min(26, d.trailLen + (d.y - prevY) * 0.7);
            d.condense = Math.max(0, d.condense - dt * 0.75);
            if (d.y >= maxBottom || d.condense <= 0.04) {
              d.sliding = false;
              d.vy = 0;
              d.trailLen = 0;
              d.condense = 0;
              d.x = d.homeX + rand(-2, 2);
              d.y = d.homeY;
              d.wait = rand(2.2, 6.5);
            }
          } else {
            // 打字活跃时凝结放缓（窗面保持清亮），闲置时缓慢凝结水珠
            const condenseRate = sim.energy > 0.35 ? 0.04 : 0.22;
            d.condense = Math.min(1, d.condense + condenseRate * dt);
            d.trailLen = Math.max(0, d.trailLen - 16 * dt);
            d.wait -= dt;
            if (d.zone === 'side' && d.condense > 0.92 && d.wait <= 0 && sim.energy < 0.25) {
              d.sliding = true;
              d.vy = rand(14, 26);
            }
          }
        }

        for (const p of sim.particles) {
          const { wx } = getWind(season, t, p.x, p.y);
          const targetVx = wx * lerp(0.72, 1.18, p.z);
          p.vx = lerp(p.vx, targetVx, 1 - Math.exp(-5 * dt));
          applyPointerBreeze(p, pointer, 0.08);

          p.x += p.vx * dt;
          p.y += p.vy * dt;

          const { y: rimY } = rimCurve(p.x, width, corner);
          if (p.y >= rimY + 0.5) {
            if (p.layer >= 1 && p.x > margin && p.x < width - margin) {
              if (sim.splashes.length < 56) {
                const drops = p.layer === 2 ? 3 : 2;
                for (let k = 0; k < drops; k += 1) {
                  const spread = (k - (drops - 1) / 2) * rand(15, 26) + rand(-10, 10);
                  sim.splashes.push({
                    x: p.x, y: rimY,
                    vx: spread + p.vx * 0.14,
                    vy: -rand(36, p.layer === 2 ? 78 : 56),
                    age: 0, life: rand(0.24, 0.4),
                    r: rand(0.95, p.layer === 2 ? 1.85 : 1.35),
                  });
                }
              }
              if (sim.ripples.length < 18 && Math.random() < 0.76) {
                sim.ripples.push({
                  x: p.x, y: rimY + 0.5,
                  age: 0, life: rand(0.26, 0.42),
                  maxR: rand(6.5, p.layer === 2 ? 13.5 : 10),
                });
              }
              for (const b of sim.beads) {
                if (Math.abs(b.x - p.x) < 28) b.pulse = Math.min(1, b.pulse + 0.45);
              }
            }
            Object.assign(p, spawnParticle(season, width, false));
          } else if (p.x < -34) {
            p.x = width + 24;
          } else if (p.x > width + 34) {
            p.x = -24;
          }
        }

        for (let i = sim.splashes.length - 1; i >= 0; i -= 1) {
          const sp = sim.splashes[i];
          sp.age += dt;
          if (sp.age >= sp.life) {
            sim.splashes.splice(i, 1);
            continue;
          }
          sp.vy += 260 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
        }
        for (let i = sim.ripples.length - 1; i >= 0; i -= 1) {
          const rp = sim.ripples[i];
          rp.age += dt;
          if (rp.age >= rp.life) sim.ripples.splice(i, 1);
        }
        for (const b of sim.beads) {
          b.phase += dt * 1.9;
          b.pulse = Math.max(0, b.pulse - dt * 0.75);
        }
      } else if (season === 'autumn') {
        for (const p of sim.particles) {
          const { wx, wy } = getWind(season, t, p.x, p.y);
          p.sway += p.vsway * dt;
          p.tilt += p.vtilt * dt;
          const swing = Math.sin(p.sway);
          const turn = Math.cos(p.sway);
          const targetVx = wx * lerp(0.68, 1.12, p.z) + swing * p.amp;
          const targetVy = lerp(13, 24, p.z) * (0.62 + 0.55 * Math.abs(turn)) + wy;

          p.vx = lerp(p.vx, targetVx, 1 - Math.exp(-2.8 * dt));
          p.vy = lerp(p.vy, targetVy, 1 - Math.exp(-2.8 * dt));
          applyPointerBreeze(p, pointer, 0.25);

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.tumbler) {
            p.rot += (p.vrot * 1.45 + swing * 0.8) * dt;
          } else {
            const desiredRot = clamp(p.vx * 0.015, -0.78, 0.78) + swing * 0.26;
            p.rot = lerp(p.rot, desiredRot, 1 - Math.exp(-4.5 * dt));
          }

          const { y: rimY } = rimCurve(p.x, width, corner);
          if (p.y >= rimY + 1) {
            if (p.z > 0.3 && p.x > margin && p.x < width - margin &&
                sim.settled.length < maxSettled && Math.random() < 0.44) {
              sim.settled.push({
                x: p.x, y: rimY - rand(-0.4, 1.2),
                vx: 0, vy: 0,
                rot: clamp(Math.sin(p.rot) * 0.38, -0.38, 0.38),
                scale: p.scale * 0.94,
                squash: rand(0.56, 0.72),
                variant: p.variant,
                age: 0, hold: rand(5.0, 10.5),
                lifting: false, liftTime: 0, alpha: 0.94,
              });
            }
            Object.assign(p, spawnParticle(season, width, false));
          } else if (p.x > width + 34) {
            p.x = -24;
          } else if (p.x < -34) {
            p.x = width + 24;
          }
        }
      } else {
        // winter
        for (const p of sim.particles) {
          const { wx, wy } = getWind(season, t, p.x, p.y);
          p.sway += p.vsway * dt;
          const targetVx = wx * lerp(0.55, 1.12, p.z) + Math.sin(p.sway) * p.amp;
          const targetVy = lerp(10, 23, p.z) + wy * 0.7 + Math.cos(p.sway * 1.3) * 2.2;
          p.vx = lerp(p.vx, targetVx, 1 - Math.exp(-2.6 * dt));
          p.vy = lerp(p.vy, targetVy, 1 - Math.exp(-2.6 * dt));
          applyPointerBreeze(p, pointer, 0.24);

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.kind === 'crystal') p.rot += p.vrot * dt;

          const surfaceY = snowSurfaceAt(sim.snowProfile, p.x);
          if (p.y >= surfaceY + 0.5) {
            if (p.z > 0.42 && p.x > margin * 0.8 && p.x < width - margin * 0.8 &&
                sim.puffs.length < 18 && Math.random() < 0.35) {
              sim.puffs.push({
                x: p.x, y: surfaceY + 0.6,
                age: 0, life: rand(0.38, 0.62), maxR: rand(3.2, 6.2), warm: false,
              });
            }
            Object.assign(p, spawnParticle(season, width, false));
          } else if (p.x > width + 30) {
            p.x = -20;
          } else if (p.x < -30) {
            p.x = width + 20;
          }
        }

        for (let i = sim.puffs.length - 1; i >= 0; i -= 1) {
          const pf = sim.puffs[i];
          pf.age += dt;
          if (pf.age >= pf.life) sim.puffs.splice(i, 1);
        }
        for (const sp of sim.sparkles) {
          sp.age += dt;
          if (sp.age >= sp.life) {
            sp.x = rand(margin * 0.85, Math.max(margin + 10, width - margin * 0.85));
            sp.y = snowSurfaceAt(sim.snowProfile, sp.x) + rand(0.3, 2.8);
            sp.age = 0;
            sp.life = rand(1.6, 3.0);
            sp.scale = rand(0.36, 0.72);
          }
        }
        for (const cg of sim.cornerGlints) {
          cg.age += dt;
          if (cg.age >= cg.life) {
            cg.age = 0;
            cg.life = rand(2.2, 3.8);
          }
        }
      }

      if (season === 'spring' || season === 'autumn') {
        const gustStrength = getWind(season, t, width * 0.5, SKY).wx;
        for (let i = sim.settled.length - 1; i >= 0; i -= 1) {
          const s = sim.settled[i];
          s.age += dt;
          if (!s.lifting) {
            const nearCursor = pointer.active &&
              Math.hypot(s.x - pointer.x, s.y - pointer.y) < 42 &&
              Math.hypot(pointer.vx, pointer.vy) > 35;
            const gustLift = s.age > s.hold && gustStrength > (season === 'autumn' ? 30 : 21);
            if (nearCursor || gustLift || s.age > s.hold + 3.5) {
              s.lifting = true;
              s.vx = (nearCursor ? pointer.vx * 0.25 : gustStrength * 0.85) + rand(8, 22);
              s.vy = -rand(14, 28);
            }
          } else {
            s.liftTime += dt;
            s.vx += (gustStrength * 0.6 - s.vx) * Math.min(1, dt * 1.8);
            s.vy += (12 - s.vy) * Math.min(1, dt * 1.4);
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.rot += (season === 'autumn' ? 1.8 : 2.3) * dt;
            s.squash = lerp(s.squash, 0.85, dt * 2.2);
            s.alpha = Math.max(0, 1 - s.liftTime / 1.15);
            if (s.alpha <= 0.02 || s.x > width + 24 || s.x < -24) {
              sim.settled.splice(i, 1);
            }
          }
        }
      }
    }

    // 绘制敲击时沿输入框圆角边框向两侧游走的光波
    function drawBorderPulses(ctx, sim, color, glowColor) {
      if (!sim.borderPulses.length || sim.cardH <= 0) return;
      const { width, cardH, corner } = sim;
      const r = clamp(corner, 4, Math.min(width, cardH) * 0.45);
      const total = perimeterLength(width - 1, cardH - 1, Math.max(0, r - 0.5));

      for (const bp of sim.borderPulses) {
        const k = bp.age / bp.life;
        const ease = 1 - Math.pow(1 - k, 2.2);
        const travel = ease * total * (bp.isSend ? 0.52 : 0.34);
        const halfLen = lerp(18, bp.isSend ? 64 : 42, ease);
        const alpha = Math.sin(k * Math.PI) * bp.strength;
        for (const dir of [-1, 1]) {
          const center = bp.originDist + dir * travel;
          strokePerimeterRibbon(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5),
            center, halfLen, glowColor, 4.5, alpha * 0.36);
          strokePerimeterRibbon(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5),
            center, halfLen * 0.78, color, 1.6, alpha * 0.92);
        }
      }
    }

    // 春季输入框本体：柔美四角樱枝 + 随打字层层绽放的花苞与樱花
    function drawSpringCard(ctx, sim, sprites, dark) {
      const { width, cardH, corner, energy, pulse, time } = sim;
      if (cardH <= 0) return;
      const r = clamp(corner, 6, Math.min(26, cardH * 0.45));

      ctx.save();
      // 1. 柔和粉晕边框（打字时春意渐暖）
      roundedRectPath(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5));
      ctx.strokeStyle = dark
        ? `rgba(255, 166, 202, ${0.14 + energy * 0.36 + pulse * 0.14})`
        : `rgba(222, 102, 148, ${0.16 + energy * 0.34 + pulse * 0.14})`;
      ctx.lineWidth = 1.15;
      ctx.stroke();

      // 极轻盈羽化内边框樱粉微光（多阶柔焦，绝无生硬边界）
      ctx.save();
      roundedRectPath(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5));
      ctx.clip();
      strokeInnerBloom(
        ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5),
        dark ? '255, 152, 194' : '236, 126, 168',
        (dark ? 0.09 : 0.08) + energy * 0.16,
        14,
      );
      ctx.restore();

      // 2. 四角纤细水彩花枝与嫩叶
      const twigColor = dark ? 'rgba(208, 156, 176, 0.44)' : 'rgba(146, 98, 118, 0.42)';
      const leafColor = dark
        ? `rgba(148, 214, 156, ${0.38 + energy * 0.3})`
        : `rgba(104, 168, 114, ${0.42 + energy * 0.3})`;
      ctx.strokeStyle = twigColor;
      ctx.lineWidth = 1.15;
      ctx.lineCap = 'round';
      // 左上角花枝
      ctx.beginPath();
      ctx.moveTo(r + 36, SKY + 0.5);
      ctx.quadraticCurveTo(r + 8, SKY + 1.5, 4.5, SKY + r * 0.72);
      ctx.quadraticCurveTo(1.5, SKY + r + 8, 2.2, SKY + r + 20);
      ctx.stroke();
      // 右上角花枝
      ctx.beginPath();
      ctx.moveTo(width - r - 34, SKY + 0.5);
      ctx.quadraticCurveTo(width - r - 8, SKY + 1.5, width - 4.5, SKY + r * 0.72);
      ctx.quadraticCurveTo(width - 1.5, SKY + r + 8, width - 2.2, SKY + r + 18);
      ctx.stroke();
      // 底角微枝
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(r + 16, SKY + cardH - 0.8);
      ctx.quadraticCurveTo(r * 0.45, SKY + cardH - 1.5, 4, SKY + cardH - r * 0.65);
      ctx.moveTo(width - r - 18, SKY + cardH - 0.8);
      ctx.quadraticCurveTo(width - r * 0.45, SKY + cardH - 1.5, width - 4, SKY + cardH - r * 0.65);
      ctx.stroke();

      // 点缀嫩绿小芽叶
      const drawSprout = (x, y, ang, sc) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.scale(sc, sc);
        ctx.fillStyle = leafColor;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(3.2, -2.8, 7.2, -0.4);
        ctx.quadraticCurveTo(3.4, 2.6, 0, 0);
        ctx.fill();
        ctx.restore();
      };
      const leafGrow = 0.72 + energy * 0.34;
      drawSprout(r + 22, SKY + 1.2, -0.42, leafGrow);
      drawSprout(3.2, SKY + r + 6, 1.15, leafGrow * 0.9);
      drawSprout(width - r - 20, SKY + 1.2, Math.PI + 0.42, leafGrow);
      drawSprout(width - 3.2, SKY + r + 6, Math.PI - 1.15, leafGrow * 0.9);

      // 3. 绘制每个花苞 / 随打字绽放的五瓣樱花
      for (const b of sim.buds) {
        const sway = Math.sin(time * 1.9 + b.phase) * 0.08;
        const bounce = 1 + b.pop * 0.16;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.ang + sway);
        ctx.scale(bounce, bounce);

        if (b.open < 0.14) {
          // 含苞待放的水滴形樱花蕾
          const br = b.size * (0.55 + b.open * 1.1);
          ctx.fillStyle = dark ? '#ff9ec2' : '#df6292';
          ctx.beginPath();
          ctx.moveTo(0, -br * 0.35);
          ctx.bezierCurveTo(br * 0.72, -br * 0.7, br * 1.05, br * 0.2, 0, br * 1.05);
          ctx.bezierCurveTo(-br * 1.05, br * 0.2, -br * 0.72, -br * 0.7, 0, -br * 0.35);
          ctx.fill();
          ctx.fillStyle = dark ? '#ffe6f0' : '#fce4ee';
          ctx.beginPath();
          ctx.arc(0, br * 0.42, br * 0.28, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // 五瓣樱花缓缓盛放
          const bloom = clamp((b.open - 0.14) / 0.86, 0, 1);
          const pr = b.size * lerp(0.58, 1.05, bloom);
          const outerCol = dark ? '#ffd8e8' : '#f7a7c5';
          const innerCol = dark ? '#f472a4' : '#d84e82';
          for (let i = 0; i < 5; i += 1) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / 5 + bloom * 0.35);
            const g = ctx.createRadialGradient(0, 0, 0.5, 0, -pr, pr * 1.15);
            g.addColorStop(0, innerCol);
            g.addColorStop(0.55, outerCol);
            g.addColorStop(1, dark ? '#fff4f8' : '#fdeaf1');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-pr * 0.48, -pr * 0.32, -pr * 0.45, -pr * 0.98, -pr * 0.12, -pr);
            ctx.lineTo(0, -pr * 0.82);
            ctx.lineTo(pr * 0.12, -pr);
            ctx.bezierCurveTo(pr * 0.45, -pr * 0.98, pr * 0.48, -pr * 0.32, 0, 0);
            ctx.fill();
            ctx.restore();
          }
          // 嫩黄花蕊
          ctx.fillStyle = dark ? '#ffe899' : '#f2be42';
          ctx.beginPath();
          ctx.arc(0, 0, pr * 0.22, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. 敲击流光波纹
      drawBorderPulses(
        ctx, sim,
        dark ? 'rgba(255, 224, 238, 0.95)' : 'rgba(230, 94, 146, 0.88)',
        dark ? 'rgba(255, 142, 188, 0.8)' : 'rgba(244, 142, 182, 0.65)',
      );

      // 5. 敲击从枝头震落的零星樱瓣
      for (const cm of sim.cardMotes) {
        const k = cm.age / cm.life;
        const sp = sprites.petals[cm.variant];
        ctx.save();
        ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9;
        ctx.translate(cm.x, cm.y);
        ctx.rotate(cm.rot);
        ctx.scale(cm.scale, cm.scale * (0.45 + 0.55 * Math.abs(Math.cos(cm.rot * 1.4))));
        ctx.drawImage(sp.canvas, -sp.w * 0.5, -sp.h * 0.5, sp.w, sp.h);
        ctx.restore();
      }
      ctx.restore();
    }

    // 夏季输入框本体：雨窗凝珠 + 打字震落拭清与清凉水波边框
    function drawSummerCard(ctx, sim, sprites, dark) {
      const { width, cardH, corner, energy, pulse } = sim;
      if (cardH <= 0) return;
      const r = clamp(corner, 6, Math.min(26, cardH * 0.45));
      const mist = 1 - energy * 0.82;

      ctx.save();
      // 1. 闲置时极淡的雨窗水雾边缘，打字后逐渐拭清、转为清澈冰蓝高光
      ctx.save();
      roundedRectPath(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5));
      ctx.clip();

      if (mist > 0.04) {
        strokeInnerBloom(
          ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5),
          dark ? '148, 212, 255' : '74, 152, 218',
          0.16 * mist,
          20,
        );
      }

      // 2. 窗边附着与滑落的晶莹雨珠
      const { bead } = sprites;
      for (const d of sim.glassDrops) {
        if (d.condense <= 0.05) continue;
        const jx = d.shiver > 0.02 ? Math.sin(sim.time * 48 + d.phase) * d.shiver * 1.35 : 0;
        const sc = (d.r / 4.2) * (0.55 + 0.45 * d.condense);
        const alpha = d.condense * (d.sliding ? 0.85 : 0.78);

        // 滑落留下的细淡湿痕
        if (d.trailLen > 2) {
          const tg = ctx.createLinearGradient(d.x, d.y - d.trailLen, d.x, d.y);
          tg.addColorStop(0, 'transparent');
          tg.addColorStop(1, dark ? `rgba(168, 224, 255, ${0.32 * alpha})` : `rgba(64, 144, 212, ${0.28 * alpha})`);
          ctx.strokeStyle = tg;
          ctx.lineWidth = Math.max(0.8, d.r * 0.42);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(d.x + jx, d.y - d.trailLen);
          ctx.lineTo(d.x + jx, d.y);
          ctx.stroke();
        }

        ctx.globalAlpha = alpha;
        ctx.drawImage(
          bead.canvas,
          d.x + jx - bead.w * sc * 0.5,
          d.y - bead.h * sc * 0.5,
          bead.w * sc,
          bead.h * sc * (d.sliding ? 1.22 : 1),
        );
      }
      ctx.restore();

      // 3. 雨润玻璃边框（打字时更显清亮透彻）
      roundedRectPath(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5));
      ctx.strokeStyle = dark
        ? `rgba(148, 214, 255, ${0.18 + energy * 0.36 + pulse * 0.14})`
        : `rgba(52, 134, 206, ${0.18 + energy * 0.34 + pulse * 0.14})`;
      ctx.lineWidth = 1.15;
      ctx.stroke();

      // 4. 敲击玻璃水波涟漪
      drawBorderPulses(
        ctx, sim,
        dark ? 'rgba(218, 245, 255, 0.96)' : 'rgba(42, 132, 212, 0.9)',
        dark ? 'rgba(116, 204, 255, 0.78)' : 'rgba(92, 174, 238, 0.65)',
      );
      ctx.restore();
    }

    // 秋季输入框本体：四角秋窗叶影 + 打字唤醒的游走流金灯晕与暖金浮尘
    function drawAutumnCard(ctx, sim, sprites, dark) {
      const { width, cardH, corner, energy, pulse, time, lanternPhase } = sim;
      if (cardH <= 0) return;
      const r = clamp(corner, 6, Math.min(26, cardH * 0.45));
      const total = perimeterLength(width - 1, cardH - 1, Math.max(0, r - 0.5));

      ctx.save();
      // 1. 裁剪在输入框内部：四角若隐若现的窗棂枫叶/银杏剪影 + 暖灯边缘晕染
      ctx.save();
      roundedRectPath(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5));
      ctx.clip();

      const drawCornerShadow = (sp, x, y, baseRot, sc, amp) => {
        const sway = Math.sin(time * 1.15 + baseRot) * amp;
        ctx.save();
        ctx.globalAlpha = (dark ? 0.14 : 0.11) + energy * 0.08;
        ctx.translate(x, y);
        ctx.rotate(baseRot + sway);
        ctx.scale(sc, sc);
        ctx.drawImage(sp.canvas, -sp.w * 0.5, -sp.h * 0.5, sp.w, sp.h);
        ctx.restore();
      };
      drawCornerShadow(sprites.shadowMaple, 12, SKY + 10, 0.55, 1.15, 0.06);
      drawCornerShadow(sprites.shadowGinkgo, width - 12, SKY + 10, -0.5, 1.1, 0.05);
      drawCornerShadow(sprites.shadowGinkgo, 14, SKY + cardH - 8, 2.35, 0.95, 0.05);
      drawCornerShadow(sprites.shadowMaple, width - 14, SKY + cardH - 8, -2.35, 0.95, 0.06);

      // 枫丹暮霞内边微晕（羽化柔焦，与冬季雪夜暖炉区分色调）
      strokeInnerBloom(
        ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5),
        dark ? '248, 128, 56' : '212, 96, 32',
        0.08 + energy * 0.17,
        16,
      );
      ctx.restore();

      // 2. 枫红琥珀底框
      roundedRectPath(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5));
      ctx.strokeStyle = dark
        ? `rgba(248, 146, 72, ${0.18 + energy * 0.28})`
        : `rgba(198, 94, 26, ${0.2 + energy * 0.28})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // 3. 沿圆角边框丝滑游走的双股枫金流光带（静置柔暗，打字璀璨加速）
      const ribbonAlpha = 0.28 + energy * 0.68 + pulse * 0.12;
      const ribbonLen = lerp(48, 88, energy);
      const ribbonColor = dark ? 'rgba(255, 206, 108, 0.96)' : 'rgba(208, 96, 22, 0.92)';
      const ribbonGlow = dark ? 'rgba(244, 112, 46, 0.82)' : 'rgba(232, 124, 38, 0.68)';
      for (const offset of [0, 0.5]) {
        const dist = ((lanternPhase + offset) % 1) * total;
        strokePerimeterRibbon(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5),
          dist, ribbonLen, ribbonGlow, 4.4, ribbonAlpha * 0.36);
        strokePerimeterRibbon(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5),
          dist, ribbonLen * 0.72, ribbonColor, 1.55, ribbonAlpha * 0.9);
      }

      // 4. 敲击琥珀光波
      drawBorderPulses(ctx, sim, ribbonColor, ribbonGlow);

      // 5. 边缘缓缓升起的暖金浮尘
      const { ember } = sprites;
      for (const cm of sim.cardMotes) {
        const k = cm.age / cm.life;
        ctx.save();
        ctx.globalAlpha = Math.sin(k * Math.PI) * (dark ? 0.9 : 0.8);
        const sc = cm.scale * (1 - k * 0.25);
        ctx.drawImage(ember.canvas, cm.x - ember.w * sc * 0.5, cm.y - ember.h * sc * 0.5, ember.w * sc, ember.h * sc);
        ctx.restore();
      }
      ctx.restore();
    }

    // 冬季输入框本体：雪夜清冷银蓝月色 → 打字点亮小屋暖炉金辉（外冷内暖，完全区别于冰冻融化）
    function drawWinterCard(ctx, sim, sprites, dark) {
      const { width, cardH, corner, energy, pulse } = sim;
      if (cardH <= 0) return;
      const r = clamp(corner, 6, Math.min(26, cardH * 0.45));
      const warmth = smoothstep(0, 1, energy);
      const cool = 1 - warmth * 0.82;

      ctx.save();
      // 1. 内边缘冷暖氛围过渡：闲置为银蓝月光，打字渐暖为炉火烛光
      ctx.save();
      roundedRectPath(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5));
      ctx.clip();

      if (cool > 0.04) {
        strokeInnerBloom(
          ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5),
          dark ? '170, 214, 255' : '104, 152, 206',
          0.14 * cool,
          16,
        );
      }

      if (warmth > 0.01) {
        // 底部柔和升腾的暖炉柔光（上冷下暖的雪夜小屋意境）
        const hearthGrad = ctx.createLinearGradient(0, SKY + cardH, 0, SKY + cardH * 0.28);
        if (dark) {
          hearthGrad.addColorStop(0, `rgba(255, 184, 96, ${0.17 * warmth})`);
          hearthGrad.addColorStop(0.42, `rgba(255, 164, 78, ${0.06 * warmth})`);
          hearthGrad.addColorStop(1, 'rgba(255, 164, 78, 0)');
        } else {
          hearthGrad.addColorStop(0, `rgba(242, 164, 58, ${0.16 * warmth})`);
          hearthGrad.addColorStop(0.42, `rgba(246, 184, 92, ${0.05 * warmth})`);
          hearthGrad.addColorStop(1, 'rgba(246, 184, 92, 0)');
        }
        ctx.fillStyle = hearthGrad;
        ctx.fillRect(0, SKY, width, cardH);

        strokeInnerBloom(
          ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5),
          dark ? '255, 192, 108' : '232, 148, 44',
          (dark ? 0.16 : 0.13) * warmth,
          14,
        );
      }
      ctx.restore();

      // 2. 边框冷暖垂直渐变：顶部靠近雪堆保留一抹银蓝冷意，下沿随打字点亮温暖烛火金
      const borderGrad = ctx.createLinearGradient(0, SKY, 0, SKY + cardH);
      const topAlpha = 0.26 + warmth * 0.24 + pulse * 0.1;
      const botAlpha = 0.2 + warmth * 0.52 + pulse * 0.14;
      const topR = Math.round(lerp(dark ? 176 : 108, dark ? 214 : 152, warmth * 0.55));
      const topG = Math.round(lerp(dark ? 216 : 156, dark ? 228 : 178, warmth * 0.55));
      const topB = Math.round(lerp(dark ? 255 : 208, dark ? 242 : 206, warmth * 0.55));
      const botR = Math.round(lerp(dark ? 176 : 108, dark ? 255 : 228, warmth));
      const botG = Math.round(lerp(dark ? 216 : 156, dark ? 200 : 148, warmth));
      const botB = Math.round(lerp(dark ? 255 : 208, dark ? 120 : 48, warmth));
      borderGrad.addColorStop(0, `rgba(${topR}, ${topG}, ${topB}, ${topAlpha})`);
      borderGrad.addColorStop(0.55, `rgba(${Math.round(lerp(topR, botR, 0.55))}, ${Math.round(lerp(topG, botG, 0.55))}, ${Math.round(lerp(topB, botB, 0.55))}, ${lerp(topAlpha, botAlpha, 0.55)})`);
      borderGrad.addColorStop(1, `rgba(${botR}, ${botG}, ${botB}, ${botAlpha})`);
      roundedRectPath(ctx, 0.5, SKY + 0.5, width - 1, cardH - 1, Math.max(0, r - 0.5));
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // 3. 闲置时的清冷四角月光星芒（打字升温后渐隐）
      if (cool > 0.12) {
        const { sparkle } = sprites;
        for (const cg of sim.cornerGlints) {
          const twinkle = Math.sin((cg.age / cg.life) * Math.PI);
          if (twinkle <= 0.05) continue;
          const sc = cg.scale * (0.65 + 0.35 * twinkle);
          ctx.globalAlpha = twinkle * cool * (dark ? 0.72 : 0.62);
          ctx.drawImage(
            sparkle.canvas,
            cg.x - sparkle.w * sc * 0.5,
            cg.y - sparkle.h * sc * 0.5,
            sparkle.w * sc,
            sparkle.h * sc,
          );
        }
        ctx.globalAlpha = 1;
      }

      // 4. 敲击暖金烛光波纹
      drawBorderPulses(
        ctx, sim,
        dark ? 'rgba(255, 232, 168, 0.96)' : 'rgba(226, 136, 32, 0.92)',
        dark ? 'rgba(255, 168, 72, 0.8)' : 'rgba(244, 168, 66, 0.68)',
      );

      // 5. 从下沿与侧角升腾的暖炉星火微芒
      const { hearthMote } = sprites;
      for (const cm of sim.cardMotes) {
        const k = cm.age / cm.life;
        ctx.save();
        ctx.globalAlpha = Math.sin(k * Math.PI) * (dark ? 0.92 : 0.82);
        const sc = cm.scale * (1 - k * 0.25);
        ctx.drawImage(
          hearthMote.canvas,
          cm.x - hearthMote.w * sc * 0.5,
          cm.y - hearthMote.h * sc * 0.5,
          hearthMote.w * sc,
          hearthMote.h * sc,
        );
        ctx.restore();
      }
      ctx.restore();
    }

    function drawSnowbank(ctx, sim, dark) {
      const profile = sim.snowProfile;
      if (!profile) return;
      const { width, energy } = sim;
      const { step, len, topY, baseY } = profile;
      const warmth = smoothstep(0, 1, energy);

      ctx.save();
      // 1. 底部投影（打字点亮暖灯时，雪堆下沿泛起一缕真实的环境暖光反射）
      ctx.beginPath();
      ctx.moveTo(0, baseY[0]);
      for (let i = 0; i < len; i += 1) {
        ctx.lineTo(Math.min(width, i * step), topY[i] + 2.0);
      }
      for (let i = len - 1; i >= 0; i -= 1) {
        ctx.lineTo(Math.min(width, i * step), baseY[i] + 1.8);
      }
      ctx.closePath();
      const shadowGrad = ctx.createLinearGradient(0, SKY - 3, 0, SKY + 7.5);
      shadowGrad.addColorStop(0, 'transparent');
      if (warmth > 0.05) {
        shadowGrad.addColorStop(0.55, dark
          ? `rgba(255, 184, 96, ${0.26 * warmth})`
          : `rgba(224, 146, 56, ${0.2 * warmth})`);
      } else {
        shadowGrad.addColorStop(0.55, dark ? 'rgba(6, 16, 32, 0.34)' : 'rgba(66, 98, 134, 0.20)');
      }
      shadowGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = shadowGrad;
      ctx.fill();

      // 2. 饱满渐变的积雪主体（顶层保持清冷雪白，下沿微沾暖灯余晖）
      ctx.beginPath();
      ctx.moveTo(0, baseY[0]);
      for (let i = 0; i < len; i += 1) {
        ctx.lineTo(Math.min(width, i * step), topY[i]);
      }
      for (let i = len - 1; i >= 0; i -= 1) {
        ctx.lineTo(Math.min(width, i * step), baseY[i]);
      }
      ctx.closePath();
      const bodyGrad = ctx.createLinearGradient(0, SKY - 7, 0, SKY + 6.5);
      if (dark) {
        bodyGrad.addColorStop(0, '#f4f9ff');
        bodyGrad.addColorStop(0.48, '#d4e6fb');
        bodyGrad.addColorStop(0.82, warmth > 0.05
          ? `rgba(${Math.round(lerp(156, 252, warmth * 0.55))}, ${Math.round(lerp(190, 206, warmth * 0.55))}, ${Math.round(lerp(230, 148, warmth * 0.55))}, 0.62)`
          : 'rgba(156, 190, 230, 0.56)');
        bodyGrad.addColorStop(1, 'rgba(156, 190, 230, 0)');
      } else {
        bodyGrad.addColorStop(0, '#ffffff');
        bodyGrad.addColorStop(0.45, '#d6e5f5');
        bodyGrad.addColorStop(0.82, warmth > 0.05
          ? `rgba(${Math.round(lerp(136, 224, warmth * 0.45))}, ${Math.round(lerp(170, 168, warmth * 0.45))}, ${Math.round(lerp(206, 118, warmth * 0.45))}, 0.56)`
          : 'rgba(136, 170, 206, 0.54)');
        bodyGrad.addColorStop(1, 'rgba(136, 170, 206, 0)');
      }
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // 3. 积雪顶脊高光线（两端顺滑淡入圆角）
      const ridgeGrad = ctx.createLinearGradient(0, 0, width, 0);
      const edgeStop = clamp(sim.corner / Math.max(1, width), 0.03, 0.12);
      const ridgeColor = dark ? 'rgba(255, 255, 255, 0.88)' : 'rgba(116, 158, 202, 0.58)';
      ridgeGrad.addColorStop(0, 'transparent');
      ridgeGrad.addColorStop(edgeStop, ridgeColor);
      ridgeGrad.addColorStop(1 - edgeStop, ridgeColor);
      ridgeGrad.addColorStop(1, 'transparent');

      ctx.beginPath();
      for (let i = 0; i < len; i += 1) {
        const x = Math.min(width, i * step);
        if (i === 0) ctx.moveTo(x, topY[i] + 0.5);
        else ctx.lineTo(x, topY[i] + 0.5);
      }
      ctx.strokeStyle = ridgeGrad;
      ctx.lineWidth = 1.15;
      ctx.lineJoin = 'round';
      ctx.stroke();

      if (!dark) {
        const innerGrad = ctx.createLinearGradient(0, 0, width, 0);
        innerGrad.addColorStop(0, 'transparent');
        innerGrad.addColorStop(edgeStop, 'rgba(255, 255, 255, 0.92)');
        innerGrad.addColorStop(1 - edgeStop, 'rgba(255, 255, 255, 0.92)');
        innerGrad.addColorStop(1, 'transparent');
        ctx.beginPath();
        for (let i = 0; i < len; i += 1) {
          const x = Math.min(width, i * step);
          if (i === 0) ctx.moveTo(x, topY[i] + 1.45);
          else ctx.lineTo(x, topY[i] + 1.45);
        }
        ctx.strokeStyle = innerGrad;
        ctx.lineWidth = 1.05;
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawWetRim(ctx, sim, sprites, dark) {
      const { width, corner } = sim;
      const r = clamp(corner, 6, Math.min(28, width * 0.25));

      ctx.save();
      const mist = ctx.createLinearGradient(0, SKY - 10, 0, SKY + 3);
      mist.addColorStop(0, 'rgba(120, 196, 248, 0)');
      mist.addColorStop(0.72, dark ? 'rgba(138, 208, 255, 0.08)' : 'rgba(72, 152, 218, 0.06)');
      mist.addColorStop(1, 'rgba(120, 196, 248, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(r * 0.7, SKY - 10, Math.max(0, width - r * 1.4), 13);

      const sheen = ctx.createLinearGradient(0, 0, width, 0);
      sheen.addColorStop(0, 'transparent');
      sheen.addColorStop(0.08, dark ? 'rgba(174, 224, 255, 0.36)' : 'rgba(64, 146, 214, 0.34)');
      sheen.addColorStop(0.5, dark ? 'rgba(216, 242, 255, 0.52)' : 'rgba(84, 164, 228, 0.44)');
      sheen.addColorStop(0.92, dark ? 'rgba(174, 224, 255, 0.36)' : 'rgba(64, 146, 214, 0.34)');
      sheen.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.moveTo(r * 0.8, SKY + 0.5);
      ctx.lineTo(width - r * 0.8, SKY + 0.5);
      ctx.strokeStyle = sheen;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      const { bead } = sprites;
      for (const b of sim.beads) {
        const sc = b.baseScale + b.pulse * 0.18 + Math.sin(b.phase) * 0.025;
        ctx.globalAlpha = 0.62 + b.pulse * 0.34;
        ctx.drawImage(bead.canvas, b.x - bead.w * sc * 0.5, b.y - bead.h * sc * 0.5, bead.w * sc, bead.h * sc);
      }

      ctx.strokeStyle = dark ? 'rgba(202, 236, 255, 0.85)' : 'rgba(54, 134, 202, 0.72)';
      for (const rp of sim.ripples) {
        const k = rp.age / rp.life;
        const ease = 1 - (1 - k) * (1 - k);
        const rx = lerp(1.8, rp.maxR, ease);
        const ry = rx * 0.24;
        ctx.globalAlpha = (1 - k) * 0.68;
        ctx.lineWidth = lerp(1.15, 0.45, k);
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = dark ? 'rgba(222, 244, 255, 0.94)' : 'rgba(56, 138, 206, 0.84)';
      for (const sp of sim.splashes) {
        const k = sp.age / sp.life;
        ctx.globalAlpha = (1 - k) * 0.85;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * (1 - k * 0.42), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function paint(ctx, sim, sprites, dark, totalW, totalH, bleedX) {
      const { width, season } = sim;
      ctx.clearRect(0, 0, totalW, totalH);
      ctx.save();
      ctx.translate(bleedX, 0);

      // 先绘制输入框本体季节特效（处于上沿积雪/落花之下，视觉衔接更自然）
      if (sim.cardH > 0) {
        if (season === 'spring') drawSpringCard(ctx, sim, sprites, dark);
        else if (season === 'summer') drawSummerCard(ctx, sim, sprites, dark);
        else if (season === 'autumn') drawAutumnCard(ctx, sim, sprites, dark);
        else drawWinterCard(ctx, sim, sprites, dark);
      }

      const edgeFade = (x, y) => {
        const top = smoothstep(0, 34, y);
        const side = smoothstep(0, 26, x) * smoothstep(0, 26, width - x);
        return top * side;
      };

      if (season === 'winter') {
        drawSnowbank(ctx, sim, dark);
        ctx.save();
        for (const pf of sim.puffs) {
          const k = pf.age / pf.life;
          const r = lerp(1.4, pf.maxR, 1 - (1 - k) * (1 - k));
          const g = ctx.createRadialGradient(pf.x, pf.y, 0, pf.x, pf.y, r);
          if (pf.warm) {
            g.addColorStop(0, `rgba(255, 224, 152, ${(1 - k) * 0.56})`);
            g.addColorStop(1, 'rgba(255, 200, 110, 0)');
          } else if (dark) {
            g.addColorStop(0, `rgba(242, 250, 255, ${(1 - k) * 0.48})`);
            g.addColorStop(1, 'rgba(242, 250, 255, 0)');
          } else {
            g.addColorStop(0, `rgba(142, 180, 218, ${(1 - k) * 0.36})`);
            g.addColorStop(1, 'rgba(142, 180, 218, 0)');
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pf.x, pf.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        const { sparkle } = sprites;
        for (const sp of sim.sparkles) {
          const twinkle = Math.sin((sp.age / sp.life) * Math.PI);
          if (twinkle <= 0.04) continue;
          const sc = sp.scale * (0.65 + 0.35 * twinkle);
          ctx.globalAlpha = twinkle * (dark ? 0.92 : 0.78);
          ctx.drawImage(
            sparkle.canvas,
            sp.x - sparkle.w * sc * 0.5,
            sp.y - sparkle.h * sc * 0.5,
            sparkle.w * sc,
            sparkle.h * sc,
          );
        }
        ctx.restore();
      } else if (season === 'summer') {
        drawWetRim(ctx, sim, sprites, dark);
      }

      if (season === 'spring') {
        const { mote } = sprites;
        ctx.save();
        for (const m of sim.motes) {
          const glow = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(m.phase));
          const fade = edgeFade(m.x, m.y) * smoothstep(SKY + 2, SKY - 16, m.y);
          ctx.globalAlpha = fade * glow * (dark ? 0.52 : 0.44);
          ctx.drawImage(
            mote.canvas,
            m.x - mote.w * m.scale * 0.5,
            m.y - mote.h * m.scale * 0.5,
            mote.w * m.scale,
            mote.h * m.scale,
          );
        }
        ctx.restore();
      }

      for (const p of sim.particles) {
        const bottomCutoff = season === 'winter' ? snowSurfaceAt(sim.snowProfile, p.x) + 1 : SKY + 2;
        if (p.y < -16 || p.y > bottomCutoff + 2) continue;
        const fade = edgeFade(p.x, p.y) * (
          season === 'summer'
            ? smoothstep(bottomCutoff + 2, bottomCutoff - 4, p.y)
            : smoothstep(bottomCutoff + 2, bottomCutoff - 10, p.y)
        );
        if (fade <= 0.01) continue;

        ctx.save();
        ctx.translate(p.x, p.y);

        if (season === 'spring') {
          const sprite = sprites.petals[p.variant];
          const tiltScale = 0.24 + 0.76 * Math.abs(Math.cos(p.tilt));
          ctx.globalAlpha = fade * lerp(0.45, 0.94, p.z);
          ctx.rotate(p.rot);
          ctx.scale(p.scale, p.scale * tiltScale);
          ctx.drawImage(sprite.canvas, -sprite.w * 0.5, -sprite.h * 0.5, sprite.w, sprite.h);
        } else if (season === 'summer') {
          const sprite = sprites.drops[p.layer];
          const angle = Math.atan2(p.vy, p.vx) - Math.PI * 0.5;
          ctx.globalAlpha = fade * lerp(0.38, 0.88, p.z);
          ctx.rotate(angle);
          ctx.scale(1, p.len);
          ctx.drawImage(sprite.canvas, -sprite.w * 0.5, -sprite.h + 4, sprite.w, sprite.h);
        } else if (season === 'autumn') {
          const sprite = sprites.leaves[p.variant];
          const tiltScale = 0.38 + 0.62 * Math.abs(Math.cos(p.tilt));
          ctx.globalAlpha = fade * lerp(0.52, 0.96, p.z);
          ctx.rotate(p.rot);
          ctx.scale(p.scale, p.scale * tiltScale);
          ctx.drawImage(sprite.canvas, -sprite.w * 0.5, -sprite.h * 0.5, sprite.w, sprite.h);
        } else {
          const sprite = p.kind === 'crystal'
            ? sprites.crystals[p.variant]
            : p.kind === 'bokeh'
              ? sprites.bokeh
              : sprites.flake;
          ctx.globalAlpha = fade * lerp(0.42, 0.96, p.z);
          if (p.kind === 'crystal') ctx.rotate(p.rot);
          ctx.drawImage(
            sprite.canvas,
            -sprite.w * p.scale * 0.5,
            -sprite.h * p.scale * 0.5,
            sprite.w * p.scale,
            sprite.h * p.scale,
          );
        }
        ctx.restore();
      }

      if (season === 'spring' || season === 'autumn') {
        const list = season === 'spring' ? sprites.petals : sprites.leaves;
        for (const s of sim.settled) {
          const sprite = list[s.variant];
          const sideFade = smoothstep(0, 22, s.x) * smoothstep(0, 22, width - s.x);
          const tremble = !s.lifting ? Math.sin(sim.time * 2.6 + s.x * 0.08) * 0.035 : 0;
          ctx.save();
          ctx.globalAlpha = sideFade * s.alpha * 0.92;
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot + tremble);
          ctx.scale(s.scale, s.scale * s.squash);
          ctx.drawImage(sprite.canvas, -sprite.w * 0.5, -sprite.h * 0.5, sprite.w, sprite.h);
          ctx.restore();
        }
      }

      ctx.restore();
    }

    function useSeason() {
      const current = () => SEASONS[new Date().getMonth()];
      const [season, setSeason] = useState(current);
      useEffect(() => {
        const refresh = () => setSeason(current());
        const timer = window.setInterval(refresh, 60_000);
        window.addEventListener('focus', refresh);
        document.addEventListener('visibilitychange', refresh);
        return () => {
          window.clearInterval(timer);
          window.removeEventListener('focus', refresh);
          document.removeEventListener('visibilitychange', refresh);
        };
      }, []);
      return season;
    }

    function WeatherCanvas({ season, pointerRef, typingRef }) {
      const ref = useRef(null);
      useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const layer = canvas.parentElement;
        const card = canvas.closest('[data-composer-card]');
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const forcedColors = window.matchMedia('(forced-colors: active)');
        const isDark = () => document.body.hasAttribute('data-ds-dark-theme');
        const readCorner = () => {
          const raw = card ? parseFloat(window.getComputedStyle(card).borderTopLeftRadius) : 18;
          return Number.isFinite(raw) ? clamp(raw, 0, 28) : 18;
        };

        let dark = isDark();
        let sprites = buildSprites(season, dark);
        let width = 0;
        let cardH = 0;
        let totalW = 0;
        let totalH = SKY + RIM;
        let bleedX = 0;
        let corner = readCorner();
        let sim = null;
        let visible = false;
        let frame = 0;
        let last = 0;

        function ensureTheme() {
          const nextDark = isDark();
          if (nextDark !== dark) {
            dark = nextDark;
            sprites = buildSprites(season, dark);
          }
        }

        function tick(now) {
          const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
          last = now;
          ensureTheme();
          if (sim) {
            stepSimulation(sim, dt, pointerRef.current, typingRef.current);
            paint(ctx, sim, sprites, dark, totalW, totalH, bleedX);
          }
          frame = window.requestAnimationFrame(tick);
        }

        function refresh() {
          window.cancelAnimationFrame(frame);
          last = 0;
          if (!width || !sim || document.hidden || !visible || forcedColors.matches) return;
          ensureTheme();
          paint(ctx, sim, sprites, dark, totalW, totalH, bleedX);
          if (!motion.matches) frame = window.requestAnimationFrame(tick);
        }

        function resize() {
          const layerRect = layer ? layer.getBoundingClientRect() : canvas.getBoundingClientRect();
          const cardRect = card ? card.getBoundingClientRect() : null;
          corner = readCorner();

          if (cardRect && cardRect.width > 0 && cardRect.height > 0) {
            width = cardRect.width;
            cardH = cardRect.height;
            bleedX = BLEED;
            totalW = width + BLEED * 2;
            totalH = SKY + cardH + BLEED;
            const offsetLeft = cardRect.left - layerRect.left;
            const offsetTop = cardRect.top - layerRect.top;
            canvas.style.inset = 'auto';
            canvas.style.left = `${offsetLeft - BLEED}px`;
            canvas.style.top = `${offsetTop - SKY}px`;
            canvas.style.width = `${totalW}px`;
            canvas.style.height = `${totalH}px`;
          } else {
            width = layerRect.width;
            cardH = 0;
            bleedX = 0;
            totalW = width;
            totalH = SKY + RIM;
            canvas.style.left = '0px';
            canvas.style.top = `${-SKY}px`;
            canvas.style.width = '100%';
            canvas.style.height = `${totalH}px`;
          }

          const scale = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.round(totalW * scale);
          canvas.height = Math.round(totalH * scale);
          ctx.setTransform(scale, 0, 0, scale, 0, 0);
          if (width > 0) {
            if (!sim) sim = createSimulation(season, width, cardH, corner);
            else resizeSimulation(sim, width, cardH, corner);
          }
          refresh();
        }

        const dimensions = new ResizeObserver(resize);
        const intersection = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          refresh();
        });
        const theme = new MutationObserver(() => {
          ensureTheme();
          if (motion.matches || !frame) refresh();
        });
        if (layer) dimensions.observe(layer);
        if (card) dimensions.observe(card);
        intersection.observe(canvas);
        theme.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
        document.addEventListener('visibilitychange', refresh);
        window.addEventListener('resize', resize);
        motion.addEventListener('change', refresh);
        forcedColors.addEventListener('change', refresh);
        resize();
        return () => {
          window.cancelAnimationFrame(frame);
          dimensions.disconnect();
          intersection.disconnect();
          theme.disconnect();
          document.removeEventListener('visibilitychange', refresh);
          window.removeEventListener('resize', resize);
          motion.removeEventListener('change', refresh);
          forcedColors.removeEventListener('change', refresh);
        };
      }, [season, pointerRef, typingRef]);
      return h('canvas', { ref, 'aria-hidden': true });
    }

    function usePreference(form) {
      const [pending, setPending] = useState(false);
      const [failed, setFailed] = useState(false);
      const snapshot = useSyncExternalStore(form.subscribe, form.getSnapshot);
      const ready = snapshot.status === 'ready';
      const enabled = ready && snapshot.value?.enabled === true;
      const writable = ready && snapshot.writable;

      async function save(value) {
        setFailed(false);
        setPending(true);
        try {
          const accepted = await form.set('enabled', value);
          setFailed(!accepted);
          return accepted;
        } catch {
          setFailed(true);
          return false;
        } finally {
          setPending(false);
        }
      }

      return { enabled, writable, pending, failed, save };
    }

    function WeatherOverlay({ t, preference }) {
      if (!preference.enabled) return null;
      return h(WeatherLayer, { t, preference });
    }

    function WeatherLayer({ t, preference }) {
      const season = useSeason();
      const layer = useRef(null);
      const pointerRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, active: false, time: 0 });
      const typingRef = useRef({ focused: false, lastTypeAt: 0, pending: [] });
      const [near, setNear] = useState(false);

      useEffect(() => {
        const card = layer.current?.closest('[data-composer-card]');
        if (!card) return;
        const reset = () => {
          setNear(false);
          pointerRef.current.active = false;
          pointerRef.current.vx = 0;
          pointerRef.current.vy = 0;
        };

        function caretX() {
          const rect = card.getBoundingClientRect();
          try {
            const sel = window.getSelection();
            if (sel && sel.rangeCount > 0) {
              const range = sel.getRangeAt(0);
              const cr = range.getBoundingClientRect();
              if (cr && cr.height > 0 && cr.left >= rect.left && cr.left <= rect.right) {
                return cr.left - rect.left;
              }
            }
          } catch {
            // ignore selection edge cases
          }
          return rect.width * (0.22 + ((performance.now() * 0.00018) % 0.56));
        }

        function pushTyping(type) {
          const tr = typingRef.current;
          const now = performance.now();
          if (type !== 'focus') tr.lastTypeAt = now;
          if (tr.pending.length < 12) tr.pending.push({ type, x: caretX() });
        }

        let lastKeyAt = 0;
        function onKeyDown(event) {
          if (event.metaKey || event.ctrlKey || event.altKey) return;
          if (event.key === 'Shift' || event.key === 'CapsLock' || event.key === 'Tab' || event.key === 'Escape') return;
          const now = performance.now();
          if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
            lastKeyAt = now;
            pushTyping('send');
            return;
          }
          if (now - lastKeyAt > 42) {
            lastKeyAt = now;
            pushTyping('key');
          }
        }

        function onInput() {
          const now = performance.now();
          if (now - lastKeyAt > 48) {
            lastKeyAt = now;
            pushTyping('key');
          }
        }

        function onFocusIn(event) {
          if (event.target?.closest('.dsh-weather-dismiss')) return;
          typingRef.current.focused = true;
          pushTyping('focus');
        }

        function onFocusOut(event) {
          if (!card.contains(event.relatedTarget)) {
            typingRef.current.focused = false;
          }
        }

        function move(event) {
          if (event.pointerType === 'touch' || card.closest('[inert]')) return reset();
          const { left, right, top, bottom, width, height } = card.getBoundingClientRect();
          const inZone = width > 0 && event.clientX >= left - 8 && event.clientX <= right + 8 &&
            event.clientY >= top - SKY && event.clientY <= bottom + 8;
          if (preference.writable) setNear(inZone);

          const p = pointerRef.current;
          const cx = event.clientX - left;
          const cy = event.clientY - (top - SKY);
          const inSky = width > 0 && cx >= -24 && cx <= width + 24 && cy >= -16 && cy <= SKY + height + 16;
          if (inSky) {
            const now = performance.now();
            const dt = p.active && p.time ? clamp((now - p.time) / 1000, 0.008, 0.1) : 0;
            if (dt > 0) {
              const vx = clamp((cx - p.x) / dt, -420, 420);
              const vy = clamp((cy - p.y) / dt, -320, 320);
              p.vx = lerp(p.vx, vx, 0.45);
              p.vy = lerp(p.vy, vy, 0.45);
            }
            p.x = cx;
            p.y = cy;
            p.time = now;
            p.active = true;
          } else {
            p.active = false;
          }
        }

        card.addEventListener('keydown', onKeyDown, true);
        card.addEventListener('input', onInput, true);
        card.addEventListener('compositionupdate', onInput, true);
        card.addEventListener('focusin', onFocusIn, true);
        card.addEventListener('focusout', onFocusOut, true);
        document.addEventListener('pointermove', move, { passive: true });
        document.documentElement.addEventListener('pointerleave', reset);
        window.addEventListener('blur', reset);
        return () => {
          card.removeEventListener('keydown', onKeyDown, true);
          card.removeEventListener('input', onInput, true);
          card.removeEventListener('compositionupdate', onInput, true);
          card.removeEventListener('focusin', onFocusIn, true);
          card.removeEventListener('focusout', onFocusOut, true);
          document.removeEventListener('pointermove', move);
          document.documentElement.removeEventListener('pointerleave', reset);
          window.removeEventListener('blur', reset);
        };
      }, [preference.writable]);

      async function hide(event) {
        if (preference.pending) return;
        const button = event.currentTarget;
        const editor = layer.current.closest('[data-composer-card]')?.querySelector('[contenteditable="true"]');
        const wasFocused = document.activeElement === button;
        if (await preference.save(false) && wasFocused && editor?.isConnected &&
            (document.activeElement === button || document.activeElement === document.body)) {
          editor.focus({ preventScroll: true });
        }
      }

      return h('div', { ref: layer, className: 'dsh-weather-layer', 'data-season': season,
        'data-near': near ? '' : undefined },
      h(WeatherCanvas, { season, pointerRef, typingRef }),
      preference.writable && h('button', {
        type: 'button', className: 'dsh-weather-dismiss', onClick: hide,
        'aria-disabled': preference.pending || undefined,
        title: preference.failed ? t('failed') : undefined,
      }, preference.failed ? t('failed') : t(`hide.${season}`), h('span', { 'aria-hidden': true }, '×')));
    }

    function AppearanceSetting({ t, preference }) {
      const description = useId();
      return h('label', { className: 'dsh-weather-setting' },
        h('span', null,
          h('span', null, t('title')),
          h('span', { id: description, className: 'dsh-weather-description' }, t('description')),
          preference.failed && h('span', { className: 'dsh-weather-failure', role: 'status' }, t('failed'))),
        h('input', {
          type: 'checkbox', role: 'switch', className: 'dsh-weather-switch',
          'aria-label': t('title'), 'aria-describedby': description,
          checked: preference.enabled, disabled: !preference.writable || preference.pending,
          onChange: event => { void preference.save(event.currentTarget.checked); },
        }));
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(ID, copy));
      ctx.effect(() => {
        const node = document.createElement('style');
        node.textContent = styles;
        document.head.append(node);
        return () => node.remove();
      });

      const settings = ctx.configForms.get(ID);
      const form = {
        subscribe: listener => settings.subscribe(listener),
        getSnapshot: () => settings.getSnapshot(),
        set: (field, value) => settings.set(field, value),
      };
      function ComposerWeather(props) {
        return h(WeatherOverlay, { ...props, preference: usePreference(form) });
      }
      function WeatherSetting(props) {
        return h(AppearanceSetting, { ...props, preference: usePreference(form) });
      }

      ctx.slots.inject('conversation.input.overlay', () => ctx.slots.register({
        name: 'conversation.input.overlay', id: ID, locale: ID,
      }, ComposerWeather));
      ctx.slots.inject('settings.general.item', () => ctx.slots.register({
        name: 'settings.general.item', id: ID, locale: ID, order: 10.5,
      }, WeatherSetting));
    }

    return { apply, inject: ['slots', 'configForms', 'locale'] };
  },
});
