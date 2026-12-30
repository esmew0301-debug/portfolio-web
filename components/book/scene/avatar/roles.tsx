"use client";

// Esme at work in each chapter: one figure, one rig, one set of paper stock, posed by a pure function of time so every
// loop closes on itself. Hands and feet are put on what they touch (a grip, a pedal, a glass, a page) by the IK in
// ik.ts, so nothing separates however the body moves. Placement lives in each world; this file only knows the
// figure's own model space (TOTAL tall, facing +z, feet on y = 0).

import { useFrame } from "@react-three/fiber";
import { useContext, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { RiseContext } from "../pieces";
import { prefersReduced } from "../kit";
import { Avatar, P, TOTAL, Part, g, lambert, type Action, type Pose } from "./avatar";
import { trunk, armTo, legTo, aimOf, ease, at } from "./ik";
import { BIKE, pedal, Bicycle, SCOOTER, Scooter, ShotGlass, OpenBook, BOOK, leafPoint, bookToModel, turnOf, Ladle, ChefHat, DiveMask, DiveTank } from "./props";

type E3 = [number, number, number];
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const sin = Math.sin;
const cyc = (t: number, T: number) => (((t / T) % 1) + 1) % 1;
const blinkAt = (t: number, every = 3.9) => cyc(t, every) * every < 0.13;
const mix = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);

/** Turn the neck and head toward a model-space point (shared between them, so it reads as a glance, not a swivel). */
function look(pose: Pose, target: THREE.Vector3, k = 1, pitchBias = 0) {
  const { chest } = trunk(pose);
  const eye = at(chest, 0, P.chest + P.neck + P.headR, 0);
  const d = target.clone().sub(eye).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(chest).invert());
  const yaw = Math.atan2(d.x, d.z) * k;
  const pitch = Math.atan2(-d.y, Math.hypot(d.x, d.z)) * k + pitchBias;
  const n = pose.j.neck ?? [0, 0, 0];
  const h = pose.j.head ?? [0, 0, 0];
  pose.j.neck = [n[0] + pitch * 0.4, n[1] + yaw * 0.6, n[2]];
  pose.j.head = [h[0] + pitch * 0.6, h[1] + yaw * 0.4, h[2]];
}

/** Put both hands (palms) on model-space points; `aim` fixes a hand's orientation, `pole` where an elbow points. */
function hands(pose: Pose, L?: { at: THREE.Vector3; pole?: THREE.Vector3; aim?: THREE.Quaternion }, R?: { at: THREE.Vector3; pole?: THREE.Vector3; aim?: THREE.Quaternion }) {
  const { chest } = trunk(pose);
  if (L) {
    const a = armTo(chest, 1, L.at, L.pole, L.aim);
    pose.j.shL = a.sh;
    pose.j.elL = a.el;
    pose.j.haL = a.ha;
  }
  if (R) {
    const a = armTo(chest, -1, R.at, R.pole, R.aim);
    pose.j.shR = a.sh;
    pose.j.elR = a.el;
    pose.j.haR = a.ha;
  }
}

/** Put the ankles on model-space points. */
function feet(pose: Pose, L?: THREE.Vector3, R?: THREE.Vector3, poleL = v(0.12, 0, 1), poleR = v(-0.12, 0, 1)) {
  const { pelvis } = trunk(pose);
  if (L) {
    const a = legTo(pelvis, 1, L, poleL);
    pose.j.hipL = a.hip;
    pose.j.knL = a.knee;
  }
  if (R) {
    const a = legTo(pelvis, -1, R, poleR);
    pose.j.hipR = a.hip;
    pose.j.knR = a.knee;
  }
}
/** The ankle joint for a sole resting at a point (the ball of the foot on it). */
const sole = (x: number, y: number, z: number) => v(x, y + P.ankle + 0.002, z - 0.02);

/** Standing legs with a slow weight shift (what idle does), for the actions done on foot. */
function stand(t: number, period = 5.2): Pose {
  const w = sin((t * TAU) / period);
  return {
    j: {
      pelvis: [0, 0, w * 0.025],
      spine: [0.02, 0, -w * 0.02],
      hipL: [0, 0, -w * 0.025],
      hipR: [0, 0, -w * 0.025],
      knL: [Math.max(0, w) * 0.1, 0, 0],
      knR: [Math.max(0, -w) * 0.1, 0, 0],
      anL: [-Math.max(0, w) * 0.1, 0, 0],
      anR: [-Math.max(0, -w) * 0.1, 0, 0],
      shL: [0.04, 0, 0.1],
      elL: [-0.15, 0, 0],
      shR: [0.04, 0, -0.1],
      elR: [-0.15, 0, 0],
    },
    root: { y: -Math.abs(w) * 0.003 },
    blink: blinkAt(t),
  };
}

