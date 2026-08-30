import { ENEMY_TYPES } from '../../data/enemyTypes';
import { cellEq } from '../grid';
import type { Enemy, GameState, PartyUnit } from '../types';

/**
 * Phase 6 — enemy/party contact. An enemy sharing a cell with a party
 * unit removes itself and that one unit (the unit closest to the head if
 * several share the cell). Head removal promotes the next unit, which
 * keeps its own facing — that falls out of the array shifting.
 */
export function resolveCollisions(state: GameState): GameState {
  if (state.enemies.length === 0 || state.party.length === 0) return state;

  let party: PartyUnit[] = state.party;
  let score = state.score;
  const enemies: Enemy[] = [];

  for (const enemy of state.enemies) {
    const idx = party.findIndex((u) => cellEq(u.cell, enemy.cell));
    if (idx >= 0) {
      party = [...party.slice(0, idx), ...party.slice(idx + 1)];
      score += ENEMY_TYPES[enemy.typeId].score;
    } else {
      enemies.push(enemy);
    }
  }

  if (party === state.party) return state;
  return { ...state, party, enemies, score };
}
