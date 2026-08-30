import type { Cell, Dir } from './types';

export const GRID_W = 15;
export const GRID_H = 21;

export const MAX_PARTY = 12;

export const MAX_SIM_STEPS_PER_FRAME = 4;

// Pickups (eggs)
export const PICKUP_TTL_TICKS = 120;
export const PICKUP_GAP_DELAY_TICKS = 10; // spawns this many ticks into an inter-wave gap
export const PICKUP_MIN_DIST_FROM_HEAD = 3;

// Starting party: three ember units, head first, all facing up.
export const START_PARTY_CELLS: Cell[] = [
  { x: 7, y: 15 },
  { x: 7, y: 16 },
  { x: 7, y: 17 },
];
export const START_PARTY_FACING: Dir = 'up';