/* ------------------------------------------------------------------ riding ---------------------------------------- */

/** Pedalling at `cadence` rad/s: hips on the saddle, feet on the pedals, hands on the grips, looking ahead and out. */
export const cycle = (cadence: number): Action => (t) => {
  const a = t * cadence;
  const pose: Pose = {
    j: {
      pelvis: [0.22, 0, sin(a) * 0.025],
      spine: [0.2, 0, -sin(a) * 0.02],
      chest: [0.06, 0, 0],
      neck: [-0.22, -0.32 + sin((t * TAU) / 7) * 0.12, 0],
      head: [-0.12, -0.12, 0],
      anL: [0.15 + sin(a) * 0.15, 0, 0],
      anR: [0.15 - sin(a) * 0.15, 0, 0],
    },
    root: { y: 0.062 + sin(2 * a) * 0.002, z: BIKE.saddle[2] + 0.01 },
    blink: blinkAt(t),
  };
  const [px, gy, gz] = BIKE.grip;
  hands(pose, { at: v(px, gy, gz), pole: v(0.7, -0.6, -0.3) }, { at: v(-px, gy, gz), pole: v(-0.7, -0.6, -0.3) });
  const fL = pedal(a, 1), fR = pedal(a, -1);
  feet(pose, sole(0.062, fL[1], fL[2]), sole(-0.062, fR[1], fR[2]), v(0.15, 0.2, 1), v(-0.15, 0.2, 1));
  return pose;
};

/** Kicking along: the left foot on the deck, the right pushes back along the ground, lifts and swings forward again. */
export const scoot = (T: number): Action => (t) => {
  const u = cyc(t, T);
  const push = 0.45;
  const deck = SCOOTER.deck;
  // the kicking foot: planted and sliding back (the ground passes under her), then lifted and swung forward
  let fz: number, fy: number;
  if (u < push) {
    fz = THREE.MathUtils.lerp(0.08, -0.16, u / push);
    fy = 0;
  } else {
    const k = (u - push) / (1 - push);
    const e = k * k * (3 - 2 * k);
    fz = THREE.MathUtils.lerp(-0.16, 0.08, e);
    fy = sin(Math.PI * k) * 0.075;
  }
  const dip = 0.014 - 0.032 * Math.cos(TAU * (u - 0.2));
  const pose: Pose = {
    j: {
      pelvis: [0.08, 0, 0.02],
      spine: [0.1 + 0.03 * Math.cos(TAU * (u - 0.22)), 0, -0.02],
      neck: [-0.05, -0.38 + sin((t * TAU) / 9) * 0.1, 0],
      head: [-0.02, -0.1, 0.03],
      anL: [0, 0, 0],
      anR: [u < push ? -0.25 + (u / push) * 0.7 : 0.45 - ease(u, push, 1) * 0.7, 0, 0],
    },
    root: { y: dip, z: -0.03 },
    blink: blinkAt(t),
  };
  const [gx, gy, gz] = SCOOTER.grip;
  hands(pose, { at: v(gx, gy, gz), pole: v(0.7, -0.6, -0.4) }, { at: v(-gx, gy, gz), pole: v(-0.7, -0.6, -0.4) });
  feet(pose, sole(0.03, deck, 0.02), sole(-0.085, fy, fz), v(0.15, 0, 1), v(-0.1, 0, 1));
  return pose;
};

/* ------------------------------------------------------------------ seated ----------------------------------------- */

/** Seated on a surface `seat` high (model units): hips on it, thighs forward, feet hanging or on a rung. */
function seated(t: number, seat: number, feetY: number, feetZ: number, lean = 0.05): Pose {
  const pose: Pose = {
    j: {
      pelvis: [-0.05, 0, 0],
      spine: [lean + sin(t * 1.3) * 0.01, 0, 0],
    },
    root: { y: seat + 0.068 - P.hipY },
    blink: blinkAt(t),
  };
  feet(pose, v(0.075, feetY, feetZ), v(-0.075, feetY, feetZ), v(0.1, 0.4, 1), v(-0.1, 0.4, 1));
  return pose;
}

