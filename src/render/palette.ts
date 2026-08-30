import { PARTY_CLASSES, type PartyClassId } from '../data/partyClasses';

export const PALETTE = {
  background: '#0e0e12',
  floor: '#15151c',
  gridLine: '#20202a',
  wall: '#3a3a44',
  headOutline: '#ffffff',
  grub: '#57b04a',
  charger: '#e04138',
  chargerStroke: '#7a1712',
  pickup: '#ffd54f',
  pickupRing: '#b78f1f',
} as const;

export const CLASS_COLORS: Record<PartyClassId, string> = {
  ember: PARTY_CLASSES.ember.color,
  frost: PARTY_CLASSES.frost.color,
};
