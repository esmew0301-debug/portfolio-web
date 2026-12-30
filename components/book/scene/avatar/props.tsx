"use client";

// Things Esme rides, holds and wears, in the avatar's model units (she is TOTAL ≈ 0.88 tall, facing +z, feet on
// y = 0). The same folded paper as she is: paper stock, the cut-paper line. Moving parts (wheels, cranks, a page)
// are marked `bone` so the welding keeps them separate; their motion is a pure function of time, so every loop is
// seamless. Geometry is shared across every scene.

import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { Part, g, lambert, P } from "./avatar";

/** A tube between two points (y-up cylinder stood between a and b). */
function tube(a: [number, number, number], b: [number, number, number], r: number) {
  return g(`tube|${a}|${b}|${r}`, () => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const len = A.distanceTo(B);
    const c = new THREE.CylinderGeometry(r, r, len, 6, 1);
    c.translate(0, len / 2, 0);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
    c.translate(...a);
    return c;
  });
}

/** Spin a group about its x axis at `rate` (rad/s), from the shared clock. */
function Spin({ rate, phase = 0, children }: { rate: number; phase?: number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (g.current) g.current.rotation.x = (s.clock.elapsedTime + phase) * rate;
  });
  return (
    <group ref={g} userData={{ bone: true }}>
      {children}
    </group>
  );
}

function Wheel({ r, tyre, rim, rate, phase }: { r: number; tyre: THREE.Material; rim: THREE.Material; rate: number; phase: number }) {
  return (
    <Spin rate={rate} phase={phase}>
      <Part geometry={g(`tyre|${r}`, () => { const t = new THREE.TorusGeometry(r, r * 0.09, 6, 28); t.rotateY(Math.PI / 2); return t; })} material={tyre} />
      {[0, 1, 2].map((i) => (
        <Part key={i} geometry={g(`spoke|${r}`, () => new THREE.BoxGeometry(0.003, r * 1.86, 0.004))} material={rim} rotation={[(i * Math.PI) / 3, 0, 0]} ink={false} shadow={false} />
      ))}
      <Part geometry={g(`hub|${r}`, () => { const c = new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.03, 8); c.rotateZ(Math.PI / 2); return c; })} material={rim} ink={false} />
    </Spin>
  );
}

/* ------------------------------------------------------------------ the bicycle ------------------------------------ */

/** Where the bicycle's parts are (model units), shared with the cycling action so her hands and feet land on it. */
export const BIKE = {
  R: 0.15,
  rear: [0, 0.15, -0.27] as const,
  front: [0, 0.15, 0.29] as const,
  bb: [0, 0.135, -0.02] as const,
  crank: 0.052,
  saddle: [0, 0.46, -0.13] as const,
  grip: [0.11, 0.55, 0.12] as const,
};
/** A pedal's position at crank angle `a` (radians; the left pedal is half a turn from the right). */
export const pedal = (a: number, side: 1 | -1): [number, number, number] => {
  const t = a + (side > 0 ? 0 : Math.PI);
  return [side * 0.07, BIKE.bb[1] - BIKE.crank * Math.cos(t), BIKE.bb[2] - BIKE.crank * Math.sin(t)];
};