/**
 * A slow sip of tequila on a bar stool: the glass rests by her knee, rises to her lips, she tips her head back and
 * the glass with it, then lowers it again. The glass is in her hand throughout.
 */
export const sipping = (seat: number, T = 6.4): Action => (t) => {
  const u = cyc(t, T) * T;
  const lift = ease(u, 1.2, 2.3) - ease(u, 3.7, 4.8);
  const tip = ease(u, 2.3, 2.9) - ease(u, 3.2, 3.7);
  const pose = seated(t, seat, seat - 0.15, 0.26, 0.04);
  pose.j.neck = [-0.1 * tip, -0.2 * (1 - lift), 0];
  pose.j.head = [0.06 - 0.38 * tip, -0.15 * (1 - lift), 0.05 * (1 - lift)];
  const { head } = trunk(pose);
  const rest = v(-0.1, seat + 0.13, 0.21);
  const lips = at(head, -0.005, -0.075, P.headR * 0.95 + 0.012);
  const palm = mix(rest, lips, lift);
  hands(
    pose,
    { at: v(0.09, seat + 0.1, 0.2), pole: v(0.6, -0.4, -0.5), aim: aimOf(-1.3, 0, 0.2) },
    { at: palm, pole: v(-0.7, -0.7, -0.1), aim: aimOf(-0.95 * tip - 0.25 * tip, 0, 0) },
  );
  return pose;
};

/**
 * Mahjong: seated at the table, leaning in; her left hand steadies the tile rack while the right takes a tile from one
 * end, carries it along the rack and sets it down in place, now and then sliding one out to discard.
 */
export const mahjong = (seat: number, rack: THREE.Vector3, T = 3.6): Action => (t) => {
  const u = cyc(t, T) * T;
  const n = Math.floor(t / T);
  const across = ease(u, 0.6, 1.6);
  const up = ease(u, 0.35, 0.6) - ease(u, 1.6, 1.9);
  const discard = n % 3 === 2 ? ease(u, 2.2, 2.7) - ease(u, 2.9, 3.4) : 0;
  // sitting up (her face and shoulders show over the table, as the player she replaces did), arms forward
  const pose = seated(t, seat, 0.03, 0.2, 0.1);
  pose.j.pelvis = [0.04, 0, 0];
  pose.j.chest = [0.04, 0, 0];
  const from = rack.clone().add(v(-0.14, 0.012, 0)), to = rack.clone().add(v(0.02, 0.012, 0));
  const palm = mix(from, to, across).add(v(0, up * 0.04, 0)).add(v(0.04 * discard, -0.01 * discard, 0.08 * discard));
  hands(
    pose,
    { at: rack.clone().add(v(0.14, -0.005, 0)), pole: v(0.7, -0.5, -0.4), aim: aimOf(-1.2, 0, 0.3) },
    { at: palm, pole: v(-0.7, -0.5, -0.4), aim: aimOf(-1.3, 0, -0.3) },
  );
  look(pose, palm.clone().add(v(0, 0.02, 0)), 0.4, -0.05);
  const nod = sin((t * TAU) / 4.3) * 0.04;
  pose.j.head = [(pose.j.head?.[0] ?? 0) + nod, pose.j.head?.[1] ?? 0, 0.04];
  return pose;
};

/* ------------------------------------------------------------------ on foot ---------------------------------------- */

/** Reading on her feet: both hands on an open book, her eyes on the page; a page turns every BOOK.every seconds. */
export const reading: Action = (t) => {
  const pose = stand(t, 6);
  pose.j.spine = [0.06, 0, pose.j.spine?.[2] ?? 0];
  const turn = turnOf(t);
  const holdR = bookToModel(v(-BOOK.w + 0.012, 0.004, -0.035));
  // the right hand lifts the page's corner and carries it up to the top of its arc, then lets go and comes home
  const carry = turn < 0.5 ? ease(turn, 0, 0.12) : 1 - ease(turn, 0.5, 1);
  const corner = bookToModel(leafPoint(t, 0.88, -0.04));
  hands(
    pose,
    { at: bookToModel(v(BOOK.w - 0.012, 0.004, -0.035)), pole: v(0.8, -0.6, -0.2), aim: aimOf(-0.9, 0, -0.5) },
    { at: mix(holdR, corner, carry), pole: v(-0.8, -0.6, -0.2), aim: aimOf(-0.9, 0, 0.5) },
  );
  look(pose, bookToModel(v(-0.02 + turn * 0.04, 0, 0.01)), 0.55, -0.05);
  return pose;
};

