import { OPPOSITE } from '../grid';
import type { GameState } from '../types';

/**
 * Phase 1 — consume input. A buffered direction that is not the exact
 * reverse of the head's facing becomes the head's new facing. The buffer
 * is always cleared.
 */
export function consumeInput(state: GameState): GameState {
  const dir = state.bufferedDir;
  if (dir === null) return state;

  const head = state.party[0];
  if (!head || dir === OPPOSITE[head.facing]) {
    return { ...state, bufferedDir: null };
  }

  return {
    ...state,
    bufferedDir: null,
    party: [{ ...head, facing: dir }, ...state.party.slice(1)],
  };
}
