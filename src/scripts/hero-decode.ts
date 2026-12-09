import {
  DECODE_FRAME_MS,
  DECODE_MS,
  DECODE_SESSION_KEY,
  decodeFrame,
  shouldDecode,
} from '../lib/hero-decode';

function played(): boolean {
  try {
    return sessionStorage.getItem(DECODE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function isReload(): boolean {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return entry?.type === 'reload';
}

function markPlayed(): void {
  try {
    sessionStorage.setItem(DECODE_SESSION_KEY, '1');
  } catch {
    // Blocked storage: the decode plays again on the next page load, which is harmless.
  }
}

/**
 * Hero name decode (docs/THEME.md). The real name stays in the <h1> as text, so readers, search and
 * no-JS visitors get it from the first frame. While playing, the text turns transparent (it keeps
 * the layout, so nothing shifts) and an aria-hidden overlay shows the glyphs resolving over it.
 */
export function startHeroDecode(): void {
  const root = document.querySelector<HTMLElement>('[data-decode]');
  const resolved = root?.querySelector<HTMLElement>('[data-decode-resolved]');
  const pending = root?.querySelector<HTMLElement>('[data-decode-pending]');
  const target = root?.dataset.decode ?? '';
  if (!root || !resolved || !pending || !target) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!shouldDecode({ reducedMotion, alreadyPlayed: played(), isReload: isReload() })) {
    root.dataset.decodeState = 'done';
    return;
  }
  markPlayed();
  root.dataset.decodeState = 'playing';
  const start = performance.now();

  const finish = () => {
    clearInterval(timer);
    root.dataset.decodeState = 'done';
    resolved.textContent = '';
    pending.textContent = '';
  };
  const tick = () => {
    const progress = (performance.now() - start) / DECODE_MS;
    if (progress >= 1) return finish();
    const frame = decodeFrame(target, progress, Math.random);
    resolved.textContent = frame.resolved;
    pending.textContent = frame.pending;
  };
  const timer = setInterval(tick, DECODE_FRAME_MS);
  tick();
}
