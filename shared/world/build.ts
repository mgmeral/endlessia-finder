/** Shared building blocks for room kits: palettes, packing, people, wall decoration. */
import { Rng } from './rng';
import type { CharacterLook, CharacterType, FloorStyle, Palette, RoomKind, Section } from './types';

// ---------------------------------------------------------------- palettes

const WALLS: Palette[] = [
  { base: '#d9d2c3', dark: '#c6bead', trim: '#8a7864' },
  { base: '#b8ccd6', dark: '#a2b8c4', trim: '#4f6b79' },
  { base: '#d6c0d6', dark: '#c3abc3', trim: '#6f5470' },
  { base: '#c4d4b4', dark: '#afc19d', trim: '#56704a' },
  { base: '#e6d3ab', dark: '#d4bf94', trim: '#8f6c3e' },
  { base: '#a9b1cf', dark: '#959dbd', trim: '#46507a' },
  { base: '#e3b9a6', dark: '#d1a490', trim: '#86503d' },
  { base: '#cfd6dd', dark: '#bcc4cc', trim: '#5c6570' },
];
const DARK_WALLS: Palette[] = [
  { base: '#2e3447', dark: '#272c3d', trim: '#59617d' },
  { base: '#24303a', dark: '#1d2730', trim: '#3f5566' },
  { base: '#33293f', dark: '#2a2134', trim: '#5c4a70' },
];
const FLOORS: FloorStyle[] = [
  { kind: 'wood', base: '#a0704b', dark: '#8a5d3c', light: '#b5835b' },
  { kind: 'wood', base: '#7b553a', dark: '#684631', light: '#8e6446' },
  { kind: 'tile', base: '#c9cdd3', dark: '#aeb3bb', light: '#dde0e4' },
  { kind: 'tile', base: '#d8cfbd', dark: '#c0b6a2', light: '#e8e0d0' },
  { kind: 'carpet', base: '#5d6b8a', dark: '#4f5c78', light: '#6b7a9b' },
  { kind: 'carpet', base: '#7a5a6b', dark: '#694b5b', light: '#8a6a7b' },
  { kind: 'carpet', base: '#5f7a5c', dark: '#50694d', light: '#6f8a6b' },
];
const TECH_FLOOR: FloorStyle = { kind: 'tile', base: '#4a5060', dark: '#3c4150', light: '#5a6173' };

type WallPattern = Section['wallPattern'];
interface RoomStyle {
  walls: Palette[];
  floors: FloorStyle[];
  patterns: WallPattern[];
}

