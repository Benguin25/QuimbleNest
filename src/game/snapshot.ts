import type { Dir, GameState } from '../sim/types';
import type { PartyClassId } from '../data/partyClasses';
import type { EnemyTypeId } from '../data/enemyTypes';

/**
 * Plain-data view of one sim tick, written into a SharedValue and read by
 * the draw worklet. Every entity carries its stable id and both cells so
 * rendering never depends on array positions.
 */
export type SnapParty = {
  id: string;
  x: number;
  y: number;
  px: number;
  py: number;
  classId: PartyClassId;
  facing: Dir;
};

export type SnapEnemy = {
  id: string;
  x: number;
  y: number;
  px: number;
  py: number;
  typeId: EnemyTypeId;
};

export type SnapProjectile = {
  id: string;
  x: number;
  y: number;
  px: number;
  py: number;
  classId: PartyClassId;
};

export type SnapPickup = { id: string; x: number; y: number; classId: PartyClassId };

export type RenderSnapshot = {
  tick: number;
  party: SnapParty[];
  enemies: SnapEnemy[];
  projectiles: SnapProjectile[];
  pickups: SnapPickup[];
};

export function buildSnapshot(s: GameState): RenderSnapshot {
  return {
    tick: s.tick,
    party: s.party.map((u) => ({
      id: u.id,
      x: u.cell.x,
      y: u.cell.y,
      px: u.prevCell.x,
      py: u.prevCell.y,
      classId: u.classId,
      facing: u.facing,
    })),
    enemies: s.enemies.map((e) => ({
      id: e.id,
      x: e.cell.x,
      y: e.cell.y,
      px: e.prevCell.x,
      py: e.prevCell.y,
      typeId: e.typeId,
    })),
    projectiles: s.projectiles.map((p) => {
      const owner = s.party.find((u) => u.id === p.ownerId);
      // Owner may have died while the shot is in flight; fall back on stats.
      const classId: PartyClassId = owner ? owner.classId : p.damage >= 2 ? 'frost' : 'ember';
      return {
        id: p.id,
        x: p.cell.x,
        y: p.cell.y,
        px: p.prevCell.x,
        py: p.prevCell.y,
        classId,
      };
    }),
    pickups: s.pickups.map((p) => ({ id: p.id, x: p.cell.x, y: p.cell.y, classId: p.classId })),
  };
}
