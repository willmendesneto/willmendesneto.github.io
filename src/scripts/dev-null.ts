import {
  createDigit,
  createTank,
  crackIce,
  isStill,
  motionShake,
  pushDigits,
  separateDigits,
  sloshTank,
  stepDigit,
  stepTank,
  waterTop,
  windowShake,
  type Digit,
  type Ice,
  type Point,
  type Tank,
  type TankLimits,
  type TankWorld,
} from '../lib/dev-null';

/** Body glyphs of the water, picked by column and row; spaces keep it sparse. */
const WATER = ['≈', '~', '·', ' ', '~', ' ', '·', ' '];
/** Body glyphs of the ice, fixed per cell. */
const ICE = ['░', '*', '·', ' '];
const SHAKE_STEPS = 6;
const SHAKE_STEP_MS = 260;
const SHAKE_MOVE = 40;

interface Colours {
  accent: string;
  ink: string;
  ice: string;
  surface: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  glyph: string;
}

function readColours(root: HTMLElement): Colours {
  const style = getComputedStyle(root);
  return {
    accent: style.getPropertyValue('--color-accent').trim(),
    ink: style.getPropertyValue('--color-ink').trim(),
    ice: style.getPropertyValue('--color-ice').trim(),
    surface: style.getPropertyValue('--color-surface').trim(),
  };
}

/**
 * The 404 tank, "Lost in /dev/null" (docs/THEME.md, "404 tank"). Glyph water fills the tank block
 * (above the copy on phones, under it on larger screens) and the 4·0·4 digits float on it. Dragging the browser window (its screenX/screenY,
 * polled each frame), dragging across the water, or the Shake button sloshes it. With reduced
 * motion it draws one still frame and shows no controls. The page's text and links never depend
 * on it: the canvas is aria-hidden.
 */