/** Each room kind has its own look, so concepts read differently at a glance. */
export const ROOM_STYLE: Record<RoomKind, RoomStyle> = {
  dev: { walls: WALLS, floors: FLOORS, patterns: ['plain', 'plain', 'stripes', 'panels', 'bricks'] },
  meeting: { walls: WALLS, floors: FLOORS, patterns: ['plain', 'panels'] },
  lounge: { walls: WALLS, floors: FLOORS, patterns: ['plain', 'stripes', 'bricks'] },
  corridor: { walls: WALLS, floors: FLOORS, patterns: ['plain', 'panels'] },
  server: { walls: DARK_WALLS, floors: [TECH_FLOOR], patterns: ['plain', 'panels'] },
  retro: {
    walls: [
      { base: '#d8cfa8', dark: '#c4ba90', trim: '#6b5a3a' },
      { base: '#c9d3b8', dark: '#b4bfa1', trim: '#55603f' },
      { base: '#e0d6c0', dark: '#cbbfa5', trim: '#7a6648' },
    ],
    floors: [
      { kind: 'checker', base: '#cfc6a6', dark: '#8f8467', light: '#e2dbc0' },
      { kind: 'checker', base: '#c8cfc0', dark: '#7d8a78', light: '#dfe5d8' },
    ],
    patterns: ['panels'],
  },
  gamedev: {
    walls: [
      { base: '#8e7cc3', dark: '#7d6bb0', trim: '#3d2f6b' },
      { base: '#5fa8a0', dark: '#4f958d', trim: '#244c47' },
      { base: '#d97b6c', dark: '#c66a5b', trim: '#6b2c22' },
      { base: '#4b4f7a', dark: '#40446a', trim: '#22253f' },
    ],
    floors: [
      { kind: 'carpet', base: '#3a3355', dark: '#2f2946', light: '#4a4268' },
      { kind: 'carpet', base: '#2f4a4f', dark: '#263d41', light: '#3c5c62' },
    ],
    patterns: ['stripes', 'plain'],
  },
  hacker: {
    walls: [
      { base: '#1c2128', dark: '#161a20', trim: '#2f3a46' },
      { base: '#221b2b', dark: '#1b1523', trim: '#3d2f4f' },
    ],
    floors: [{ kind: 'concrete', base: '#2b2f36', dark: '#22252b', light: '#383d45' }],
    patterns: ['bricks', 'plain'],
  },
  startup: {
    walls: [
      { base: '#ecebe6', dark: '#dcdad2', trim: '#9b968a' },
      { base: '#f3e6d8', dark: '#e4d4c2', trim: '#a98e72' },
      { base: '#dfeee8', dark: '#cde0d8', trim: '#7fa497' },
    ],
    floors: [
      { kind: 'wood', base: '#d2a679', dark: '#bb8f63', light: '#e2bb92' },
      { kind: 'concrete', base: '#a7a9ad', dark: '#94969a', light: '#b8babe' },
    ],
    patterns: ['bricks', 'plain'],
  },
  ceo: {
    walls: [
      { base: '#5a3e2b', dark: '#4b3323', trim: '#c9a25b' },
      { base: '#2f3b4a', dark: '#26303d', trim: '#c9a25b' },
      { base: '#3f4a3a', dark: '#343e30', trim: '#c9a25b' },
    ],
    floors: [
      { kind: 'carpet', base: '#6b1f2a', dark: '#5a1923', light: '#7d2a36' },
      { kind: 'wood', base: '#4a2f1f', dark: '#3c2618', light: '#5c3b28' },
    ],
    patterns: ['panels'],
  },
  bazaar: {
    walls: [
      { base: '#e8c99b', dark: '#d8b583', trim: '#8f6c3e' },
      { base: '#d9a07a', dark: '#c78c66', trim: '#7a4a2a' },
    ],
    floors: [{ kind: 'concrete', base: '#b4a48c', dark: '#9c8c74', light: '#c8b9a2' }],
    patterns: ['bricks'],
  },
  greengrocer: {
    walls: [
      { base: '#dff0d8', dark: '#cbe2c2', trim: '#5f8a4e' },
      { base: '#f3ead2', dark: '#e3d7b9', trim: '#8a7044' },
    ],
    floors: [{ kind: 'wood', base: '#a0704b', dark: '#8a5d3c', light: '#b5835b' }],
    patterns: ['plain', 'panels'],
  },
  supermarket: {
    walls: [{ base: '#f2f4f6', dark: '#e1e5e9', trim: '#c0392b' }],
    floors: [{ kind: 'tile', base: '#e8e8e4', dark: '#d2d2cc', light: '#f4f4f0' }],
    patterns: ['plain'],
  },
  pharmacy: {
    walls: [{ base: '#eef6f3', dark: '#dbebe5', trim: '#16a085' }],
    floors: [{ kind: 'tile', base: '#dfe6e9', dark: '#c8d0d4', light: '#eef2f4' }],
    patterns: ['plain', 'stripes'],
  },
  butcher: {
    walls: [{ base: '#f4f1ea', dark: '#e4dfd2', trim: '#8e2d2d' }],
    floors: [{ kind: 'checker', base: '#e9e4da', dark: '#8e2d2d', light: '#f6f2ea' }],
    patterns: ['bricks', 'plain'],
  },
  florist: {
    walls: [
      { base: '#f7e1e8', dark: '#ecccd7', trim: '#8e4a62' },
      { base: '#e6f2df', dark: '#d3e6c9', trim: '#55704a' },
    ],
    floors: [{ kind: 'wood', base: '#c8a27a', dark: '#b08a62', light: '#dab690' }],
    patterns: ['stripes', 'plain'],
  },
  cosmetics: {
    walls: [
      { base: '#f6e6ee', dark: '#ebd2df', trim: '#b05c86' },
      { base: '#ebe6f6', dark: '#dad2ec', trim: '#6c5ca8' },
    ],
    floors: [{ kind: 'tile', base: '#f4efe9', dark: '#e2dbd2', light: '#fbf8f4' }],
    patterns: ['plain', 'panels'],
  },
  barber: {
    walls: [
      { base: '#2f3e46', dark: '#27343a', trim: '#c9a25b' },
      { base: '#e9e2d0', dark: '#d8cfb8', trim: '#6b4f3a' },
    ],
    floors: [{ kind: 'checker', base: '#efefef', dark: '#2d3436', light: '#ffffff' }],
    patterns: ['panels', 'bricks'],
  },
  waterseller: {
    walls: [{ base: '#dff3fb', dark: '#c9e6f2', trim: '#0984e3' }],
    floors: [{ kind: 'tile', base: '#d8e4ea', dark: '#c0d0d8', light: '#e8f0f4' }],
    patterns: ['plain', 'stripes'],
  },
  street: {
    walls: [
      { base: '#c97b5a', dark: '#b36a4b', trim: '#6b4f3a' },
      { base: '#d9b38c', dark: '#c79f77', trim: '#6b4f3a' },
    ],
    floors: [{ kind: 'concrete', base: '#9ea3a8', dark: '#8a8f94', light: '#b3b7bb' }],
    patterns: ['bricks'],
  },
  firestation: {
    walls: [{ base: '#b5483a', dark: '#9e3c30', trim: '#3d2a22' }],
    floors: [{ kind: 'concrete', base: '#8f949a', dark: '#7c8186', light: '#a3a8ad' }],
    patterns: ['bricks'],
  },
  mechanic: {
    walls: [
      { base: '#8a939b', dark: '#79828a', trim: '#e1b12c' },
      { base: '#6f7c86', dark: '#606c75', trim: '#e1b12c' },
    ],
    floors: [{ kind: 'concrete', base: '#6d7075', dark: '#5c5f64', light: '#7e8186' }],
    patterns: ['panels', 'plain'],
  },
  carwash: {
    walls: [{ base: '#9ad1e8', dark: '#84c2dc', trim: '#2471a3' }],
    floors: [{ kind: 'tile', base: '#7f8c8d', dark: '#6c7879', light: '#95a3a4' }],
    patterns: ['tiles'],
  },
  school: {
    walls: [
      { base: '#f3e3b5', dark: '#e6d39f', trim: '#8f6c3e' },
      { base: '#d6e9c6', dark: '#c3dbb0', trim: '#5f8a4e' },
    ],
    floors: [{ kind: 'wood', base: '#b5835b', dark: '#9c6e4a', light: '#c9976c' }],
    patterns: ['panels'],
  },
  gallery: {
    walls: [{ base: '#f6f5f2', dark: '#ebe9e4', trim: '#bdb8ad' }],
    floors: [{ kind: 'wood', base: '#d8bf9a', dark: '#c6ab84', light: '#e6d1b0' }],
    patterns: ['plain'],
  },
  home: {
    walls: [
      { base: '#f0d9c0', dark: '#e2c6a8', trim: '#8a6a4a' },
      { base: '#d9e4cf', dark: '#c6d6b8', trim: '#6a7d58' },
      { base: '#e4d4ec', dark: '#d2bfdd', trim: '#6f5480' },
    ],
    floors: [{ kind: 'wood', base: '#a87a52', dark: '#916644', light: '#bc8d63' }],
    patterns: ['stripes', 'plain', 'panels'],
  },
  ship: {
    walls: [{ base: '#9aa6ad', dark: '#87939a', trim: '#c0392b' }],
    floors: [{ kind: 'metal', base: '#5f6b72', dark: '#4f5a60', light: '#727f86' }],
    patterns: ['rivets'],
  },
  plane: {
    walls: [{ base: '#e9edf0', dark: '#d6dce0', trim: '#7f8c8d' }],
    floors: [{ kind: 'carpet', base: '#3d4a68', dark: '#334060', light: '#4a5878' }],
    patterns: ['plain'],
  },
  yacht: {
    walls: [{ base: '#7ec8f2', dark: '#5fa8d6', trim: '#f5f6fa' }],
    floors: [{ kind: 'wood', base: '#c8955c', dark: '#b1804a', light: '#d9a96f' }],
    patterns: ['sea'],
  },
  balloon: {
    // Ürgüp, Cappadocia: dry tuff valley floor
    walls: [{ base: '#8fd3f4', dark: '#6fbfe8', trim: '#c9a77c' }],
    floors: [{ kind: 'grass', base: '#c9b48a', dark: '#b39d72', light: '#d8c49c' }],
    patterns: ['sky'],
  },
  metro: {
    walls: [{ base: '#eef1ea', dark: '#d7dbd2', trim: '#2d3436' }],
    floors: [{ kind: 'concrete', base: '#7d8186', dark: '#6b6f74', light: '#8f9398' }],
    patterns: ['tiles'],
  },
  airport: {
    walls: [{ base: '#e8eef2', dark: '#d5dee4', trim: '#5c6b78' }],
    floors: [{ kind: 'tile', base: '#cfd6dc', dark: '#b8c1c8', light: '#e0e6ea' }],
    patterns: ['plain', 'panels'],
  },
  harbor: {
    walls: [{ base: '#9cc9e6', dark: '#7fb3d6', trim: '#5d4037' }],
    floors: [{ kind: 'wood', base: '#8a6a4a', dark: '#74583c', light: '#9c7b58' }],
    patterns: ['sea'],
  },
  space: {
    walls: [{ base: '#0d1026', dark: '#090b1c', trim: '#5c6bc0' }],
    floors: [{ kind: 'metal', base: '#8892a0', dark: '#747e8c', light: '#9ba5b3' }],
    patterns: ['stars'],
  },
  carfactory: {
    walls: [{ base: '#c8ced6', dark: '#b4bac2', trim: '#f1c40f' }],
    floors: [{ kind: 'concrete', base: '#8a8f96', dark: '#6f747a', light: '#9da2a8' }],
    patterns: ['panels'],
  },
  planefactory: {
    walls: [{ base: '#d5dbe0', dark: '#c2c8cd', trim: '#2980b9' }],
    floors: [{ kind: 'concrete', base: '#9aa0a6', dark: '#7d8389', light: '#aeb4ba' }],
    patterns: ['panels'],
  },
  textile: {
    walls: [
      { base: '#efe3d0', dark: '#e0d1b9', trim: '#8a6a4a' },
      { base: '#e3e8ef', dark: '#d0d7e1', trim: '#5c6b80' },
    ],
    floors: [{ kind: 'wood', base: '#b58a5f', dark: '#9a7250', light: '#c89c70' }],
    patterns: ['plain'],
  },
  carpentry: {
    walls: [{ base: '#d9c4a3', dark: '#c8b08c', trim: '#6b4a32' }],
    floors: [{ kind: 'wood', base: '#9c7650', dark: '#835f3e', light: '#b08860' }],
    patterns: ['panels'],
  },
  garden: {
    walls: [{ base: '#c8e6c9', dark: '#a5d6a7', trim: '#8b5e3c' }],
    floors: [{ kind: 'grass', base: '#6ab04c', dark: '#58983e', light: '#7ec45e' }],
    patterns: ['sky'],
  },
  robotfactory: {
    walls: [{ base: '#b9c3cf', dark: '#a5afbb', trim: '#e67e22' }],
    floors: [{ kind: 'metal', base: '#7d8794', dark: '#68717d', light: '#8f99a6' }],
    patterns: ['panels'],
  },
  ailab: {
    walls: [{ base: '#2c3445', dark: '#232a38', trim: '#00cec9' }],
    floors: [{ kind: 'tile', base: '#3d4558', dark: '#2f3647', light: '#4a5368' }],
    patterns: ['plain'],
  },
  cafe: {
    walls: [
      { base: '#f3e6d3', dark: '#e3d3bb', trim: '#6b4a32' },
      { base: '#dfeee8', dark: '#cde0d8', trim: '#4f6b5f' },
    ],
    floors: [{ kind: 'wood', base: '#b07c50', dark: '#94673f', light: '#c48e60' }],
    patterns: ['plain'],
  },
  restaurant: {
    walls: [
      { base: '#7a2e2e', dark: '#682626', trim: '#c9a25b' },
      { base: '#e9dcc4', dark: '#d8c8ac', trim: '#6b4a32' },
    ],
    floors: [{ kind: 'checker', base: '#efe6d6', dark: '#3b2418', light: '#ffffff' }],
    patterns: ['panels'],
  },
  cinema: {
    walls: [{ base: '#2a1e2e', dark: '#221826', trim: '#8e2d2d' }],
    floors: [{ kind: 'carpet', base: '#5a1a24', dark: '#4a141d', light: '#6b2230' }],
    patterns: ['plain'],
  },
  club: {
    walls: [{ base: '#1b1526', dark: '#15101e', trim: '#e84393' }],
    floors: [{ kind: 'concrete', base: '#24202e', dark: '#1a1722', light: '#2f2a3a' }],
    patterns: ['plain'],
  },
  pool: {
    walls: [{ base: '#bfe9f5', dark: '#a5dcec', trim: '#f5f6fa' }],
    floors: [{ kind: 'tile', base: '#f3efe6', dark: '#ddd7ca', light: '#ffffff' }],
    patterns: ['sky'],
  },
  billiards: {
    walls: [{ base: '#3a2a1f', dark: '#2f2219', trim: '#c9a25b' }],
    floors: [{ kind: 'wood', base: '#6b4a32', dark: '#563b28', light: '#7d573b' }],
    patterns: ['panels'],
  },
  lunapark: {
    walls: [{ base: '#c8e6c9', dark: '#a5d6a7', trim: '#e84393' }],
    floors: [{ kind: 'concrete', base: '#c9b99a', dark: '#b3a383', light: '#d9cbb0' }],
    patterns: ['sky'],
  },
  concert: {
    walls: [{ base: '#1e1a2b', dark: '#181523', trim: '#00cec9' }],
    floors: [{ kind: 'concrete', base: '#3a3546', dark: '#2e2a38', light: '#46415a' }],
    patterns: ['plain'],
  },
  zoo: {
    walls: [{ base: '#c8e6c9', dark: '#a5d6a7', trim: '#8b5e3c' }],
    floors: [{ kind: 'grass', base: '#7cb342', dark: '#689f38', light: '#8bc34a' }],
    patterns: ['sky'],
  },
  lake: {
    walls: [{ base: '#c8e6c9', dark: '#a5d6a7', trim: '#5d4037' }],
    floors: [{ kind: 'grass', base: '#6ab04c', dark: '#58983e', light: '#7ec45e' }],
    patterns: ['sky'],
  },
  mountain: {
    walls: [{ base: '#cfd8dc', dark: '#b0bec5', trim: '#5d4037' }],
    floors: [{ kind: 'grass', base: '#8a9a5b', dark: '#73844a', light: '#9cae6a' }],
    patterns: ['sky'],
  },
  football: {
    walls: [{ base: '#c8e6c9', dark: '#a5d6a7', trim: '#f5f6fa' }],
    floors: [{ kind: 'grass', base: '#4caf50', dark: '#43a047', light: '#66bb6a' }],
    patterns: ['sky'],
  },
  basketball: {
    walls: [{ base: '#dfe6e9', dark: '#cfd8dc', trim: '#e67e22' }],
    floors: [{ kind: 'wood', base: '#d9a066', dark: '#c48a52', light: '#e8b47c' }],
    patterns: ['panels'],
  },
  volleyball: {
    walls: [{ base: '#bfe9f5', dark: '#a5dcec', trim: '#f5f6fa' }],
    floors: [{ kind: 'concrete', base: '#ead6a6', dark: '#d9c28d', light: '#f5e6bf' }],
    patterns: ['sea'],
  },
  nursery: {
    walls: [
      { base: '#fde2ea', dark: '#f8cfdc', trim: '#a29bfe' },
      { base: '#e3f4f7', dark: '#cfeaf0', trim: '#74b9ff' },
    ],
    floors: [{ kind: 'carpet', base: '#f3e9dc', dark: '#e6d8c6', light: '#fbf4ea' }],
    patterns: ['stripes'],
  },
  hospital: {
    walls: [{ base: '#e3f4ef', dark: '#cfeae2', trim: '#16a085' }],
    floors: [{ kind: 'tile', base: '#eef2f4', dark: '#d5dde2', light: '#ffffff' }],
    patterns: ['plain'],
  },
  beauty: {
    walls: [
      { base: '#fbe3ee', dark: '#f5cfe0', trim: '#c9a25b' },
      { base: '#efe6f8', dark: '#e0d2f1', trim: '#c9a25b' },
    ],
    floors: [{ kind: 'tile', base: '#f6f0ee', dark: '#e6dcd8', light: '#ffffff' }],
    patterns: ['plain'],
  },
  photo: {
    walls: [{ base: '#e9e9e9', dark: '#d9d9d9', trim: '#2d3436' }],
    floors: [{ kind: 'concrete', base: '#9a9a9a', dark: '#858585', light: '#adadad' }],
    patterns: ['plain'],
  },
  music: {
    walls: [{ base: '#2b2633', dark: '#231f2a', trim: '#c9a25b' }],
    floors: [{ kind: 'wood', base: '#5d4037', dark: '#4e342e', light: '#6d4c41' }],
    patterns: ['panels'],
  },
  library: {
    walls: [{ base: '#e8dcc4', dark: '#d8c9ab', trim: '#4a2f1f' }],
    floors: [{ kind: 'carpet', base: '#6b2f2f', dark: '#5a2626', light: '#7d3838' }],
    patterns: ['panels'],
  },
  aquarium: {
    walls: [{ base: '#0f2a4a', dark: '#0b213b', trim: '#48dbfb' }],
    floors: [{ kind: 'tile', base: '#1d3557', dark: '#152a47', light: '#264673' }],
    patterns: ['plain'],
  },
  clinic: {
    walls: [
      { base: '#eaf4f8', dark: '#d6e8ef', trim: '#2980b9' },
      { base: '#eef6ee', dark: '#dbeadb', trim: '#16a085' },
    ],
    floors: [{ kind: 'tile', base: '#f2f4f5', dark: '#dde2e5', light: '#ffffff' }],
    patterns: ['plain'],
  },
  prison: {
    walls: [
      { base: '#d9d4c7', dark: '#c6c0b1', trim: '#5d6d6e' },
      { base: '#cfd8d3', dark: '#bcc7c1', trim: '#5d6d6e' },
    ],
    floors: [{ kind: 'concrete', base: '#a8a397', dark: '#969185', light: '#b8b3a7' }],
    patterns: ['plain'],
  },
  prisonYard: {
    walls: [{ base: '#bdb7aa', dark: '#a8a295', trim: '#5d6d6e' }],
    floors: [{ kind: 'concrete', base: '#9e9a90', dark: '#8c887e', light: '#b0aca2' }],
    patterns: ['sky'],
  },
  field: {
    walls: [{ base: '#d7ccc8', dark: '#bcaaa4', trim: '#8b5e3c' }],
    floors: [{ kind: 'grass', base: '#7cb342', dark: '#689f38', light: '#8bc34a' }],
    patterns: ['sky'],
  },
  farmyard: {
    walls: [{ base: '#d7ccc8', dark: '#bcaaa4', trim: '#8b5e3c' }],
    floors: [{ kind: 'grass', base: '#6ab04c', dark: '#5a9a3e', light: '#7bc45c' }],
    patterns: ['sky'],
  },
  traffic: {
    walls: [{ base: '#8fd3f4', dark: '#6fbfe8', trim: '#7f8c8d' }],
    floors: [{ kind: 'tile', base: '#bfc3c7', dark: '#a4a9ae', light: '#d0d4d8' }],
    patterns: ['sky'],
  },
  landmark: {
    walls: [{ base: '#8fd3f4', dark: '#6fbfe8', trim: '#7f8c8d' }],
    floors: [{ kind: 'tile', base: '#cfc6b4', dark: '#b8ae9a', light: '#ddd5c5' }],
    patterns: ['sky'],
  },
  orbit: {
    walls: [{ base: '#0d1026', dark: '#090b1c', trim: '#5c6bc0' }],
    floors: [{ kind: 'space', base: '#070a1c', dark: '#05071a', light: '#1a2050' }],
    patterns: ['stars'],
  },
  callcenter: {
    walls: [
      { base: '#c3ccd6', dark: '#b1bbc6', trim: '#4f5d6e' },
      { base: '#d4d9cf', dark: '#c2c8bd', trim: '#5d6656' },
    ],
    floors: [
      { kind: 'carpet', base: '#55657a', dark: '#4a586b', light: '#627389' },
      { kind: 'tile', base: '#9aa4b0', dark: '#87919d', light: '#adb6c1' },
    ],
    patterns: ['plain', 'stripes'],
  },
};

