import { useEffect, useRef } from 'react';
import {
  ABOVE_CLIP_HEIGHT,
  ATM_RADIUS,
  DOME_CLIP_RADIUS,
  DOME_CX,
  DOME_CY,
  DOME_RIM_RADIUS,
  EXCHANGE_BEACONS,
  HORIZON_ARCS,
  HORIZON_LOGICAL_HEIGHT,
  HORIZON_LOGICAL_WIDTH,
  HORIZON_REGIONS,
  WIREFRAME_PATHS,
  WIREFRAME_RADII,
  type DotLayer,
  type HorizonArc,
} from '@/data/horizonData';

interface CompiledRegion {
  landPath: Path2D;
  clippedDots: DotLayer[];
  halos: [number, number, number, number][];
  unclippedDots: DotLayer[];
  twinkleDots: DotLayer[];
  bloomRipples: (typeof HORIZON_REGIONS)[number]['bloomRipples'];
}

interface CompiledArc extends HorizonArc {
  path: Path2D;
  length: number;
}

function measureQuadBezierLength(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  steps = 80,
): number {
  let len = 0;
  let prevX = x0;
  let prevY = y0;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
    len += Math.hypot(x - prevX, y - prevY);
    prevX = x;
    prevY = y;
  }
  return len;
}

function drawDotLayer(
  ctx: CanvasRenderingContext2D,
  layer: DotLayer,
  alphaScale = 1,
): void {
  const alpha = layer.opacity * alphaScale;
  if (alpha <= 0.002) return;
  ctx.strokeStyle = layer.stroke;
  ctx.lineWidth = layer.width;
  ctx.lineCap = 'round';
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  const { pts } = layer;
  for (let i = 0; i < pts.length; i += 2) {
    const x = pts[i];
    const y = pts[i + 1];
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y);
  }
  ctx.stroke();
}

