/**
 * Doctor's examination room: a doctor in a white coat examining a patient on the couch, a nurse
 * at the desk, a medicine cabinet, scales, a blood-pressure stand and patients waiting by the door.
 */
import { FRONT, ROOM, type Plan } from '../plan';

const LAB = '#f5f6fa';
const SCRUBS = '#74b9ff';

export function clinic(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['eyeChart', 2], ['window', 2], ['crossSign', 1], ['clock', 1]], [8, 14], 40);
  pl.hang('nw', [['xrayBox', 2], ['diploma', 2], ['clock', 1], ['window', 1]], [8, 14]);

  // the examination corner: couch with a paper roll, a privacy screen and the BP stand beside it
  // the couch sits against the left wall; if a door is in the way it moves along it
  const spot = ([[6, 14], [6, 44], [36, 6]] as const).find(([i, j]) => pl.add('examCouch', i, j, 12, 28, { c: rng.pick(['#16a085', '#2980b9', '#6c5ce7']) }, 0));
  if (spot) {
    const [ci, cj] = spot;
    pl.items.push({ kind: 'privacyScreen', i: ci + 16, j: cj + 32, a: 22, b: 2, p: { c: rng.pick(['#dff9fb', '#c7ecee', '#f5f6fa']) } });
    pl.add('bpStand', ci + 16, cj - 6, 4, 4, {}, 0);
    const patient = pl.person(ci + 6, cj + (rng.chance(0.35) ? 10 : 16), 'sit', 2, { shirt: rng.pick(['#e17055', '#fdcb6e', '#00b894', '#636e72', '#d63031']) });
    patient.z = 11;
    // the doctor leans in with the stethoscope (or chats about the results)
    pl.person(ci + 18, cj + 14, rng.pick(['stand', 'chat'] as const), 1, { shirt: LAB, glasses: rng.chance(0.5) });
  }

  // doctor's desk: computer, a chair on each side; a companion or the next patient waits there
  if (pl.add('desk', 58, 34, 24, 12, { c: '#dfe6e9', monitors: 1, v: rng.int(0, 99) }, 2)) {
    pl.add('chair', 66, 26, 7, 7, { c: '#2d3436' }, 0);
    pl.add('chair', 66, 50, 7, 7, { c: '#74b9ff' }, 0);
    pl.person(69, 29, 'typeBack', 3, { shirt: SCRUBS });
    if (rng.chance(0.7)) pl.person(69, 53, 'sit', 1, {});
  }

  // medicine cabinet and a wash basin along the back wall, scales by the side wall
  pl.add('medCabinet', 92, 3, 22, 8, { v: rng.int(0, 99) }, 0);
  pl.add('washBasin', 74, 3, 12, 10, {}, 0);
  pl.add('bodyScale', 4, 66, 8, 8, {}, 0);
  pl.spot('plant', 8, 8, [100, ROOM - 12, 30, 60], { v: rng.int(0, 99) });

  // waiting chairs by the door
  for (let wi = 50; wi + 30 <= FRONT + 4; wi += 34) {
    if (!pl.add('airportSeats', wi, 84, 30, 7, {}, 1)) continue;
    for (let k = 0; k < 3; k++) if (rng.chance(0.5)) pl.person(wi + 5 + k * 10, 88, rng.pick(['sit', 'phone'] as const), 1);
  }
}
