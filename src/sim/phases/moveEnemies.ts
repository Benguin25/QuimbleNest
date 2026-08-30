import { ENEMY_TYPES } from '../../data/enemyTypes';
import { addDir, isWall } from '../grid';
import type { Cell, Dir, Enemy, GameState } from '../types';

/**
 * Greedy direction toward a target: prefer the axis with the larger
 * absolute distance, tie-break to horizontal. Null when already there.
 */
export function dirTowardCell(from: Cell, to: Cell): Dir | null {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (dx === 0 && dy === 0) return null;
  if (Math.abs(dx) >= Math.abs(dy) && dx !== 0) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

/**
 * Phase 5 — move enemies. Cooldowns tick down; at 0 the enemy takes one
 * step by its movement kind and the cooldown resets whether or not the
 * step was blocked by a wall. Enemies pass through each other freely.
 */
export function moveEnemies(state: GameState): GameState {
  if (state.enemies.length === 0) return state;

  const head = state.party[0];

  const enemies: Enemy[] = state.enemies.map((enemy) => {
    const cooldown = enemy.moveCooldown - 1;
    if (cooldown > 0) return { ...enemy, moveCooldown: cooldown };

    const def = ENEMY_TYPES[enemy.typeId];
    const reset = def.moveCooldown;

    if (!head) return { ...enemy, moveCooldown: reset };

    if (def.movement === 'greedy') {
      const dir = dirTowardCell(enemy.cell, head.cell);
      if (dir === null) return { ...enemy, moveCooldown: reset };
      const target = addDir(enemy.cell, dir);
      if (isWall(target)) return { ...enemy, moveCooldown: reset };
      return { ...enemy, moveCooldown: reset, prevCell: enemy.cell, cell: target };
    }

    // 'charge': hold the spawn-picked direction until a wall blocks it,
    // then re-pick toward the head (moving immediately if now clear).
    let dir = enemy.dir ?? dirTowardCell(enemy.cell, head.cell);
    if (dir === null) return { ...enemy, moveCooldown: reset };
    let target = addDir(enemy.cell, dir);
    if (isWall(target)) {
      const repick = dirTowardCell(enemy.cell, head.cell);
      if (repick === null) return { ...enemy, moveCooldown: reset, dir };
      dir = repick;
      target = addDir(enemy.cell, dir);
      if (isWall(target)) return { ...enemy, moveCooldown: reset, dir };
    }
    return { ...enemy, moveCooldown: reset, dir, prevCell: enemy.cell, cell: target };
  });

  return { ...state, enemies };
}
