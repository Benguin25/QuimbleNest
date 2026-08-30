import { LEVELS } from '../../data/levels/level1';
import type { GameState } from '../types';

/**
 * Phase 9 — resolve status. An empty party loses; the last wave fully
 * spawned with an empty board wins.
 */
export function resolveStatus(state: GameState): GameState {
  if (state.party.length === 0) {
    return { ...state, status: 'lost' };
  }

  const level = LEVELS[state.levelId];
  if (
    level &&
    state.wave.index === level.waves.length - 1 &&
    state.wave.spawnsRemaining.length === 0 &&
    state.enemies.length === 0
  ) {
    return { ...state, status: 'won' };
  }

  return state;
}