export function startDevNull(): void {
  const root = document.querySelector<HTMLElement>('[data-dev-null]');
  const canvas = root?.querySelector<HTMLCanvasElement>('[data-dev-null-canvas]');
  const copy = root?.querySelector<HTMLElement>('[data-dev-null-copy]');
  const box = root?.querySelector<HTMLElement>('[data-dev-null-tank]');
  const ctx = canvas?.getContext('2d');
  if (!root || !canvas || !copy || !box || !ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const status = root.querySelector<HTMLElement>('[data-dev-null-status]');
  const controls = root.querySelector<HTMLElement>('[data-dev-null-controls]');
  const shakeButton = root.querySelector<HTMLButtonElement>('[data-dev-null-shake]');
  const freezeButton = root.querySelector<HTMLButtonElement>('[data-dev-null-freeze]');
  const glyphs = [...(root.dataset.digits ?? '404')];

  let colours = readColours(root);
  let width = 0;
  let height = 0;
  let cell = 14;
  let fontSize = 96;
  let tank: Tank = createTank(1);
  let limits: TankLimits = { min: 0, max: 0 };
  let world: TankWorld = { cell, rest: 0, minX: 0, maxX: 0 };
  let digits: Digit[] = [];
  let particles: Particle[] = [];
  let time = 0;
  let last = 0;
  let announced = false;
  let motionAt = 0;
  let motionAsked = false;
  let ice: Ice = { frozen: false, cracks: 0 };
  let cracks: [number, number][][] = [];

  const layout = (): void => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = box.clientWidth;
    height = box.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = width < 520 ? 12 : 14;
    fontSize = Math.min(120, Math.max(64, width * 0.13));
    const top = waterTop(box.getBoundingClientRect(), copy.getBoundingClientRect());
    const rest = top + (height - top) * 0.38;
    tank = createTank(Math.ceil(width / cell) + 1);
    limits = { min: -(height - rest) * 0.7, max: (rest - top) * 0.8 };
    world = { cell, rest, minX: fontSize * 0.4, maxX: width - fontSize * 0.4 };
    digits = glyphs.map((_, i) => createDigit(width * (0.3 + i * 0.2), rest));
  };

  const surface = (i: number): number =>
    world.rest - (tank.heights[i] ?? 0) + (ice.frozen ? 0 : Math.sin(i * 0.35 + time * 1.6) * 2);

  const say = (message: string | undefined): void => {
    if (status && message) status.textContent = message;
  };

  const drawDigits = (): void => {
    ctx.font = `500 ${fontSize}px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ice.frozen ? colours.ice : colours.ink;
    digits.forEach((digit, i) => {
      ctx.save();
      ctx.translate(digit.x, digit.y);
      ctx.rotate(digit.angle);
      ctx.fillText(glyphs[i] ?? '', 0, 0);
      ctx.restore();
    });
  };

  const drawVeil = (): void => {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let i = 0; i < tank.heights.length; i += 1) ctx.lineTo(i * cell, surface(i));
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.globalAlpha = ice.frozen ? 0.16 : 0.1;
    ctx.fillStyle = ice.frozen ? colours.ice : colours.accent;
    ctx.fill();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = colours.surface;
    ctx.fill();
  };

  const drawWater = (): void => {
    ctx.font = `${cell}px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = ice.frozen ? colours.ice : colours.accent;
    const tick = Math.floor(time * 4);
    for (let i = 0; i < tank.heights.length; i += 1) {
      const top = surface(i);
      let row = 0;
      for (let y = top; y < height; y += cell, row += 1) {
        const glyph = waterGlyph(i, row, tick);
        if (glyph === ' ') continue;
        const depth = (y - top) / Math.max(1, height - top);
        ctx.globalAlpha = row === 0 ? 1 : Math.min(0.85, Math.max(0.2, 0.85 - depth * 0.6));
        ctx.fillText(glyph, i * cell, y);
      }
    }
  };

  const waterGlyph = (i: number, row: number, tick: number): string => {
    if (ice.frozen) return row === 0 ? '=' : ICE[(i * 7 + row * 13) % ICE.length]!;
    return row === 0 ? '~' : WATER[(i * 31 + row * 17 + tick + (i >> 2)) % WATER.length]!;
  };

  const drawCracks = (): void => {
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = colours.ink;
    ctx.lineWidth = 1.2;
    for (const crack of cracks) {
      ctx.beginPath();
      crack.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  };

  const draw = (): void => {
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
    drawDigits();
    drawVeil();
    drawWater();
    drawCracks();
    ctx.font = `500 ${cell}px 'JetBrains Mono', monospace`;
    for (const drop of particles) {
      ctx.globalAlpha = Math.min(1, drop.life);
      ctx.fillStyle = drop.glyph === '.' ? colours.accent : colours.ice;
      ctx.fillText(drop.glyph, drop.x, drop.y);
    }
    ctx.globalAlpha = 1;
  };

  const splash = (fromLeft: boolean, strength: number): void => {
    const x = fromLeft ? cell : width - cell;
    const y = surface(fromLeft ? 0 : tank.heights.length - 1);
    for (let k = 0; k < Math.min(16, strength / 2); k += 1) {
      const outward = (fromLeft ? 1 : -1) * (1 + Math.random() * 3);
      particles.push({ x, y, vx: outward, vy: -(3 + Math.random() * 5), life: 1.2, glyph: '.' });
    }
  };

  const step = (frames: number): void => {
    time += frames / 60;
    if (!ice.frozen) {
      stepTank(tank, frames, limits);
      for (const digit of digits) stepDigit(digit, tank, world, frames);
      separateDigits(digits, fontSize * 0.9);
    }
    particles = particles.filter((drop) => (drop.life -= frames / 60) > 0);
    for (const drop of particles) {
      drop.vy += 0.35 * frames;
      drop.x += drop.vx * frames;
      drop.y += drop.vy * frames;
    }
  };

  const moving = (): boolean => particles.length > 0 || (!ice.frozen && !isStill(tank));

  const addCrack = (): void => {
    let x = (0.05 + Math.random() * 0.9) * width;
    let y = world.rest + 4 + Math.random() * (height - world.rest) * 0.5;
    let angle = Math.random() * Math.PI * 2;
    const crack: [number, number][] = [[x, y]];
    for (let k = 0; k < 5; k += 1) {
      angle += (Math.random() - 0.5) * 1.6;
      x += Math.cos(angle) * (10 + Math.random() * 16);
      y = Math.min(height, Math.max(world.rest, y + Math.sin(angle) * (6 + Math.random() * 12)));
      crack.push([x, y]);
    }
    cracks.push(crack);
  };

  const shatter = (): void => {
    cracks = [];
    for (let k = 0; k < 70; k += 1) {
      particles.push({
        x: Math.random() * width,
        y: world.rest + Math.random() * (height - world.rest),
        vx: (Math.random() - 0.5) * 10,
        vy: -(4 + Math.random() * 8),
        life: 1.6,
        glyph: '#*/\\'[k % 4]!,
      });
    }
    sloshTank(tank, 50, -30);
    pushDigits(digits, 30, -40);
  };

  const setFrozen = (frozen: boolean): void => {
    ice = { frozen, cracks: 0 };
    cracks = [];
    freezeButton?.setAttribute('aria-pressed', String(frozen));
    if (frozen) for (const digit of digits) Object.assign(digit, { vx: 0, vy: 0 });
  };

  const crack = (dx: number, dy: number): void => {
    const hadCracks = ice.cracks > 0;
    const result = crackIce(ice, Math.abs(dx) + Math.abs(dy));
    if (result.broke) {
      setFrozen(false);
      shatter();
      say(root.dataset.msgThawed);
      return;
    }
    ice = result.state;
    addCrack();
    if (!hadCracks) say(root.dataset.msgCracking);
    draw();
  };

  const shake = (dx: number, dy: number): void => {
    if (ice.frozen) {
      crack(dx, dy);
      return;
    }
    sloshTank(tank, dx, dy);
    pushDigits(digits, dx, dy);
    if (Math.abs(dx) > 12) splash(dx > 0, Math.abs(dx));
    if (!announced) {
      say(root.dataset.msgWaves);
      announced = true;
    }
  };

  let windowAt: Point = { x: window.screenX, y: window.screenY };
  const frame = (now: number): void => {
    const frames = last === 0 ? 1 : Math.min(3, ((now - last) / 1000) * 60);
    last = now;
    const nextAt = { x: window.screenX, y: window.screenY };
    const moved = windowShake(windowAt, nextAt);
    windowAt = nextAt;
    if (moved) shake(moved.dx, moved.dy);
    if (moving()) {
      // Digits and drops step in one-frame slices too, like the water (src/lib/dev-null.ts).
      const slices = Math.ceil(frames);
      for (let k = 0; k < slices; k += 1) step(frames / slices);
      draw();
    }
    root.dataset.state = moving() ? 'moving' : ice.frozen ? 'frozen' : 'still';
    requestAnimationFrame(frame);
  };

  layout();
  const fontReady = document.fonts?.load(`500 ${cell}px 'JetBrains Mono'`) ?? Promise.resolve();
  void fontReady
    .catch(() => undefined)
    .then(() => {
      for (let i = 0; i < 90; i += 1) step(1);
      draw();
    });
  // Also with reduced motion: the still frame follows the card's size and the theme.
  new ResizeObserver(() => {
    if (box.clientWidth === width && box.clientHeight === height) return;
    layout();
    if (reducedMotion) for (let i = 0; i < 90; i += 1) step(1);
    draw();
  }).observe(box);
  new MutationObserver(() => {
    colours = readColours(root);
    draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if (reducedMotion) return;

  // Deltas from clientX/Y (WebKit leaves movementX at 0 for synthesised pointer events), measured
  // from the pointer's own press, so a new drag never jumps from where the last one ended.
  let pointerAt: Point | null = null;
  canvas.addEventListener('pointerdown', (event) => {
    pointerAt = { x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!pointerAt || !event.buttons) return;
    const at = { x: event.clientX, y: event.clientY };
    shake((at.x - pointerAt.x) * 1.5, (at.y - pointerAt.y) * 1.5);
    pointerAt = at;
  });
  const releasePointer = (): void => {
    pointerAt = null;
  };
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  // iOS Safari only sends devicemotion after the reader allows it, and only asks from a tap.
  const askForMotion = (): void => {
    if (motionAsked) return;
    motionAsked = true;
    const motion = window.DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    motion?.requestPermission?.().catch(() => undefined);
  };
  window.addEventListener('devicemotion', (event) => {
    const acceleration = event.acceleration;
    if (!acceleration) return;
    const now = performance.now();
    const moved = motionShake({ x: acceleration.x, y: acceleration.y }, now, motionAt);
    if (!moved) return;
    motionAt = now;
    shake(moved.dx, moved.dy);
  });
  shakeButton?.addEventListener('click', () => {
    askForMotion();
    for (let k = 0; k < SHAKE_STEPS; k += 1) {
      window.setTimeout(() => shake((k % 2 ? 1 : -1) * SHAKE_MOVE, 0), k * SHAKE_STEP_MS);
    }
  });
  freezeButton?.addEventListener('click', () => {
    const frozen = !ice.frozen;
    setFrozen(frozen);
    say(frozen ? root.dataset.msgFrozen : root.dataset.msgResumed);
    draw();
  });
  if (window.matchMedia('(pointer: coarse)').matches) say(root.dataset.msgTouch);
  controls?.removeAttribute('hidden');
  // A small first wave, so the tank reads as water on arrival, then it settles.
  sloshTank(tank, 18, 0);
  root.dataset.active = 'true';
  requestAnimationFrame(frame);
}