/** Watching the traffic by the roadside: the head follows a passing car, then picks up the next. */
export const watching = (period = 4): Action => (t) => {
  const pose = stand(t, 5.6);
  const u = cyc(t, period);
  // a car crosses her view from her left to right, then the eyes go back for the next one
  const follow = u < 0.78 ? THREE.MathUtils.lerp(0.75, -0.7, ease(u, 0, 0.78)) : THREE.MathUtils.lerp(-0.7, 0.75, ease(u, 0.78, 1));
  pose.j.neck = [0.04, follow * 0.55, 0];
  pose.j.head = [-0.06, follow * 0.4, -follow * 0.05];
  pose.j.chest = [0, follow * 0.12, 0];
  // hands loosely in her cardigan pockets
  hands(pose, { at: v(0.1, 0.42, 0.06), pole: v(0.8, -0.4, -0.4), aim: aimOf(-0.2, 0, 0.2) }, { at: v(-0.1, 0.42, 0.06), pole: v(-0.8, -0.4, -0.4), aim: aimOf(-0.2, 0, -0.2) });
  return pose;
};

/** Stirring a pot: the ladle's bowl circles inside it, the other hand on the pot's rim; she watches the soup. */
export const stirring = (pot: THREE.Vector3, r: number, handle: number, T = 1.9): Action => (t) => {
  const pose = stand(t, 4.6);
  const a = (t * TAU) / T;
  pose.j.spine = [0.14, 0.25, -0.04 + sin(a) * 0.015];
  pose.j.pelvis = [0, 0.15, sin(a) * 0.012];
  const bowl = pot.clone().add(v(Math.cos(a) * r, 0, Math.sin(a) * r * 0.8));
  // the ladle leans in from her side of the pot, steep enough that its handle clears the rim
  const tilt = 0.8;
  const palm = bowl.clone().add(v(-sin(tilt) * handle, Math.cos(tilt) * handle, 0));
  hands(
    pose,
    { at: palm, pole: v(0.7, -0.6, -0.4), aim: aimOf(0, 0, -tilt) },
    { at: v(-0.125, 0.47, 0.03), pole: v(-0.9, -0.2, -0.4), aim: aimOf(0.2, 0, -0.9) },
  );
  look(pose, pot, 0.55, 0.1);
  return pose;
};

/**
 * Browsing a shelf of cosmetics: she leans in, her eyes going from product to product; every so often she picks one
 * up, turns it to read it, and puts it back.
 */
export const browsing = (shelf: THREE.Vector3[], T = 9, toward = -1): Action => (t) => {
  const pose = stand(t, 6.4);
  const u = cyc(t, T) * T;
  // where her eyes are: three products in turn, then the one in her hand
  const pick = shelf[1];
  const reach = ease(u, 4.2, 5.0) - ease(u, 7.4, 8.2);
  const inspect = ease(u, 5.0, 5.7) - ease(u, 6.7, 7.4);
  const gazeA = mix(shelf[0], shelf[2], ease(u, 0.8, 2.6));
  const gaze = u < 4.2 ? mix(gazeA, pick, ease(u, 2.9, 4.0)) : pick;
  const lean = 0.08 + 0.16 * ease(u, 0.2, 1.2) * (1 - ease(u, 8.2, 9)) + 0.05 * reach;
  pose.j.spine = [lean, 0, pose.j.spine?.[2] ?? 0];
  // she picks with the nearer hand; the other rests on the display's edge
  const side = pick.x >= 0 ? 1 : -1;
  const rest = v(side * 0.11, 0.4, 0.07);
  // she reads it held up on the reader's side (`toward`), so her face turns out of the page as she does
  const near = v(toward * 0.06, 0.6, 0.15);
  const handR = mix(mix(rest, pick, reach), near, inspect);
  const busy = { at: handR, pole: v(side * 0.8, -0.5, -0.4), aim: aimOf(-0.9 - 0.4 * inspect, side * -0.6 * inspect, side * 0.2) };
  const idleHand = { at: v(-side * 0.09, 0.47, 0.14), pole: v(-side * 0.8, -0.5, -0.3), aim: aimOf(-1.1, 0, -side * 0.3) };
  if (side > 0) hands(pose, busy, idleHand);
  else hands(pose, idleHand, busy);
  look(pose, inspect > 0.5 ? handR : gaze, 0.9, 0.05);
  return pose;
};

