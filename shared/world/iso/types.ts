import type { CharacterLook, RoomKind, Story } from '../types';

/** Room-local coordinates are "steps": a room is ROOM x ROOM steps, a floor tile is 8 x 8 steps. */
export type WallKind = 'wall' | 'door' | 'low' | 'none';
export interface WallSpec {
  kind: WallKind;
  door: number; // start of the door gap along the wall (steps)
}

export type IsoFloorKind = 'wood' | 'carpet' | 'tile' | 'checker' | 'concrete' | 'grass' | 'metal' | 'water' | 'space';

export interface IsoItem {
  kind: string; // prop id in the client prop library
  i: number;
  j: number;
  a: number; // footprint along X
  b: number; // footprint along Y
  p: Record<string, string | number | boolean>;
}

export type IsoPose =
  | 'stand' | 'chat' | 'walk' | 'typeBack' | 'standType' | 'call' | 'sit' | 'coffee' | 'phone' | 'play'
  | 'cut' | 'fix' | 'carry' | 'spray' | 'dance' | 'swim' | 'guitar' | 'fish' | 'climb'
  | 'sitChat' | 'sitPhone' | 'sitCoffee';

/** 0 = faces +X (down-right), 1 = +Y (down-left), 2 = -X (up-left), 3 = -Y (up-right). */
export type Facing = 0 | 1 | 2 | 3;

export interface IsoPerson {
  name: string;
  i: number;
  j: number;
  pose: IsoPose;
  facing: Facing;
  look: CharacterLook;
  phase: number;
  /** Standing on something (a stage): px above the floor. */
  z?: number;
  walk?: { axis: 'i' | 'j'; from: number; to: number; speed: number };
}

export interface WallArt {
  wall: 'ne' | 'nw';
  at: number; // steps along the wall
  z: number; // px above the floor, top edge
  asset: string; // flat wall asset id (posters, windows, boards...)
  p: Record<string, string | number | boolean>;
}

/** A room without daylight: how black it is (0..1) and the lamps in it, each lighting a round patch of radius `r` px. */
export interface Gloom {
  level: number;
  lights: { i: number; j: number; z: number; r: number }[];
}

export interface IsoCell {
  x: number;
  y: number;
  seed: number;
  conceptId: number;
  templateId: string;
  room: RoomKind;
  outdoor: boolean;
  ne: WallSpec;
  nw: WallSpec;
  wall: { base: string; trim: string };
  floor: { kind: IsoFloorKind; base: string; alt: string; seam: string };
  items: IsoItem[];
  people: IsoPerson[];
  art: WallArt[];
  story: Story;
  /** Real-world landmark key (see landmarks.ts) when this cell is one. */
  landmark?: string;
  gloom?: Gloom;
}
