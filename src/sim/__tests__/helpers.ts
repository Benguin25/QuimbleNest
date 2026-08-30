import { initialState } from '../step';
import type { Cell, Dir, Enemy, GameState, PartyUnit, Pickup } from '../types';
import type { EnemyTypeId } from '../../data/enemyTypes';
import { ENEMY_TYPES } from '../../data/enemyTypes';
import { PARTY_CLASSES } from '../../data/partyClasses';

export const SEED = 'test-seed';

export function freshState(seed: string = SEED): GameState {
  return initialState('level1', seed);
}

/** A stationary-for-a-long-time enemy parked on a cell. */
export function makeEnemy(
  id: string,
  typeId: EnemyTypeId,
  cell: Cell,
  overrides: Partial<Enemy> = {},
): Enemy {
  return {
    id,
    typeId,
    cell,
    prevCell: cell,
    hp: ENEMY_TYPES[typeId].hp,
    moveCooldown: 1000,
    spawnTick: 0,
    ...overrides,
  };
}

export function makePickup(id: string, cell: Cell, overrides: Partial<Pickup> = {}): Pickup {
  return { id, cell, classId: 'ember', ttlTicks: 1000, ...overrides };
}

/** A vertical ember party: head at `headCell`, followers below, facing up. */
export function makeParty(headCell: Cell, length: number): PartyUnit[] {
  const units: PartyUnit[] = [];
  for (let i = 0; i < length; i++) {
    const cell = { x: headCell.x, y: headCell.y + i };
    units.push({
      id: String(i + 1),
      classId: 'ember',
      cell,
      prevCell: cell,
      facing: 'up',
      attackCooldown: PARTY_CLASSES.ember.attackCooldown,
      spawnTick: 0,
    });
  }
  return units;
}

export function deepFreeze<T>(obj: T): T {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const value of Object.values(obj as object)) deepFreeze(value);
  }
  return obj;
}

export type InputScript = Record<number, Dir>;
