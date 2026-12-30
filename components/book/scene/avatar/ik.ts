// Reaching for things: where her joints are (forward kinematics, in model units: the figure is TOTAL tall, facing +z,
// feet on y = 0) and the joint angles that put a hand or a foot on a point (two-bone IK). Actions use these so a hand
// stays on a handlebar, a glass reaches her mouth and a foot stays on a pedal, whatever the body does around them.

import * as THREE from "three";
import { P, type Pose } from "./avatar";

type E3 = [number, number, number];
const Z: E3 = [0, 0, 0];

const tq = new THREE.Quaternion();
const te = new THREE.Euler();
const quat = (a: E3 | undefined, out = new THREE.Quaternion()) => out.setFromEuler(te.set(...(a ?? Z), "XYZ"));
const mat = (pos: THREE.Vector3, a: E3 | undefined) => new THREE.Matrix4().compose(pos, quat(a, tq), new THREE.Vector3(1, 1, 1));

/** Joint frames for a pose's trunk: the pelvis, chest and head in model space. */
export function trunk(pose: Pose) {
  const r = pose.root ?? {};
  const root = new THREE.Matrix4().compose(
    new THREE.Vector3(r.x ?? 0, r.y ?? 0, r.z ?? 0),
    quat([r.rx ?? 0, r.ry ?? 0, r.rz ?? 0]),
    new THREE.Vector3(1, 1, 1),
  );
  const pelvis = root.clone().multiply(mat(new THREE.Vector3(0, P.hipY, 0), pose.j.pelvis));
  const spine = pelvis.clone().multiply(mat(new THREE.Vector3(0, 0.02, 0), pose.j.spine));
  const chest = spine.clone().multiply(mat(new THREE.Vector3(0, P.spine, 0), pose.j.chest));
  const neck = chest.clone().multiply(mat(new THREE.Vector3(0, P.chest, 0), pose.j.neck));
  const head = neck.clone().multiply(mat(new THREE.Vector3(0, P.neck + P.headR * 0.92, 0), pose.j.head));
  return { root, pelvis, chest, head };
}

/** A point in a frame, to model space. */
export const at = (m: THREE.Matrix4, x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(m);

/** Her mouth, in model space (for a glass, a spoon). */
export const mouth = (head: THREE.Matrix4) => at(head, 0, -0.04, P.headR * 0.95);

const shoulder = (side: 1 | -1) => new THREE.Vector3(side * P.shoulderX, P.chest - 0.012, 0);
const hip = (side: 1 | -1) => new THREE.Vector3(side * P.hipX, -0.02, 0);

/**
 * Two-bone IK in the limb's parent frame. `target` is where the end joint (wrist, ankle) should be, relative to the
 * limb's root joint; `pole` is the direction the middle joint (elbow, knee) should point. Returns the root joint's
 * Euler angles and the middle joint's bend, in the rig's conventions (an elbow bends with rx < 0, a knee with rx > 0).
 */
function solve(L1: number, L2: number, target: THREE.Vector3, pole: THREE.Vector3, knee: boolean) {
  const T = target.clone();
  let d = T.length();
  const max = (L1 + L2) * 0.999;
  if (d > max) {
    T.multiplyScalar(max / d);
    d = max;
  }
  d = Math.max(d, Math.abs(L1 - L2) + 1e-3, 1e-3);
  const tn = T.clone().normalize();
  const pn = pole.clone().sub(tn.clone().multiplyScalar(pole.dot(tn)));
  if (pn.lengthSq() < 1e-8) pn.set(0, 0, knee ? 1 : -1);
  pn.normalize();
  const A = Math.acos(THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const u = tn.clone().multiplyScalar(Math.cos(A)).add(pn.clone().multiplyScalar(Math.sin(A)));
  const f = tn.clone().multiplyScalar(d).sub(u.clone().multiplyScalar(L1)).normalize();
  const yL = u.clone().negate();
  const b = f.clone().sub(u.clone().multiplyScalar(f.dot(u)));
  if (b.lengthSq() < 1e-8) b.copy(pn).negate();
  b.normalize();
  const zL = knee ? b.negate() : b;
  const xL = new THREE.Vector3().crossVectors(yL, zL).normalize();
  zL.crossVectors(xL, yL);
  const q1 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xL, yL, zL));
  const ang = Math.acos(THREE.MathUtils.clamp(u.dot(f), -1, 1));
  const bend = knee ? ang : -ang;
  te.setFromQuaternion(q1, "XYZ");
  return { j1: [te.x, te.y, te.z] as E3, j2: [bend, 0, 0] as E3, q1, bend };
}

/** The parent frame's rotation, from a model-space matrix. */
const rotOf = (m: THREE.Matrix4) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m));

/**
 * Put a hand's palm (the hold slot) on a model-space point. `aim` is the hand's world orientation (the palm frame:
 * fingers along -y), default: carried on from the forearm. `pole`: where the elbow points, in chest space.
 */
export function armTo(chest: THREE.Matrix4, side: 1 | -1, palm: THREE.Vector3, pole: THREE.Vector3 = new THREE.Vector3(side * 0.6, -0.5, -0.6), aim?: THREE.Quaternion) {
  const inv = chest.clone().invert();
  const qc = rotOf(chest);
  // the wrist sits 0.03 above the palm along the hand (and 0.01 behind it)
  const off = new THREE.Vector3(0, -0.03, 0.01);
  let wrist = palm.clone().sub(off.clone().applyQuaternion(aim ?? qc));
  let s = solve(P.upperArm, P.foreArm, wrist.clone().applyMatrix4(inv).sub(shoulder(side)), pole, false);
  if (!aim) {
    // one refinement: the hand follows the forearm
    const qf = qc.clone().multiply(s.q1).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), s.bend));
    wrist = palm.clone().sub(off.clone().applyQuaternion(qf));
    s = solve(P.upperArm, P.foreArm, wrist.clone().applyMatrix4(inv).sub(shoulder(side)), pole, false);
  }
  let hand: E3 = Z;
  if (aim) {
    const qf = qc.clone().multiply(s.q1).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), s.bend));
    te.setFromQuaternion(qf.invert().multiply(aim), "XYZ");
    hand = [te.x, te.y, te.z];
  }
  return { sh: s.j1, el: s.j2, ha: hand };
}

/** Put an ankle on a model-space point; the knee points along `pole` (pelvis space), forward by default. */
export function legTo(pelvis: THREE.Matrix4, side: 1 | -1, ankle: THREE.Vector3, pole: THREE.Vector3 = new THREE.Vector3(0, 0, 1)) {
  const local = ankle.clone().applyMatrix4(pelvis.clone().invert()).sub(hip(side));
  const s = solve(P.thigh, P.shin - P.ankle, local, pole, true);
  return { hip: s.j1, knee: s.j2 };
}

/** A world orientation from Euler angles (for `aim`). */
export const aimOf = (x: number, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "XYZ"));

/** Smoothstep 0 → 1 over [a, b]. */
export const ease = (t: number, a: number, b: number) => {
  const k = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
