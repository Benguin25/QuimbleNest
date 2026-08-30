import { PaintStyle, Skia, type SkCanvas } from '@shopify/react-native-skia';

import type { SnapParty } from '../../game/snapshot';
import type { Dir } from '../../sim/types';
import { CLASS_COLORS, PALETTE } from '../palette';
import { lerpPx } from './common';

function facingTriangle(cx: number, cy: number, facing: Dir, r: number) {
  'worklet';
  const path = Skia.Path.Make();
  if (facing === 'up') {
    path.moveTo(cx, cy - r);
    path.lineTo(cx - r * 0.7, cy + r * 0.5);
    path.lineTo(cx + r * 0.7, cy + r * 0.5);
  } else if (facing === 'down') {
    path.moveTo(cx, cy + r);
    path.lineTo(cx - r * 0.7, cy - r * 0.5);
    path.lineTo(cx + r * 0.7, cy - r * 0.5);
  } else if (facing === 'left') {
    path.moveTo(cx - r, cy);
    path.lineTo(cx + r * 0.5, cy - r * 0.7);
    path.lineTo(cx + r * 0.5, cy + r * 0.7);
  } else {
    path.moveTo(cx + r, cy);
    path.lineTo(cx - r * 0.5, cy - r * 0.7);
    path.lineTo(cx - r * 0.5, cy + r * 0.7);
  }
  path.close();
  return path;
}

/**
 * Rounded squares per class colour, drawn tail-to-head so the head sits on
 * top; the head then gets a white outline and a facing triangle. Each unit
 * is drawn purely from its own snapshot record (stable id, own cells) —
 * nothing here depends on array positions.
 */
export function drawParty(
  canvas: SkCanvas,
  party: SnapParty[],
  alpha: number,
  cellSize: number,
): void {
  'worklet';
  const inset = cellSize * 0.1;
  const size = cellSize - 2 * inset;
  const corner = cellSize * 0.22;

  for (let i = party.length - 1; i >= 0; i--) {
    const u = party[i];
    const x = lerpPx(u.px, u.x, alpha, cellSize) + inset;
    const y = lerpPx(u.py, u.y, alpha, cellSize) + inset;

    const fill = Skia.Paint();
    fill.setColor(Skia.Color(CLASS_COLORS[u.classId]));
    const rrect = Skia.RRectXY(Skia.XYWHRect(x, y, size, size), corner, corner);
    canvas.drawRRect(rrect, fill);

    if (i === 0) {
      const outline = Skia.Paint();
      outline.setColor(Skia.Color(PALETTE.headOutline));
      outline.setStyle(PaintStyle.Stroke);
      outline.setStrokeWidth(Math.max(1.5, cellSize * 0.07));
      canvas.drawRRect(rrect, outline);

      const marker = Skia.Paint();
      marker.setColor(Skia.Color(PALETTE.headOutline));
      const cx = x + size / 2;
      const cy = y + size / 2;
      canvas.drawPath(facingTriangle(cx, cy, u.facing, cellSize * 0.2), marker);
    }
  }
}
