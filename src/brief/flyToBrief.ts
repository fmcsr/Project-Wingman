import styles from './AddToBrief.module.css';

/** When the check flying to the brief lands, on the `performance.now()` clock. */
let landing = 0;

/** Milliseconds until the check flying to the brief lands: the brief's count changes then. */
export function untilLanding() {
  return Math.max(0, landing - performance.now());
}

/** One of Wingman's motion tokens from tokens.css, such as `--duration-slow`. */
function token(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/**
 * Sends a small check from an Add to brief button to the Brief link in the header (`data-brief-target`), so people
 * see where the element went. It rises fast and eases across, the curve of something tossed, and merges into the
 * count, which changes as it lands (`untilLanding`). Nothing flies with reduced motion, or where there's no Brief link.
 */
export function flyToBrief(button: Element) {
  const target = document.querySelector('[data-brief-target]');
  if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const from = (button.querySelector('svg') ?? button).getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const x = from.left + from.width / 2;
  const y = from.top + from.height / 2;
  // The count sits at the link's right end: 6px of padding, then a badge 20px across
  const dx = to.right - 16 - x;
  const dy = to.top + to.height / 2 - y;
  const duration = parseFloat(token('--duration-slow')) || 400;

  const flyer = document.createElement('div');
  flyer.className = styles.flyer;
  flyer.style.left = `${x}px`;
  flyer.style.top = `${y}px`;
  const check = document.createElement('span');
  check.innerHTML = '<svg viewBox="0 0 16 16" width="12" height="12"><path d="m3.5 8.5 3 3 6-7" /></svg>';
  flyer.append(check);
  document.body.append(flyer);

  // Two easings on two axes draw the curve: across slowly at first, up quickly at first
  flyer.animate({ transform: ['translateX(0)', `translateX(${dx}px)`] }, { duration, easing: token('--ease-in') || 'ease-in' });
  const flight = check.animate(
    { transform: ['translateY(0) scale(1)', `translateY(${dy}px) scale(0.75)`] },
    { duration, easing: token('--ease-out') || 'ease-out' },
  );
  // It melts into the count at the end
  check.animate({ opacity: [1, 1, 0], offset: [0, 0.8, 1] }, { duration, fill: 'forwards' });
  landing = performance.now() + duration;
  const remove = () => flyer.remove();
  flight.finished.then(remove, remove);
}