/** A city bicycle, upright bars and a little basket. `speed` (model units/s) turns the wheels; `cadence` the cranks. */
export function Bicycle({ speed, cadence, phase = 0, frame = "#B23A32" }: { speed: number; cadence: number; phase?: number; frame?: string }) {
  const m = { frame: lambert(frame), tyre: lambert("#2B2627"), rim: lambert("#C9C3BA"), saddle: lambert("#5A3E2E"), basket: lambert("#C9A46A") };
  const { rear, front, bb, saddle } = BIKE;
  const head: [number, number, number] = [0, 0.43, 0.2];
  const stem: [number, number, number] = [0, 0.55, 0.13];
  return (
    <group>
      <group position={[...rear]}>
        <Wheel r={BIKE.R} tyre={m.tyre} rim={m.rim} rate={speed / BIKE.R} phase={phase} />
      </group>
      <group position={[...front]}>
        <Wheel r={BIKE.R} tyre={m.tyre} rim={m.rim} rate={speed / BIKE.R} phase={phase} />
      </group>
      {/* frame: a step-through city frame */}
      <Part geometry={tube([0, bb[1], bb[2]], [0, saddle[1] - 0.04, saddle[2] + 0.02], 0.011)} material={m.frame} />
      <Part geometry={tube([0, bb[1], bb[2]], head, 0.012)} material={m.frame} />
      <Part geometry={tube([0, bb[1], bb[2]], [...rear], 0.008)} material={m.frame} />
      <Part geometry={tube([0, saddle[1] - 0.04, saddle[2] + 0.02], [...rear], 0.007)} material={m.frame} />
      <Part geometry={tube(head, [...front], 0.009)} material={m.frame} />
      <Part geometry={tube(head, stem, 0.009)} material={m.frame} />
      <Part geometry={tube([-BIKE.grip[0], BIKE.grip[1], BIKE.grip[2]], [BIKE.grip[0], BIKE.grip[1], BIKE.grip[2]], 0.008)} material={m.frame} />
            {/* saddle and a front basket */}
      <Part geometry={g("bike-saddle", () => { const b = new THREE.BoxGeometry(0.05, 0.016, 0.085); b.translate(saddle[0], saddle[1] - 0.012, saddle[2]); return b; })} material={m.saddle} />
      <Part geometry={g("bike-basket", () => { const b = new THREE.BoxGeometry(0.11, 0.07, 0.08); b.translate(0, 0.45, 0.29); return b; })} material={m.basket} />
      {/* the cranks and pedals, turning */}
      <group position={[...bb]}>
        <Spin rate={cadence} phase={phase}>
          {[1, -1].map((s) => (
            <group key={s} rotation={[s > 0 ? 0 : Math.PI, 0, 0]}>
              <Part geometry={tube([s * 0.055, 0, 0], [s * 0.055, -BIKE.crank, 0], 0.006)} material={m.rim} ink={false} />
              <Part geometry={g("bike-pedal", () => new THREE.BoxGeometry(0.04, 0.008, 0.026))} material={m.tyre} position={[s * 0.07, -BIKE.crank, 0]} ink={false} />
            </group>
          ))}
        </Spin>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ the kick scooter -------------------------------- */

export const SCOOTER = {
  r: 0.034,
  deck: 0.058, // top of the deck
  grip: [0.1, 0.56, 0.17] as const,
};

export function Scooter({ speed, phase = 0, color = "#3E8F86" }: { speed: number; phase?: number; color?: string }) {
  const m = { body: lambert(color), tyre: lambert("#2B2627"), rim: lambert("#E9E2D2"), grip: lambert("#2B2627") };
  const rate = speed / SCOOTER.r;
  return (
    <group>
      {[-0.16, 0.18].map((z) => (
        <group key={z} position={[0, SCOOTER.r, z]}>
          <Wheel r={SCOOTER.r} tyre={m.tyre} rim={m.rim} rate={rate} phase={phase} />
        </group>
      ))}
      <Part geometry={g("scooter-deck", () => { const b = new THREE.BoxGeometry(0.085, 0.018, 0.36); b.translate(0, SCOOTER.deck - 0.009, 0.0); return b; })} material={m.body} />
      <Part geometry={tube([0, 0.05, 0.19], [0, SCOOTER.grip[1], SCOOTER.grip[2]], 0.011)} material={m.body} />
      <Part geometry={tube([-SCOOTER.grip[0], SCOOTER.grip[1], SCOOTER.grip[2]], [SCOOTER.grip[0], SCOOTER.grip[1], SCOOTER.grip[2]], 0.009)} material={m.grip} />
      <Part geometry={tube([0, 0.05, -0.15], [0, 0.07, -0.19], 0.012)} material={m.body} ink={false} />
    </group>
  );
}

/* ------------------------------------------------------------------ held things (palm frame: fingers along -y) ----- */

/** A caballito of tequila: a small straight glass, gold to the brim, upright in the hand. */
export function ShotGlass() {
  const glass = lambert("#EFE7D6");
  const spirit = lambert("#D99A3E");
  return (
    <group position={[0, 0.0, 0.02]}>
      <Part geometry={g("shot-glass", () => { const c = new THREE.CylinderGeometry(0.016, 0.012, 0.045, 10); c.translate(0, 0.0, 0); return c; })} material={glass} />
      <Part geometry={g("shot-spirit", () => { const c = new THREE.CylinderGeometry(0.0145, 0.0145, 0.006, 10); c.translate(0, 0.0195, 0); return c; })} material={spirit} ink={false} />
    </group>
  );
}

/** A wooden ladle: the handle in her fist, the bowl below. */
export function Ladle() {
  const wood = lambert("#B07A4E");
  return (
    <group>
      <Part geometry={tube([0, 0.03, 0], [0, -0.2, 0.01], 0.0065)} material={wood} />
      <Part geometry={g("ladle-bowl", () => { const s = new THREE.SphereGeometry(0.022, 8, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); s.translate(0, -0.2, 0.012); return s; })} material={wood} />
    </group>
  );
}

/* ------------------------------------------------------------------ the open book ---------------------------------- */

/** The book's frame in her root space and its size, shared with the reading action. */
export const BOOK = {
  pos: [0, 0.58, 0.2] as const,
  tilt: -0.4, // the far edge raised toward her eyes
  w: 0.15, // one page's width (a big picture book, so the turning page reads from across the street)
  h: 0.19, // page height (toward the far edge)
  every: 2, // seconds between page turns
  turn: 0.75, // how long a turn takes
};

/** How far the current turn has gone at time t (0 → 1 over BOOK.turn, then resting until the next). */
export const turnOf = (t: number) => {
  const k = Math.min(1, (((t % BOOK.every) + BOOK.every) % BOOK.every) / BOOK.turn);
  return k * k * (3 - 2 * k);
};
/** The turning leaf's angle about the spine: from lying on her right (π - 0.14) over to her left (0.14). */
export const pageAngle = (t: number) => Math.PI - 0.14 - (Math.PI - 0.28) * turnOf(t);
/** A point on the turning leaf (book space): `f` of the way out from the spine, `z` toward the far edge. */
export const leafPoint = (t: number, f = 1, z = 0) => {
  const a = pageAngle(t);
  return new THREE.Vector3(Math.cos(a) * BOOK.w * f, 0.011 + Math.sin(a) * BOOK.w * f, z);
};
/** Book space to her model space. */
export const bookToModel = (p: THREE.Vector3) => p.clone().applyEuler(new THREE.Euler(BOOK.tilt, 0, 0)).add(new THREE.Vector3(...BOOK.pos));

/** An open book, a page turning every `BOOK.every` seconds. */
export function OpenBook({ phase = 0, cover = "#C8553D" }: { phase?: number; cover?: string }) {
  const leaf = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (leaf.current) leaf.current.rotation.z = pageAngle(s.clock.elapsedTime + phase);
  });
  const m = { cover: lambert(cover), page: lambert("#FBF7EE"), ink: lambert("#6E655C"), pic: lambert("#7FA7B5") };
  const { w, h } = BOOK;
  return (
    <group position={[...BOOK.pos]} rotation={[BOOK.tilt, 0, 0]}>
      {[1, -1].map((s) => (
        <group key={s} rotation={[0, 0, s * 0.14]}>
          <Part geometry={g(`book-cover|${w}|${h}`, () => { const b = new THREE.BoxGeometry(w + 0.008, 0.004, h + 0.01); b.translate((w + 0.008) / 2, -0.004, 0); return b; })} material={m.cover} rotation={[0, s > 0 ? 0 : Math.PI, 0]} />
          <Part geometry={g(`book-block|${w}|${h}`, () => { const b = new THREE.BoxGeometry(w, 0.012, h); b.translate(w / 2, 0.004, 0); return b; })} material={m.page} rotation={[0, s > 0 ? 0 : Math.PI, 0]} />
          {/* printed lines of text */}
          {[0, 1, 2, 3, 4].map((i) => (
            <Part key={i} geometry={g(`book-line|${w}`, () => { const b = new THREE.BoxGeometry(w * 0.7, 0.001, 0.006); b.translate(w * 0.5, 0.0105, 0); return b; })} material={m.ink} position={[0, 0, -h * 0.32 + i * h * 0.16]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} ink={false} shadow={false} />
          ))}
        </group>
      ))}
      {/* the turning leaf, hinged at the spine */}
      <group ref={leaf} userData={{ bone: true }} position={[0, 0.011, 0]}>
        <Part geometry={g(`book-leaf|${w}|${h}`, () => { const b = new THREE.BoxGeometry(w - 0.004, 0.002, h - 0.006); b.translate((w - 0.004) / 2, 0, 0); return b; })} material={m.page} shadow={false} />
        {/* a picture and lines printed on both faces of the leaf, so its turn reads */}
        {[1, -1].map((f) => (
          <group key={f} position={[0, f * 0.0016, 0]}>
            <Part geometry={g(`book-leaf-pic|${w}`, () => { const b = new THREE.BoxGeometry(w * 0.6, 0.0004, h * 0.32); b.translate(w * 0.5, 0, -h * 0.18); return b; })} material={m.pic} ink={false} shadow={false} />
            {[0, 1, 2].map((i) => (
              <Part key={i} geometry={g(`book-leaf-line|${w}`, () => { const b = new THREE.BoxGeometry(w * 0.66, 0.0004, 0.006); b.translate(w * 0.5, 0, 0); return b; })} material={m.ink} position={[0, 0, h * 0.06 + i * h * 0.1]} ink={false} shadow={false} />
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ worn things ------------------------------------ */

/** A chef's toque, in head space. */
export function ChefHat() {
  const white = lambert("#FBF8F2", { lift: 0.08 });
  const H = P.headR;
  return (
    <group position={[0, H * 0.72, -H * 0.06]} rotation={[-0.12, 0, 0]}>
      <Part geometry={g("toque-band", () => { const c = new THREE.CylinderGeometry(H * 0.92, H * 0.98, H * 0.42, 12, 1); c.translate(0, H * 0.2, 0); return c; })} material={white} />
      <Part geometry={g("toque-puff", () => { const s = new THREE.SphereGeometry(H * 1.12, 12, 8); s.scale(1, 0.72, 1); s.translate(0, H * 0.72, 0); return s; })} material={white} />
    </group>
  );
}

/** A dive mask over her eyes (clear glass, so her eyes show), in head space. */
export function DiveMask() {
  const frame = lambert("#E8B14A");
  const glass = new THREE.MeshLambertMaterial({ color: "#BFE6EE", transparent: true, opacity: 0.35, depthWrite: false });
  const H = P.headR;
  return (
    <group>
      <Part geometry={g("mask-strap", () => { const t = new THREE.TorusGeometry(H * 1.08, 0.008, 4, 24); t.rotateX(Math.PI / 2); t.translate(0, H * 0.02, 0); return t; })} material={frame} />
      <Part geometry={g("mask-frame", () => { const t = new THREE.TorusGeometry(0.045, 0.008, 5, 16); t.scale(1.5, 0.85, 1); t.translate(0, -H * 0.06, H * 0.93); return t; })} material={frame} />
      <mesh geometry={g("mask-glass", () => { const c = new THREE.CircleGeometry(0.045, 16); c.scale(1.5, 0.85, 1); c.translate(0, -H * 0.06, H * 0.94); return c; })} material={glass} name="mask-glass" />
    </group>
  );
}

/** A yellow tank on her back, in chest space. */
export function DiveTank() {
  const tank = lambert("#E8B14A");
  const metal = lambert("#9AA1A3");
  return (
    <group position={[0, 0.07, -0.085]}>
      <Part geometry={g("tank", () => { const c = new THREE.CylinderGeometry(0.034, 0.034, 0.17, 10); c.translate(0, 0, 0); return c; })} material={tank} />
      <Part geometry={g("tank-cap", () => { const s = new THREE.SphereGeometry(0.034, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); s.translate(0, 0.085, 0); return s; })} material={tank} />
      <Part geometry={g("tank-valve", () => { const c = new THREE.CylinderGeometry(0.009, 0.009, 0.03, 6); c.translate(0, 0.125, 0); return c; })} material={metal} ink={false} />
    </group>
  );
}