function positiveMod(val: number, period: number): number {
  return ((val % period) + period) % period;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function evalBloomOpacity(
  elapsedSec: number,
  delaySec: number,
  durationSec: number,
  keyframe: 'bo9' | 'bo13',
): number {
  const p = positiveMod(elapsedSec - delaySec, durationSec) / durationSec;
  if (keyframe === 'bo9') {
    if (p < 0.04) return lerp(0, 0.95, p / 0.04);
    if (p < 0.0956) return 0.95;
    if (p < 0.24) return lerp(0.95, 0, (p - 0.0956) / (0.24 - 0.0956));
    return 0;
  }
  if (p < 0.0277) return lerp(0, 0.95, p / 0.0277);
  if (p < 0.0662) return 0.95;
  if (p < 0.1662) return lerp(0.95, 0, (p - 0.0662) / (0.1662 - 0.0662));
  return 0;
}

function evalRingState(
  elapsedSec: number,
  delaySec: number,
  durationSec: number,
  keyframe: '9' | '13',
): { opacity: number; scale: number } {
  const p = positiveMod(elapsedSec - delaySec, durationSec) / durationSec;
  if (keyframe === '9') {
    if (p < 0.04) {
      const k = p / 0.04;
      return { opacity: lerp(0, 0.85, k), scale: lerp(0.7, 1.2, k) };
    }
    if (p < 0.2111) {
      const k = (p - 0.04) / (0.2111 - 0.04);
      return { opacity: lerp(0.85, 0, k), scale: lerp(1.2, 3.6, k) };
    }
    return { opacity: 0, scale: 3.6 };
  }
  if (p < 0.0277) {
    const k = p / 0.0277;
    return { opacity: lerp(0, 0.85, k), scale: lerp(0.7, 1.2, k) };
  }
  if (p < 0.1462) {
    const k = (p - 0.0277) / (0.1462 - 0.0277);
    return { opacity: lerp(0.85, 0, k), scale: lerp(1.2, 3.6, k) };
  }
  return { opacity: 0, scale: 3.6 };
}

function evalPinScale(
  elapsedSec: number,
  delaySec: number,
  durationSec: number,
  keyframe: '9' | '13',
): number {
  const p = positiveMod(elapsedSec - delaySec, durationSec) / durationSec;
  if (keyframe === '9') {
    if (p < 0.04) return lerp(1, 1.9, p / 0.04);
    if (p < 0.0956) return 1.9;
    if (p < 0.24) return lerp(1.9, 1, (p - 0.0956) / (0.24 - 0.0956));
    return 1;
  }
  if (p < 0.0277) return lerp(1, 1.9, p / 0.0277);
  if (p < 0.0662) return 1.9;
  if (p < 0.1662) return lerp(1.9, 1, (p - 0.0662) / (0.1662 - 0.0662));
  return 1;
}

export function HorizonCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const compiledRegions: CompiledRegion[] = HORIZON_REGIONS.map((region) => ({
      landPath: new Path2D(region.landPath),
      clippedDots: region.clippedDots,
      halos: region.halos,
      unclippedDots: region.unclippedDots,
      twinkleDots: region.twinkleDots,
      bloomRipples: region.bloomRipples,
    }));

    const compiledWireframePaths = WIREFRAME_PATHS.map((d) => new Path2D(d));

    const compiledArcs: CompiledArc[] = HORIZON_ARCS.map((arc) => ({
      ...arc,
      path: new Path2D(`M${arc.x0} ${arc.y0} Q${arc.cx} ${arc.cy} ${arc.x1} ${arc.y1}`),
      length: measureQuadBezierLength(
        arc.x0,
        arc.y0,
        arc.cx,
        arc.cy,
        arc.x1,
        arc.y1,
      ),
    }));

    const offscreen = document.createElement('canvas');
    const offCtx = offscreen.getContext('2d');

    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewScale = 1;
    let offsetX = 0;
    let offsetY = 0;

    const drawBackdrop = () => {
      if (!offCtx || cssWidth <= 0 || cssHeight <= 0) return;

      offscreen.width = Math.max(1, Math.round(cssWidth * dpr));
      offscreen.height = Math.max(1, Math.round(cssHeight * dpr));

      offCtx.setTransform(1, 0, 0, 1, 0, 0);
      offCtx.clearRect(0, 0, offscreen.width, offscreen.height);

      offCtx.save();
      offCtx.setTransform(
        dpr * viewScale,
        0,
        0,
        dpr * viewScale,
        dpr * offsetX,
        dpr * offsetY,
      );

      // 1. Atmospheric halo (#atm)
      const atmGrad = offCtx.createRadialGradient(
        DOME_CX,
        DOME_CY,
        0,
        DOME_CX,
        DOME_CY,
        ATM_RADIUS,
      );
      atmGrad.addColorStop(0, 'rgba(91, 75, 240, 0)');
      atmGrad.addColorStop(0.82, 'rgba(91, 75, 240, 0)');
      atmGrad.addColorStop(0.829, 'rgba(91, 75, 240, 0.17)');
      atmGrad.addColorStop(0.93, 'rgba(74, 63, 216, 0.05)');
      atmGrad.addColorStop(1, 'rgba(10, 11, 14, 0)');
      offCtx.fillStyle = atmGrad;
      offCtx.beginPath();
      offCtx.arc(DOME_CX, DOME_CY, ATM_RADIUS, 0, Math.PI * 2);
      offCtx.fill();

      // Linear gradient matching SVG objectBoundingBox for rimg on r=1700 circle
      const rimGrad = offCtx.createLinearGradient(
        DOME_CX - DOME_RIM_RADIUS,
        0,
        DOME_CX + DOME_RIM_RADIUS,
        0,
      );
      rimGrad.addColorStop(0, '#2962FF');
      rimGrad.addColorStop(0.5, '#8B5CF6');
      rimGrad.addColorStop(1, '#2962FF');

      // 2. Wide blurred atmospheric rim (#bl2, stdDeviation=34)
      offCtx.save();
      offCtx.globalAlpha = 0.12;
      offCtx.strokeStyle = rimGrad;
      offCtx.lineWidth = 70;
      offCtx.filter = `blur(${Math.max(1, 34 * viewScale * dpr)}px)`;
      offCtx.beginPath();
      offCtx.arc(DOME_CX, DOME_CY, DOME_RIM_RADIUS, 0, Math.PI * 2);
      offCtx.stroke();
      offCtx.restore();

      // 3. Dark planetary dome (#060709)
      offCtx.fillStyle = '#060709';
      offCtx.beginPath();
      offCtx.arc(DOME_CX, DOME_CY, DOME_RIM_RADIUS, 0, Math.PI * 2);
      offCtx.fill();

      // 4. Clipped interior (#dome + #above)
      offCtx.save();
      offCtx.beginPath();
      offCtx.arc(DOME_CX, DOME_CY, DOME_CLIP_RADIUS, 0, Math.PI * 2);
      offCtx.clip();
      offCtx.beginPath();
      offCtx.rect(0, 0, HORIZON_LOGICAL_WIDTH, ABOVE_CLIP_HEIGHT);
      offCtx.clip();

      // Wireframe lat/long grid
      offCtx.save();
      offCtx.strokeStyle = '#1A1F2E';
      offCtx.globalAlpha = 0.3;
      offCtx.lineWidth = 1;
      for (const r of WIREFRAME_RADII) {
        offCtx.beginPath();
        offCtx.arc(DOME_CX, DOME_CY, r, 0, Math.PI * 2);
        offCtx.stroke();
      }
      for (const path of compiledWireframePaths) {
        offCtx.stroke(path);
      }
      offCtx.restore();

      // Regions: landmasses (native Path2D), clipped city lights, radial halos, static city lights
      for (const region of compiledRegions) {
        offCtx.save();
        offCtx.fillStyle = '#0E1526';
        offCtx.globalAlpha = 0.75;
        offCtx.fill(region.landPath);
        offCtx.strokeStyle = '#26324D';
        offCtx.globalAlpha = 0.55;
        offCtx.lineWidth = 0.6;
        offCtx.lineJoin = 'round';
        offCtx.stroke(region.landPath);
        offCtx.restore();

        offCtx.save();
        offCtx.clip(region.landPath);
        for (const layer of region.clippedDots) {
          drawDotLayer(offCtx, layer);
        }
        offCtx.restore();

        for (const [cx, cy, r, fillOpacity] of region.halos) {
          const lhGrad = offCtx.createRadialGradient(cx, cy, 0, cx, cy, r);
          lhGrad.addColorStop(0, 'rgba(139, 92, 246, 0.25)');
          lhGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
          offCtx.fillStyle = lhGrad;
          offCtx.globalAlpha = fillOpacity;
          offCtx.beginPath();
          offCtx.arc(cx, cy, r, 0, Math.PI * 2);
          offCtx.fill();
        }
        offCtx.globalAlpha = 1;

        for (const layer of region.unclippedDots) {
          drawDotLayer(offCtx, layer);
        }
      }

      offCtx.restore(); // end #dome + #above clip

      // 5. Crisp blurred rim highlight (#bl1, stdDeviation=9) + thin rim border
      offCtx.save();
      offCtx.globalAlpha = 0.18;
      offCtx.strokeStyle = rimGrad;
      offCtx.lineWidth = 8;
      offCtx.filter = `blur(${Math.max(1, 9 * viewScale * dpr)}px)`;
      offCtx.beginPath();
      offCtx.arc(DOME_CX, DOME_CY, DOME_RIM_RADIUS, 0, Math.PI * 2);
      offCtx.stroke();
      offCtx.restore();

      offCtx.save();
      offCtx.globalAlpha = 0.24;
      offCtx.strokeStyle = rimGrad;
      offCtx.lineWidth = 1.25;
      offCtx.beginPath();
      offCtx.arc(DOME_CX, DOME_CY, DOME_RIM_RADIUS, 0, Math.PI * 2);
      offCtx.stroke();
      offCtx.restore();

      // 6. Static base arc tracks + static soft beacon halos (#bh)
      offCtx.save();
      offCtx.strokeStyle = '#8B5CF6';
      offCtx.lineCap = 'round';
      offCtx.lineWidth = 1;
      offCtx.globalAlpha = 0.14;
      for (const arc of compiledArcs) {
        offCtx.stroke(arc.path);
      }
      offCtx.restore();

      for (const beacon of EXCHANGE_BEACONS) {
        const bhGrad = offCtx.createRadialGradient(
          beacon.x,
          beacon.y,
          0,
          beacon.x,
          beacon.y,
          11,
        );
        bhGrad.addColorStop(0, 'rgba(196, 181, 253, 0.5)');
        bhGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
        offCtx.fillStyle = bhGrad;
        offCtx.beginPath();
        offCtx.arc(beacon.x, beacon.y, 11, 0, Math.PI * 2);
        offCtx.fill();
      }

      offCtx.restore();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cssWidth = rect.width;
      cssHeight = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.round(cssWidth * dpr));
      canvas.height = Math.max(1, Math.round(cssHeight * dpr));

      viewScale = Math.max(
        cssWidth / HORIZON_LOGICAL_WIDTH,
        cssHeight / HORIZON_LOGICAL_HEIGHT,
      );
      offsetX = (cssWidth - HORIZON_LOGICAL_WIDTH * viewScale) / 2;
      offsetY = (cssHeight - HORIZON_LOGICAL_HEIGHT * viewScale) / 2;

      drawBackdrop();
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    const startMs = performance.now();
    let rafId = 0;

    const renderFrame = (nowMs: number) => {
      if (cssWidth <= 0 || cssHeight <= 0) return;

      const elapsedSec = reducedMotion ? 0 : (nowMs - startMs) / 1000;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Composite static offscreen backdrop
      ctx.drawImage(offscreen, 0, 0);

      ctx.save();
      ctx.setTransform(
        dpr * viewScale,
        0,
        0,
        dpr * viewScale,
        dpr * offsetX,
        dpr * offsetY,
      );

      // 1. Clipped twinkle & bloom city lights
      ctx.save();
      ctx.beginPath();
      ctx.arc(DOME_CX, DOME_CY, DOME_CLIP_RADIUS, 0, Math.PI * 2);
      ctx.clip();
      ctx.beginPath();
      ctx.rect(0, 0, HORIZON_LOGICAL_WIDTH, ABOVE_CLIP_HEIGHT);
      ctx.clip();

      const twPhase = positiveMod(elapsedSec + 0.7, 3.3) / 3.3;
      const twAlpha = reducedMotion
        ? 1
        : 0.625 + 0.375 * Math.cos(twPhase * Math.PI * 2);

      for (const region of compiledRegions) {
        for (const layer of region.twinkleDots) {
          drawDotLayer(ctx, layer, twAlpha);
        }

        if (!reducedMotion) {
          for (const bloom of region.bloomRipples) {
            const bAlpha = evalBloomOpacity(
              elapsedSec,
              bloom.delaySec,
              bloom.durationSec,
              bloom.keyframe,
            );
            if (bAlpha > 0.005) {
              for (const layer of bloom.layers) {
                drawDotLayer(ctx, layer, bAlpha);
              }
            }
          }
        }
      }
      ctx.restore();

      // 2. Pulsing Bezier data arcs
      ctx.save();
      ctx.lineCap = 'round';
      for (const arc of compiledArcs) {
        const dashProgress = reducedMotion
          ? 0.35
          : positiveMod(elapsedSec - arc.dashDelaySec, arc.durationSec) /
            arc.durationSec;
        const opacityPhase = reducedMotion
          ? 0
          : positiveMod(
              elapsedSec - arc.opacityDelaySec,
              arc.opacityDurationSec,
            ) / arc.opacityDurationSec;
        const arcOpacity =
          0.775 + 0.225 * Math.cos(opacityPhase * Math.PI * 2);

        const dashLen = 0.16 * arc.length;
        const gapLen = 0.84 * arc.length;
        ctx.setLineDash([dashLen, gapLen]);
        ctx.lineDashOffset = (1 - dashProgress) * arc.length;

        // Soft aura stroke
        ctx.strokeStyle = '#8B5CF6';
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.14 * arcOpacity;
        ctx.stroke(arc.path);

        // Crisp core stroke
        ctx.strokeStyle = arc.strokeColor;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = arcOpacity;
        ctx.stroke(arc.path);
      }
      ctx.setLineDash([]);
      ctx.restore();

      // 3. Exchange hub beacons & monospace labels
      for (const beacon of EXCHANGE_BEACONS) {
        if (!reducedMotion) {
          const haloProgress = positiveMod(
            elapsedSec - beacon.haloDelaySec,
            3.6,
          ) / 3.6;
          // ease-out cubic approximation for hub pulse
          const easedHalo = 1 - Math.pow(1 - haloProgress, 2.2);
          const haloScale = lerp(1, 3.2, easedHalo);
          const haloOpacity = lerp(0.55, 0, easedHalo);

          if (haloOpacity > 0.01) {
            ctx.save();
            ctx.strokeStyle = '#C4B5FD';
            ctx.lineWidth = 0.8;
            ctx.globalAlpha = haloOpacity;
            ctx.beginPath();
            ctx.arc(beacon.x, beacon.y, 6 * haloScale, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          const ring = evalRingState(
            elapsedSec,
            beacon.pulseDelaySec,
            beacon.pulseDurationSec,
            beacon.pulseKeyframe,
          );
          if (ring.opacity > 0.01) {
            ctx.save();
            ctx.strokeStyle = '#DDD6FE';
            ctx.lineWidth = 0.8;
            ctx.globalAlpha = ring.opacity;
            ctx.beginPath();
            ctx.arc(beacon.x, beacon.y, 4 * ring.scale, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        const pinScale = reducedMotion
          ? 1
          : evalPinScale(
              elapsedSec,
              beacon.pulseDelaySec,
              beacon.pulseDurationSec,
              beacon.pulseKeyframe,
            );

        ctx.save();
        ctx.fillStyle = '#F5F3FF';
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(beacon.x, beacon.y, 2.8 * pinScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Labels
      ctx.save();
      ctx.fillStyle = '#9AA0B2';
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.textBaseline = 'alphabetic';
      const spacedCtx = ctx as CanvasRenderingContext2D & {
        letterSpacing?: string;
      };
      if ('letterSpacing' in spacedCtx) {
        spacedCtx.letterSpacing = '1.44px';
      }
      for (const beacon of EXCHANGE_BEACONS) {
        ctx.textAlign = beacon.textAlign;
        ctx.fillText(beacon.label, beacon.labelX, beacon.labelY);
      }
      ctx.restore();

      ctx.restore();
    };

    const tick = (nowMs: number) => {
      renderFrame(nowMs);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startAnimation = () => {
      window.cancelAnimationFrame(rafId);
      if (reducedMotion) {
        renderFrame(performance.now());
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMotionChange = (ev: MediaQueryListEvent) => {
      reducedMotion = ev.matches;
      startAnimation();
    };

    resize();
    startAnimation();

    const observer = new ResizeObserver(() => {
      resize();
      if (reducedMotion) {
        renderFrame(performance.now());
      }
    });
    observer.observe(canvas);
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div
      className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 75% 72% at 50% 45%, rgba(10,11,14,0) 52%, rgba(10,11,14,0.9) 100%)',
        }}
      />
    </div>
  );
}