/**
 * Swimming on her side, face to the reader: a flutter kick from the hips, arms trailing and sculling, a slow roll of
 * the body. (The heading and the drift are the swimmer's job.)
 */
export const swimming: Action = (t) => {
  const k = sin(t * TAU * 1.1);
  const scull = sin(t * TAU * 0.55);
  return {
    j: {
      pelvis: [0, 0, 0],
      spine: [sin(t * TAU * 1.1 + 0.8) * 0.05, 0, 0],
      chest: [0, 0, 0],
      neck: [-0.18, 0, 0],
      head: [-0.25, 0.25, 0],
      shL: [-0.25 + scull * 0.25, 0, 0.35 + scull * 0.15],
      elL: [-0.45 - scull * 0.2, 0, 0],
      haL: [0, 0, 0.2],
      shR: [-0.25 - scull * 0.25, 0, -0.35 + scull * 0.15],
      elR: [-0.45 + scull * 0.2, 0, 0],
      haR: [0, 0, -0.2],
      hipL: [k * 0.32, 0, 0.04],
      hipR: [-k * 0.32, 0, -0.04],
      knL: [0.25 + Math.max(0, k) * 0.3, 0, 0],
      knR: [0.25 + Math.max(0, -k) * 0.3, 0, 0],
      anL: [1.2, 0, 0],
      anR: [1.2, 0, 0],
    },
    blink: blinkAt(t, 4.4),
  };
};

/* ------------------------------------------------------------------ moving through a scene ------------------------- */

/** Shown only once the page has fully opened (as Travel does), easing in over half a second. */
function useShown() {
  const rise = useContext(RiseContext);
  const shown = useRef(0);
  return (dt: number) => {
    const r = rise.current;
    const open = r.cover > Math.PI * 0.97 && r.up && !r.onLeaf && r.open > Math.PI * 0.97;
    shown.current = open ? Math.min(1, shown.current + Math.min(dt, 0.05) / 0.5) : 0;
    return shown.current;
  };
}

/**
 * Along a path of (x, z) points at `speed` scene units a second, turned to face along it; at each end she grows from,
 * and folds back into, the page (as every traveller in the book does), so the loop never jumps.
 */
