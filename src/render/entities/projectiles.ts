import { Skia, type SkCanvas } from '@shopify/react-native-skia';

import type { SnapProjectile } from '../../game/snapshot';
import { CLASS_COLORS } from '../palette';
import { lerpPx } from './common';

/** Small squares tinted to the owner's class. */
export function drawProjectiles(
  canvas: SkCanvas,
  projectiles: SnapProjectile[],
  alpha: number,
  cellSize: number,
): void {
  'worklet';
  const size = cellSize * 0.3;
  const off = (cellSize - size) / 2;

  for (const p of projectiles) {
    const paint = Skia.Paint();
    paint.setColor(Skia.Color(CLASS_COLORS[p.classId]));
    const x = lerpPx(p.px, p.x, alpha, cellSize) + off;
    const y = lerpPx(p.py, p.y, alpha, cellSize) + off;
    canvas.drawRect(Skia.XYWHRect(x, y, size, size), paint);
  }
}
