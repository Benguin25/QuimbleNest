import { GRID_H, GRID_W } from './constants';
import type { Cell, Dir } from './types';

export const DELTA: Record<Dir, Cell> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export const OPPOSITE: Record<Dir, Dir> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export function addDir(cell: Cell, dir: Dir): Cell {
  const d = DELTA[dir];
  return { x: cell.x + d.x, y: cell.y + d.y };
}

export function cellEq(a: Cell, b: Cell): boolean {
  return a.x === b.x && a.y === b.y;
}

export function isWall(cell: Cell): boolean {
  return cell.x === 0 || cell.x === GRID_W - 1 || cell.y === 0 || cell.y === GRID_H - 1;
}

export function inBounds(cell: Cell): boolean {
  return cell.x >= 0 && cell.x < GRID_W && cell.y >= 0 && cell.y < GRID_H;
}

/** Chebyshev distance — "cells away" on both axes. */
export function chebyshev(a: Cell, b: Cell): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}
