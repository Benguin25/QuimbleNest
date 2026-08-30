export function lerp(a: number, b: number, t: number): number {
  'worklet';
  return a + (b - a) * t;
}

/** Interpolated top-left pixel corner of an entity's cell. */
export function lerpPx(px: number, x: number, alpha: number, cellSize: number): number {
  'worklet';
  return lerp(px, x, alpha) * cellSize;
}
