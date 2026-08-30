import { Skia, type SkCanvas } from '@shopify/react-native-skia';

import { GRID_H, GRID_W } from '../../sim/constants';
import { PALETTE } from '../palette';

/** Floor fill, subtle grid lines, then the border wall cells. */
export function drawBoard(canvas: SkCanvas, cellSize: number): void {
  'worklet';
  const w = GRID_W * cellSize;
  const h = GRID_H * cellSize;

  const floor = Skia.Paint();
  floor.setColor(Skia.Color(PALETTE.floor));
  canvas.drawRect(Skia.XYWHRect(0, 0, w, h), floor);

  const line = Skia.Paint();
  line.setColor(Skia.Color(PALETTE.gridLine));
  line.setStrokeWidth(1);
  for (let x = 1; x < GRID_W; x++) {
    canvas.drawLine(x * cellSize, 0, x * cellSize, h, line);
  }
  for (let y = 1; y < GRID_H; y++) {
    canvas.drawLine(0, y * cellSize, w, y * cellSize, line);
  }

  const wall = Skia.Paint();
  wall.setColor(Skia.Color(PALETTE.wall));
  const inset = cellSize * 0.04;
  for (let x = 0; x < GRID_W; x++) {
    for (let y = 0; y < GRID_H; y++) {
      if (x === 0 || x === GRID_W - 1 || y === 0 || y === GRID_H - 1) {
        canvas.drawRect(
          Skia.XYWHRect(x * cellSize + inset, y * cellSize + inset, cellSize - 2 * inset, cellSize - 2 * inset),
          wall,
        );
      }
    }
  }
}
