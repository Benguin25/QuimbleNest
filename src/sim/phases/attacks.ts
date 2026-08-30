import { PARTY_CLASSES } from '../../data/partyClasses';
import type { GameState, PartyUnit, Projectile } from '../types';

/**
 * Phase 4 — party attacks. Cooldowns tick down; at 0 the unit fires a
 * projectile from its own cell along its facing and the cooldown resets
 * to the class value. Units fire whether or not anything is in range.
 */
export function partyAttacks(state: GameState): GameState {
  if (state.party.length === 0) return state;

  let nextEntityId = state.nextEntityId;
  const spawned: Projectile[] = [];

  const party: PartyUnit[] = state.party.map((unit) => {
    const cooldown = unit.attackCooldown - 1;
    if (cooldown > 0) return { ...unit, attackCooldown: cooldown };

    const cls = PARTY_CLASSES[unit.classId];
    spawned.push({
      id: String(nextEntityId++),
      ownerId: unit.id,
      cell: unit.cell,
      prevCell: unit.cell,
      dir: unit.facing,
      speed: cls.projectileSpeed,
      damage: cls.damage,
      rangeRemaining: cls.range,
    });
    return { ...unit, attackCooldown: cls.attackCooldown };
  });

  return {
    ...state,
    party,
    projectiles: [...state.projectiles, ...spawned],
    nextEntityId,
  };
}
