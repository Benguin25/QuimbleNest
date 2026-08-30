import { PaintStyle, Skia, type SkCanvas } from '@shopify/react-native-skia';

import type { SnapEnemy } from '../../game/snapshot';
import { PALETTE } from '../palette';
import { lerpPx } from './common';

/** grub: green circle. charger: red circle with a thicker stroke. */
export function drawEnemies(
  canvas: SkCanvas,
  enemies: SnapEnemy[],
  alpha: number,
  cellSize: number,
): void {
  'worklet';
  const grub = Skia.Paint();
  grub.setColor(Skia.Color(PALETTE.grub));

  const charger = Skia.Paint();
  charger.setColor(Skia.Color(PALETTE.charger));

  const chargerStroke = Skia.Paint();
  chargerStroke.setColor(Skia.Color(PALETTE.chargerStroke));
  chargerStroke.setStyle(PaintStyle.Stroke);
  chargerStroke.setStrokeWidth(Math.max(2, cellSize * 0.12));

  for (const e of enemies) {
    const cx = lerpPx(e.px, e.x, alpha, cellSize) + cellSize / 2;
    const cy = lerpPx(e.py, e.y, alpha, cellSize) + cellSize / 2;
    if (e.typeId === 'grub') {
      canvas.drawCircle(cx, cy, cellSize * 0.34, grub);
    } else {
      canvas.drawCircle(cx, cy, cellSize * 0.36, charger);
      canvas.drawCircle(cx, cy, cellSize * 0.36, chargerStroke);
    }
  }
}
