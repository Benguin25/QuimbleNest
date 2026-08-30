import { PARTY_CLASSES } from '../data/partyClasses';
import { LEVELS } from '../data/levels/level1';
import { START_PARTY_CELLS, START_PARTY_FACING, GRID_W, GRID_H } from './constants';
import { seedFromString } from './rng';
import { consumeInput } from './phases/input';
import { moveParty } from './phases/moveParty';
import { advanceProjectiles } from './phases/projectiles';
import { partyAttacks } from './phases/attacks';
import { moveEnemies } from './phases/moveEnemies';
import { resolveCollisions } from './phases/collisions';
import { resolvePickups } from './phases/pickups';
import { waveSpawner } from './phases/spawner';
import { resolveStatus } from './phases/status';
import type { Dir, GameState, PartyUnit } from './types';

/**
 * Advance the sim by exactly one tick. Pure: never mutates `state`.
 * `input`, when non-null, overwrites the buffered direction before the
 * tick runs (it is the swipe collected since the previous tick).
 */
export function step(state: GameState, input: Dir | null = null): GameState {
  if (state.status !== 'playing') return state;

  let s = input !== null ? { ...state, bufferedDir: input } : state;

  s = consumeInput(s); // 1
  s = moveParty(s); // 2
  s = advanceProjectiles(s); // 3
  s = partyAttacks(s); // 4
  s = moveEnemies(s); // 5
  s = resolveCollisions(s); // 6
  s = resolvePickups(s); // 7
  s = waveSpawner(s); // 8
  s = resolveStatus(s); // 9

  return { ...s, tick: s.tick + 1 }; // 10
}

/** Fresh run for a level. Same (levelId, runSeed) is always the same run. */
export function initialState(levelId: string, runSeed: string | number): GameState {
  const level = LEVELS[levelId];
  if (!level) throw new Error(`Unknown level: ${levelId}`);

  const startClass = 'ember' as const;
  const party: PartyUnit[] = START_PARTY_CELLS.map((cell, i) => ({
    id: String(i + 1),
    classId: startClass,
    cell,
    prevCell: cell,
    facing: START_PARTY_FACING,
    attackCooldown: PARTY_CLASSES[startClass].attackCooldown,
    spawnTick: 0,
  }));

  const firstWave = level.waves[0];

  return {
    tick: 0,
    status: 'playing',
    grid: { w: GRID_W, h: GRID_H },
    party,
    enemies: [],
    projectiles: [],
    pickups: [],
    bufferedDir: null,
    wave: {
      index: 0,
      spawnsRemaining: firstWave.spawns,
      ticksUntilNextSpawn: firstWave.ticksBetweenSpawns,
      ticksUntilNextWave: null,
    },
    rngState: seedFromString(`${levelId}:${runSeed}`),
    nextEntityId: party.length + 1,
    score: 0,
    levelId,
  };
}
