
export type RoomKind =
  | 'dev' | 'meeting' | 'lounge' | 'server' | 'corridor'
  | 'retro' | 'gamedev' | 'hacker' | 'startup' | 'ceo' | 'callcenter'
  | 'bazaar' | 'greengrocer' | 'supermarket' | 'pharmacy' | 'butcher' | 'florist' | 'cosmetics' | 'barber'
  | 'waterseller' | 'street' | 'firestation' | 'mechanic' | 'carwash' | 'school' | 'gallery' | 'home'
  | 'ship' | 'plane' | 'yacht' | 'balloon' | 'metro' | 'airport' | 'harbor' | 'space'
  | 'carfactory' | 'planefactory' | 'textile' | 'carpentry' | 'garden' | 'robotfactory' | 'ailab'
  | 'cafe' | 'restaurant' | 'cinema' | 'club' | 'pool' | 'billiards' | 'lunapark' | 'concert'
  | 'zoo' | 'lake' | 'mountain' | 'football' | 'basketball' | 'volleyball' | 'nursery'
  | 'hospital' | 'beauty' | 'photo' | 'music' | 'library' | 'aquarium' | 'orbit'
  | 'prison' | 'prisonYard' | 'field' | 'farmyard' | 'clinic'
  | 'traffic' | 'landmark';

export interface Palette {
  base: string;
  dark: string;
  trim: string;
}
export interface FloorStyle {
  kind: 'wood' | 'tile' | 'carpet' | 'checker' | 'concrete' | 'grass' | 'metal' | 'space';
  base: string;
  dark: string;
  light: string;
}


export interface Section {
  room: RoomKind;
  x0: number;
  x1: number;
  wall: Palette;
  wallPattern: 'plain' | 'stripes' | 'panels' | 'bricks' | 'sky' | 'sea' | 'tiles' | 'rivets' | 'stars';
  floor: FloorStyle;
}

export type CharacterType = 'woman' | 'man' | 'robot' | 'dino';
export interface CharacterLook {
  type: CharacterType;
  skin: string;
  hair: string;
  hairStyle: 'short' | 'long' | 'bun' | 'bald' | 'cap' | 'ponytail' | 'afro' | 'mohawk' | 'hood' | 'helmet' | 'chef';
  shirt: string;
  pants: string;
  shoes: string;
  glasses: boolean;
  headphones: boolean;
  skirt: boolean;
  /** Children are drawn shorter. */
  kid?: boolean;
  /** Outfit, dressed on the client for the weather of the visit (see src/iso/outfit.ts). */
  top?: 'tee' | 'shirt' | 'sweater' | 'coat' | 'raincoat' | 'puffer';
  coat?: string;
  lower?: 'pants' | 'shorts' | 'skirt';
  shoe?: 'sneaker' | 'heel' | 'dress' | 'boot' | 'tallBoot' | 'sandal';
  umbrella?: string;
  sunglasses?: boolean;
  beanie?: string;
  scarf?: string;
}

export interface Story {
  id: string;
  a: string;
  b?: string;
}

