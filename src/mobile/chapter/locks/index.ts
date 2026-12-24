import type { ComponentType } from 'react';
import type { LockVerb } from '../../../../shared/puzzle/model';
import type { MobileStrings } from '../../strings';
import { Keypad } from '../panels';
import { BellPanel } from './BellPanel';
import { CardsPanel } from './CardsPanel';
import { ClockPanel } from './ClockPanel';
import { CordPanel } from './CordPanel';
import { DancePanel } from './DancePanel';
import { FilmPanel } from './FilmPanel';
import { FlyPanel } from './FlyPanel';
import { GearPanel } from './GearPanel';
import { GlassPanel } from './GlassPanel';
import { LampPanel } from './LampPanel';
import { MapPanel } from './MapPanel';
import { MazePanel } from './MazePanel';
import { MirrorPanel } from './MirrorPanel';
import { MoodPanel } from './MoodPanel';
import { PlacePanel } from './PlacePanel';
import { PlatePanel } from './PlatePanel';
import { PointsPanel } from './PointsPanel';
import { PoolsPanel } from './PoolsPanel';
import { PourPanel } from './PourPanel';
import { RoomPanel } from './RoomPanel';
import { ShadowPanel } from './ShadowPanel';
import { StampPanel } from './StampPanel';
import { StepPanel } from './StepPanel';
import { TypePanel } from './TypePanel';
import type { LockProps } from './useLock';
import { ValvePanel } from './ValvePanel';
import { WeightPanel } from './WeightPanel';

/** Every kind of lock: the words on its button in the inspect sheet and the panel it opens. A new lock is one new entry here. */
export const LOCKS: Record<LockVerb, { label: keyof MobileStrings; Panel: ComponentType<LockProps> }> = {
  keypad: { label: 'enterCode', Panel: Keypad },
  valves: { label: 'turnValves', Panel: ValvePanel },
  clock: { label: 'setClock', Panel: ClockPanel },
  places: { label: 'setPlaces', Panel: PlacePanel },
  lamp: { label: 'workLamp', Panel: LampPanel },
  weights: { label: 'hangWeights', Panel: WeightPanel },
  map: { label: 'pinMap', Panel: MapPanel },
  cords: { label: 'plugCords', Panel: CordPanel },
  bells: { label: 'ringBells', Panel: BellPanel },
  plates: { label: 'setPlates', Panel: PlatePanel },
  type: { label: 'setType', Panel: TypePanel },
  points: { label: 'setPoints', Panel: PointsPanel },
  glass: { label: 'setGlass', Panel: GlassPanel },
  gears: { label: 'setGears', Panel: GearPanel },
  steps: { label: 'setSteps', Panel: StepPanel },
  stamps: { label: 'setStamps', Panel: StampPanel },
  rooms: { label: 'setRooms', Panel: RoomPanel },
  film: { label: 'joinFilm', Panel: FilmPanel },
  cards: { label: 'layCards', Panel: CardsPanel },
  pools: { label: 'openGates', Panel: PoolsPanel },
  dance: { label: 'readDance', Panel: DancePanel },
  maze: { label: 'turnHedges', Panel: MazePanel },
  mirrors: { label: 'turnMirrors', Panel: MirrorPanel },
  shadow: { label: 'castShadow', Panel: ShadowPanel },
  pour: { label: 'measureSyrup', Panel: PourPanel },
  fly: { label: 'takeOff', Panel: FlyPanel },
  moods: { label: 'touchLamps', Panel: MoodPanel },
};
