import {
  addPoint,
  decayTrail,
  shouldEnableTrail,
  trailTheme,
  type TrailPoint,
  type TrailTheme,
} from '../lib/aurora-trail';

const POINTS_PER_COLOUR = 6;

/**
 * Aurora trail background (docs/THEME.md, "Aurora trail"). Desktop only: with a fine pointer and
 * motion allowed, mouse moves leave soft glows in the Aurora colours on a fixed canvas behind the
 * content. The frame loop runs only while the trail is visible.
 */
export function startAuroraTrail(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="aurora-trail"]');
  const ctx = canvas?.getContext('2d');
  const enabled = shouldEnableTrail({
    finePointer: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  });
  if (!canvas || !ctx || !enabled) return;

  // Read when a trail starts, so a theme switch applies to the next trail.
  const readTheme = (): TrailTheme => {
    const style = getComputedStyle(document.documentElement);
    return trailTheme((name) => style.getPropertyValue(name));
  };
  let theme = readTheme();
  if (theme.colours.length === 0) return;

  let trail: TrailPoint[] = [];
  let frame = 0;
  let last = 0;

  const resize = (): void => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  const draw = (now: number): void => {
    // Cap the step so a tab coming back from the background does not jump the whole fade.
    trail = decayTrail(trail, last === 0 ? undefined : Math.min(now - last, 100));
    last = now;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = theme.composite;
    const { colours, opacity } = theme;
    trail.forEach((point, index) => {
      const colour = colours[Math.floor(index / POINTS_PER_COLOUR) % colours.length];
      const radius = 70 + (1 - point.life) * 150;
      const glow = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius);
      glow.addColorStop(0, `rgba(${colour},${(opacity * point.life).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${colour},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(point.x - radius, point.y - radius, radius * 2, radius * 2);
    });
    frame = trail.length > 0 ? requestAnimationFrame(draw) : 0;
    if (frame === 0) last = 0;
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      trail = addPoint(trail, event.clientX, event.clientY);
      if (frame === 0) {
        const next = readTheme();
        if (next.colours.length > 0) theme = next;
        frame = requestAnimationFrame(draw);
      }
    },
    { passive: true },
  );
  canvas.dataset.active = 'true';
}