const SHIRTS = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6', '#1abc9c', '#e67e22', '#ecf0f1', '#34495e', '#ff7eb6', '#16a085', '#f5f0e1', '#2d3436'];
const PANTS = ['#2c3e50', '#34495e', '#5d4037', '#1f2a44', '#7f8c8d', '#3e2723', '#283593', '#4a5d23'];
const SHOES = ['#1e1e1e', '#5d4037', '#ecf0f1', '#8e2d2d', '#2b2b40'];
const SKINS = ['#f5d0b5', '#e8b896', '#c68e6a', '#a0673f', '#7a4a2a', '#ffe0c7'];
const HAIRS = ['#2b1d14', '#4a3426', '#8d5524', '#d9a441', '#e8e3d3', '#b03a2e', '#1c1c1c', '#6d4c41', '#5b6ee1'];





// ---------------------------------------------------------------- people

export interface LookHints {
  type?: CharacterType;
  shirt?: string;
  hairStyle?: CharacterLook['hairStyle'];
  headphones?: boolean;
  glasses?: boolean;
  kid?: boolean;
}

export function makeLook(rng: Rng, h: LookHints = {}): CharacterLook {
  const type: CharacterType = h.type ?? rng.weighted([['woman', 10], ['man', 10], ['robot', 1]] as const);
  const hairStyle =
    h.hairStyle ??
    (type === 'woman'
      ? rng.pick(['long', 'bun', 'ponytail', 'short', 'afro'] as const)
      : rng.pick(['short', 'short', 'bald', 'cap', 'afro', 'mohawk', 'long'] as const));
  return {
    type,
    skin: rng.pick(SKINS),
    hair: rng.pick(HAIRS),
    hairStyle,
    shirt: h.shirt ?? rng.pick(SHIRTS),
    pants: rng.pick(PANTS),
    shoes: rng.pick(SHOES),
    glasses: h.glasses ?? rng.chance(0.3),
    headphones: h.headphones ?? rng.chance(0.18),
    skirt: type === 'woman' && rng.chance(0.35),
    ...(h.kid ? { kid: true } : {}),
  };
}







