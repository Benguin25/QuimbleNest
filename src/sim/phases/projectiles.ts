import { ENEMY_TYPES } from '../../data/enemyTypes';
import { addDir, isWall } from '../grid';
import type { Enemy, GameState, Projectile } from '../types';

/**
 * Phase 3 — advance projectiles. Each projectile steps `speed` cells one
 * cell at a time; after each single-cell step the first enemy found in
 * that cell takes the hit and the projectile is gone. Walls and exhausted
 * range also remove it. Runs BEFORE enemies move (phase 5) by design.
 */
export function advanceProjectiles(state: GameState): GameState {
  if (state.projectiles.length === 0) return state;

  let enemies: Enemy[] = state.enemies;
  let score = state.score;
  const kept: Projectile[] = [];

  for (const p of state.projectiles) {
    let cell = p.cell;
    let range = p.rangeRemaining;
    let alive = true;

    for (let step = 0; step < p.speed && alive; step++) {
      cell = addDir(cell, p.dir);
      range -= 1;

      if (isWall(cell)) {
        alive = false;
        break;
      }

      const hitIdx = enemies.findIndex((e) => e.cell.x === cell.x && e.cell.y === cell.y);
      if (hitIdx >= 0) {
        const hit = enemies[hitIdx];
        const hp = hit.hp - p.damage;
        if (hp <= 0) {
          enemies = [...enemies.slice(0, hitIdx), ...enemies.slice(hitIdx + 1)];
          score += ENEMY_TYPES[hit.typeId].score;
        } else {
          enemies = [
            ...enemies.slice(0, hitIdx),
            { ...hit, hp },
            ...enemies.slice(hitIdx + 1),
          ];
        }
        alive = false;
        break;
      }

      if (range <= 0) {
        alive = false;
        break;
      }
    }

    if (alive) {
      kept.push({ ...p, prevCell: p.cell, cell, rangeRemaining: range });
    }
  }

  return { ...state, projectiles: kept, enemies, score };
}