export function Roam({ path, y = 0, speed, phase = 0, ease: e = 0.08, name, children }: { path: [number, number][]; y?: number; speed: number; phase?: number; ease?: number; name: string; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const shown = useShown();
  const { lens, total } = useMemo(() => {
    const lens = [0];
    for (let i = 1; i < path.length; i++) lens.push(lens[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    return { lens, total: lens[lens.length - 1] };
  }, [path]);
  const pointAt = (s: number): [number, number] => {
    const d = THREE.MathUtils.clamp(s, 0, total);
    let i = 1;
    while (i < lens.length - 1 && lens[i] < d) i++;
    const k = (d - lens[i - 1]) / Math.max(1e-6, lens[i] - lens[i - 1]);
    return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k];
  };
  useFrame((state, dt) => {
    const o = g.current;
    if (!o) return;
    const sh = shown(dt);
    o.visible = sh > 0;
    if (!o.visible) return;
    const u = prefersReduced() ? 0.5 : ((((state.clock.elapsedTime * speed) / total + phase) % 1) + 1) % 1;
    const s = u * total;
    const [x, z] = pointAt(s);
    const [ax, az] = pointAt(s - 0.35), [bx, bz] = pointAt(s + 0.35);
    o.position.set(x, y, z);
    o.rotation.y = Math.atan2(bx - ax, bz - az);
    const k = Math.min(1, u / e, (1 - u) / e, sh);
    o.scale.setScalar(Math.max(0.001, k * k * (3 - 2 * k)));
  });
  return (
    <group ref={g} visible={false} userData={{ free: name }}>
      {children}
    </group>
  );
}

/* ------------------------------------------------------------------ the cast --------------------------------------- */

/** On her bicycle, `height` tall, riding at `speed` scene units a second (wheels and cranks matched to it). */
export function EsmeCycling({ height, speed, phase = 0 }: { height: number; speed: number; phase?: number }) {
  const k = height / TOTAL;
  const vm = speed / k; // model units a second
  const cadence = vm / BIKE.R / 2.4; // a city gear: the wheel turns 2.4 times a crank turn
  const action = useMemo(() => cycle(cadence), [cadence]);
  return <Avatar height={height} action={action} phase={phase} mount={<Bicycle speed={vm} cadence={cadence} phase={phase} />} />;
}

export const SCOOT_T = 1.8;
/** On a kick scooter; the speed is set by her kick (the planted foot doesn't slide on the ground). */
export function scootSpeed(height: number) {
  return ((0.24 / (0.45 * SCOOT_T)) * height) / TOTAL;
}
export function EsmeScooting({ height, phase = 0 }: { height: number; phase?: number }) {
  const vm = 0.24 / (0.45 * SCOOT_T);
  const action = useMemo(() => scoot(SCOOT_T), []);
  return <Avatar height={height} action={action} phase={phase} mount={<Scooter speed={vm} phase={phase} />} />;
}

/** On a stool `seat` scene units high, sipping tequila. */
export function EsmeSipping({ height, seat, phase = 0 }: { height: number; seat: number; phase?: number }) {
  const action = useMemo(() => sipping((seat * TOTAL) / height), [seat, height]);
  return <Avatar height={height} action={action} phase={phase} right={<ShotGlass />} />;
}

/** Reading an open book on her feet; a page turns every two seconds. */
export function EsmeReading({ height, phase = 0 }: { height: number; phase?: number }) {
  return <Avatar height={height} action={reading} phase={phase} mount={<OpenBookAt phase={phase} />} />;
}
function OpenBookAt({ phase }: { phase: number }) {
  return <OpenBook phase={phase} />;
}

/** Standing by the road, watching the cars go by. */
export function EsmeWatching({ height, period = 4, phase = 0 }: { height: number; period?: number; phase?: number }) {
  const action = useMemo(() => watching(period), [period]);
  return <Avatar height={height} action={action} phase={phase} />;
}

/** The chef: apron and toque, stirring a pot whose centre (at the soup's surface) is `pot` in her own space (scene units). */
export function EsmeCooking({ height, pot, r = 0.16, phase = 0 }: { height: number; pot: E3; r?: number; phase?: number }) {
  const k = height / TOTAL;
  const action = useMemo(() => stirring(v(pot[0] / k, pot[1] / k, pot[2] / k), r / k, 0.2, 1.9), [pot, r, k]);
  return <Avatar height={height} outfit="chef" action={action} phase={phase} left={<Ladle />} hat={<ChefHat />} />;
}

/** Browsing a shelf; `shelf` lists three product spots in her own space (scene units), the middle one picked up. */
export function EsmeBrowsing({ height, shelf, toward = -1, phase = 0 }: { height: number; shelf: E3[]; toward?: 1 | -1; phase?: number }) {
  const k = height / TOTAL;
  const action = useMemo(() => browsing(shelf.map((p) => v(p[0] / k, p[1] / k, p[2] / k)), 9, toward), [shelf, k, toward]);
  const held = <Tester phase={phase} />;
  return shelf[1][0] >= 0 ? <Avatar height={height} action={action} phase={phase} left={held} /> : <Avatar height={height} action={action} phase={phase} right={held} />;
}
/** The bottle she picks up to read, shown only while it's in her hand. */
function Tester({ phase }: { phase: number }) {
  const m = useMemo(() => ({ glass: lambert("#E9C7C0"), cap: lambert("#C9A04E") }), []);
  const grp = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (!grp.current) return;
    const u = cyc(s.clock.elapsedTime + phase, 9) * 9;
    grp.current.visible = u > 4.95 && u < 7.45;
  });
  return (
    <group ref={grp} position={[0, -0.005, 0.016]}>
      <Part geometry={g("tester-glass", () => new THREE.BoxGeometry(0.03, 0.045, 0.018))} material={m.glass} shadow={false} />
      <Part geometry={g("tester-cap", () => { const c = new THREE.CylinderGeometry(0.008, 0.008, 0.014, 8); c.translate(0, 0.029, 0); return c; })} material={m.cap} shadow={false} ink={false} />
    </group>
  );
}

