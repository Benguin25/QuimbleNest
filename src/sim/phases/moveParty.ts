import { addDir, cellEq, isWall } from '../grid';
import type { Cell, Dir, GameState, PartyUnit } from '../types';

function dirFromTo(from: Cell, to: Cell, fallback: Dir): Dir {
  if (to.x > from.x) return 'right';
  if (to.x < from.x) return 'left';
  if (to.y > from.y) return 'down';
  if (to.y < from.y) return 'up';
  return fallback;
}

/**
 * Phase 2 — move the party. The head advances into its facing unless that
 * cell is a wall (then nobody moves). Followers move into the cell their
 * predecessor occupied at the start of this tick — captured for all units
 * before anyone moves, so the line never collapses into itself.
 */
export function moveParty(state: GameState): GameState {
  const head = state.party[0];
  if (!head) return state;

  const target = addDir(head.cell, head.facing);
  if (isWall(target)) return state;

  // Snapshot every unit's start-of-tick cell before moving anyone.
  const startCells = state.party.map((u) => u.cell);

  const party: PartyUnit[] = state.party.map((unit, i) => {
    const dest = i === 0 ? target : startCells[i - 1];
    if (cellEq(dest, unit.cell)) {
      // Degenerate overlap (fresh tail unit): stay put, keep facing.
      return { ...unit, prevCell: unit.cell };
    }
    return {
      ...unit,
      prevCell: unit.cell,
      cell: dest,
      facing: i === 0 ? unit.facing : dirFromTo(unit.cell, dest, unit.facing),
    };
  });

  return { ...state, party };
}
