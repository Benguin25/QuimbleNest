import { PaintStyle, Skia, type SkCanvas } from '@shopify/react-native-skia';

import type { SnapPickup } from '../../game/snapshot';
import { PALETTE } from '../palette';

/** Yellow circle with a ring. Pickups do not move, so no interpolation. */
export function drawPickups(canvas: SkCanvas, pickups: SnapPickup[], cellSize: number): void {
  'worklet';
  const fill = Skia.Paint();
  fill.setColor(Skia.Color(PALETTE.pickup));

  const ring = Skia.Paint();
  ring.setColor(Skia.Color(PALETTE.pickupRing));
  ring.setStyle(PaintStyle.Stroke);
  ring.setStrokeWidth(Math.max(1.5, cellSize * 0.08));

  for (const p of pickups) {
    const cx = (p.x + 0.5) * cellSize;
    const cy = (p.y + 0.5) * cellSize;
    canvas.drawCircle(cx, cy, cellSize * 0.28, fill);
    canvas.drawCircle(cx, cy, cellSize * 0.4, ring);
  }
}