/** Seated at the mahjong table; `rack` is the middle of her tile rack in her own space (scene units). */
export function EsmeMahjong({ height, seat, rack, phase = 0 }: { height: number; seat: number; rack: E3; phase?: number }) {
  const k = height / TOTAL;
  const action = useMemo(() => mahjong(seat / k, v(rack[0] / k, rack[1] / k, rack[2] / k)), [seat, rack, k]);
  return <Avatar height={height} action={action} phase={phase} right={<HeldTile phase={phase} />} />;
}
/** The tile she's moving, shown only between taking it and setting it down. */
function HeldTile({ phase }: { phase: number }) {
  const m = useMemo(() => ({ face: lambert("#F4EEDF"), back: lambert("#3E8F6E") }), []);
  const grp = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (!grp.current) return;
    const u = cyc(s.clock.elapsedTime + phase, 3.6) * 3.6;
    grp.current.visible = u > 0.45 && u < 1.7;
  });
  return (
    <group ref={grp} position={[0, -0.012, 0.012]}>
      <Part geometry={g("mj-held-face", () => new THREE.BoxGeometry(0.024, 0.032, 0.012))} material={m.face} shadow={false} />
      <Part geometry={g("mj-held-back", () => { const b = new THREE.BoxGeometry(0.024, 0.032, 0.006); b.translate(0, 0, -0.009); return b; })} material={m.back} shadow={false} ink={false} />
    </group>
  );
}

/**
 * The diver: wetsuit, fins, mask and tank, swimming back and forth along x between `from` and `to` (scene units, at
 * the swimmer's own origin), face to the reader. At each end she slows, turns upright through a slow roll and sets
 * off the other way; she rises and sinks a little as she goes.
 */
export function EsmeDiving({ height, from, to, T = 16, phase = 0, name }: { height: number; from: number; to: number; T?: number; phase?: number; name: string }) {
  const outer = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);
  const bub = useRef<THREE.Group>(null);
  const shown = useShown();
  useFrame((state, dt) => {
    const o = outer.current, tr = turn.current;
    if (!o || !tr) return;
    const sh = shown(dt);
    o.visible = sh > 0;
    if (!o.visible) return;
    const t = prefersReduced() ? T / 4 : state.clock.elapsedTime + phase;
    const a = (t * TAU) / T;
    const c = (from + to) / 2, A = (to - from) / 2;
    o.position.set(c - A * Math.cos(a), sin(a * 2) * 0.08 + sin(t * 1.3) * 0.03, 0);
    // heading: head toward +x while moving right, -x while moving left, upright through the turn
    const dir = THREE.MathUtils.clamp(sin(a) * 3.2, -1, 1);
    tr.rotation.set(-0.3 * Math.abs(dir), 0, -dir * (Math.PI / 2) * 0.92);
    // the bubbles leave her mask (ahead of her middle while swimming, above it while upright) and rise straight up
    if (bub.current) bub.current.position.set(dir * 0.4 * height, 0.5 * height + (1 - Math.abs(dir)) * 0.38 * height, 0.12 * height);
    o.scale.setScalar(Math.max(0.001, sh));
  });
  const k = height / TOTAL;
  return (
    <group ref={outer} visible={false} userData={{ free: name }}>
      {/* turn about her middle, so she pivots in place rather than swinging from the feet */}
      <group ref={turn} position={[0, 0.5 * height, 0]}>
        <group position={[0, -0.5 * height, 0]}>
          <Avatar height={height} outfit="diver" action={swimming} phase={phase} hat={<DiveMask />} back={<DiveTank />} />
        </group>
      </group>
      <group ref={bub}>
        <Bubbles k={k} />
      </group>
    </group>
  );
}

/** A few bubbles rising from her regulator, looping. */
function Bubbles({ k }: { k: number }) {
  const grp = useRef<THREE.Group>(null);
  const m = useMemo(() => new THREE.MeshLambertMaterial({ color: "#E8F6F8", transparent: true, opacity: 0.7, depthWrite: false }), []);
  const geo = g("bubble", () => new THREE.IcosahedronGeometry(0.012, 1));
  useFrame((s) => {
    const o = grp.current;
    if (!o) return;
    o.children.forEach((b, i) => {
      const u = cyc(s.clock.elapsedTime * 0.7 + i * 0.33, 1);
      b.position.set(sin(u * 9 + i) * 0.015, u * 0.35, 0);
      b.scale.setScalar(0.6 + u * 0.8);
    });
  });
  return (
    <group ref={grp} scale={k}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} geometry={geo} material={m} name={`bubble-${i}`} />
      ))}
    </group>
  );
}
