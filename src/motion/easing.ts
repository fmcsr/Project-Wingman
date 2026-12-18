/** A `cubic-bezier(x1, y1, x2, y2)` easing as a function from time to progress, both 0–1, for script-driven motion. */
export function cubicBezier(css: string) {
  const [x1, y1, x2, y2] = (css.match(/-?[\d.]+/g) ?? []).map(Number);
  const along = (t: number, a: number, b: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  return (time: number) => {
    // The curve's x grows with t, so halving the interval finds the t whose x is this time
    let low = 0;
    let high = 1;
    for (let step = 0; step < 32; step++) {
      const middle = (low + high) / 2;
      if (along(middle, x1, x2) < time) low = middle;
      else high = middle;
    }
    return along((low + high) / 2, y1, y2);
  };
}

/** A function of time (0–1) as a CSS `linear()` easing, sampled 60 times. */
export function linearEasing(at: (time: number) => number) {
  return `linear(${Array.from({ length: 61 }, (_, step) => Number(at(step / 60).toFixed(4))).join(', ')})`;
}
