import { PARTY_CLASSES } from '../../data/partyClasses';
import { cellEq } from '../grid';
import type { GameState, PartyUnit, Pickup } from '../types';

/**
 * Phase 7 — pickups. The head collecting an egg appends a new unit at the
 * tail, spawned in the tail's start-of-tick cell so it slots into the line
 * without displacing anyone. Then all remaining eggs age; expired ones go.
 */
export function resolvePickups(state: GameState): GameState {
  if (state.pickups.length === 0) return state;

  const head = state.party[0];
  let party = state.party;
  let nextEntityId = state.nextEntityId;
  let remaining = state.pickups;

  if (head) {
    const idx = remaining.findIndex((p) => cellEq(p.cell, head.cell));
    if (idx >= 0) {
      const egg = remaining[idx];
      remaining = [...remaining.slice(0, idx), ...remaining.slice(idx + 1)];
      const tail = party[party.length - 1];
      const unit: PartyUnit = {
        id: String(nextEntityId++),
        classId: egg.classId,
        cell: tail.prevCell,
        prevCell: tail.prevCell,
        facing: tail.facing,
        attackCooldown: PARTY_CLASSES[egg.classId].attackCooldown,
        spawnTick: state.tick,
      };
      party = [...party, unit];
    }
  }

  const pickups: Pickup[] = [];
  for (const p of remaining) {
    const ttl = p.ttlTicks - 1;
    if (ttl > 0) pickups.push({ ...p, ttlTicks: ttl });
  }

  return { ...state, party, pickups, nextEntityId };
}
