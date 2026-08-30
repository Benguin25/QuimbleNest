import { ENEMY_TYPES } from '../../data/enemyTypes';
import { PICKUP_CLASS_CYCLE } from '../../data/partyClasses';
import { LEVELS } from '../../data/levels/level1';
import {
  GRID_H,
  GRID_W,
  MAX_PARTY,
  PICKUP_GAP_DELAY_TICKS,
  PICKUP_MIN_DIST_FROM_HEAD,
  PICKUP_TTL_TICKS,
} from '../constants';
import { chebyshev, isWall } from '../grid';
import { nextInt } from '../rng';
import { dirTowardCell } from './moveEnemies';
import type { Cell, Edge, Enemy, GameState, SpawnEntry } from '../types';

/** Non-corner cells along an edge's inner row/column, in scan order. */
function edgeCells(edge: Edge): Cell[] {
  const cells: Cell[] = [];
  if (edge === 'top' || edge === 'bottom') {
    const y = edge === 'top' ? 1 : GRID_H - 2;
    for (let x = 2; x <= GRID_W - 3; x++) cells.push({ x, y });
  } else {
    const x = edge === 'left' ? 1 : GRID_W - 2;
    for (let y = 2; y <= GRID_H - 3; y++) cells.push({ x, y });
  }
  return cells;
}

function spawnEnemy(state: GameState, entry: SpawnEntry): GameState {
  const candidates = edgeCells(entry.edge);
  const [i, rngState] = nextInt(state.rngState, candidates.length);
  const cell = candidates[i];
  const def = ENEMY_TYPES[entry.typeId];
  const head = state.party[0];

  const enemy: Enemy = {
    id: String(state.nextEntityId),
    typeId: entry.typeId,
    cell,
    prevCell: cell,
    hp: def.hp,
    moveCooldown: def.moveCooldown,
    spawnTick: state.tick,
    ...(def.movement === 'charge' && head
      ? { dir: dirTowardCell(cell, head.cell) ?? 'up' }
      : {}),
  };

  return {
    ...state,
    rngState,
    nextEntityId: state.nextEntityId + 1,
    enemies: [...state.enemies, enemy],
  };
}

function spawnEgg(state: GameState): GameState {
  if (state.party.length >= MAX_PARTY) return state;
  const head = state.party[0];
  if (!head) return state;

  const occupied = new Set<string>();
  for (const u of state.party) occupied.add(`${u.cell.x},${u.cell.y}`);
  for (const e of state.enemies) occupied.add(`${e.cell.x},${e.cell.y}`);
  for (const p of state.pickups) occupied.add(`${p.cell.x},${p.cell.y}`);

  const candidates: Cell[] = [];
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      const cell = { x, y };
      if (isWall(cell)) continue;
      if (occupied.has(`${x},${y}`)) continue;
      if (chebyshev(cell, head.cell) < PICKUP_MIN_DIST_FROM_HEAD) continue;
      candidates.push(cell);
    }
  }
  if (candidates.length === 0) return state;

  const [i, rngState] = nextInt(state.rngState, candidates.length);
  const classId = PICKUP_CLASS_CYCLE[state.wave.index % PICKUP_CLASS_CYCLE.length];

  return {
    ...state,
    rngState,
    nextEntityId: state.nextEntityId + 1,
    pickups: [
      ...state.pickups,
      { id: String(state.nextEntityId), cell: candidates[i], classId, ttlTicks: PICKUP_TTL_TICKS },
    ],
  };
}

/**
 * Phase 8 — wave spawner. Drains the current wave's spawn list on its
 * cadence; once the wave's spawns are out AND the board is clear, runs the
 * inter-wave gap (with one egg 10 ticks in) and then starts the next wave.
 */
export function waveSpawner(state: GameState): GameState {
  const level = LEVELS[state.levelId];
  if (!level) return state;
  const waves = level.waves;
  const wave = state.wave;

  // Inter-wave gap.
  if (wave.ticksUntilNextWave !== null) {
    const def = waves[wave.index];
    const remaining = wave.ticksUntilNextWave - 1;
    let s = state;
    if (def.ticksAfterClear - remaining === PICKUP_GAP_DELAY_TICKS) {
      s = spawnEgg(s);
    }
    if (remaining <= 0) {
      const next = waves[wave.index + 1];
      return {
        ...s,
        wave: {
          index: wave.index + 1,
          spawnsRemaining: next.spawns,
          ticksUntilNextSpawn: next.ticksBetweenSpawns,
          ticksUntilNextWave: null,
        },
      };
    }
    return { ...s, wave: { ...wave, ticksUntilNextWave: remaining } };
  }

  // Wave still has spawns queued.
  if (wave.spawnsRemaining.length > 0) {
    const ticks = wave.ticksUntilNextSpawn - 1;
    if (ticks > 0) {
      return { ...state, wave: { ...wave, ticksUntilNextSpawn: ticks } };
    }
    const def = waves[wave.index];
    const s = spawnEnemy(state, wave.spawnsRemaining[0]);
    return {
      ...s,
      wave: {
        ...wave,
        spawnsRemaining: wave.spawnsRemaining.slice(1),
        ticksUntilNextSpawn: def.ticksBetweenSpawns,
      },
    };
  }

  // Spawns exhausted: once the board clears, open the gap to the next wave.
  if (state.enemies.length === 0 && wave.index < waves.length - 1) {
    return {
      ...state,
      wave: { ...wave, ticksUntilNextWave: waves[wave.index].ticksAfterClear },
    };
  }

  return state;
}
