"use client";

// Each project world has its own traveller. All are paper: die-cut, printed cards and folded solids, modelled
// facing +x (the direction of travel) and driven by the same RiderMotion the bicycle uses (distance travelled and
// speed), so wheels roll and legs kick in step with the road.

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Card, type CardSpec } from "../pieces";
import { cardGeometry, paperMaterial, printTexture, releasePrint, retainPrint, shade, type PrintFn, type Pt } from "../paper";
import { BicycleRider, barOutline, circle, place, solve, type RiderMotion, type RiderStyle } from "./bicycle";

export type CharacterProps = { motion: MutableRefObject<RiderMotion> };

/** The bicycle rider as a world's character (kept for worlds where a bicycle fits). */
export const bicycle = (style: RiderStyle) =>
  function Bicycle({ motion }: CharacterProps) {
    return <BicycleRider style={style} motion={motion} />;
  };

/* ------------------------------------------------------------------ a thick folded solid ----------------------------- */

const solidGeo = new Map<string, THREE.BufferGeometry>();

/** A side profile extruded to a depth: printed on both faces, its folded band (top, ends) in one paper colour. */
export function Solid({ k, outline, base, band, print, depth, px = 384, position, rotation }: {
  k: string;
  outline: Pt[];
  base: string;
  band: string;
  print?: PrintFn;
  depth: number;
  px?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const geo = useMemo(() => {
    let g = solidGeo.get(k);
    if (!g) solidGeo.set(k, (g = cardGeometry(outline, depth)));
    return g;
    // the key identifies the shape
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  const mats = useMemo(() => {
    return paperMaterial(printTexture(k, outline, base, print, { px }), band, "print");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  useEffect(() => {
    retainPrint(k);
    return () => releasePrint(k);
  }, [k]);
  return <mesh geometry={geo} material={mats} position={position} rotation={rotation} castShadow receiveShadow />;
}

/* ------------------------------------------------------------------ NIO: a small electric car ------------------------ */

const CAR = { len: 1.15, width: 0.44, wheelR: 0.12, axle: 0.34 };

function arch(cx: number, r: number, y: number): Pt[] {
  // over the wheel, rear to front
  return Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI - (i / 8) * Math.PI;
    return [cx + Math.cos(a) * r, y + Math.sin(a) * r] as Pt;
  });
}

/** A low, smooth paper EV (no badge): ivory body, a dark glass band with the driver inside, a light bar front and back. */
export function ElectricCar({ motion, body = "#EFE7D8", trim = "#B8955A", glass = "#34414B" }: CharacterProps & { body?: string; trim?: string; glass?: string }) {
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const chassis = useRef<THREE.Group>(null);
  const { axle, wheelR } = CAR;
  const outline: Pt[] = useMemo(
    () => [
      [-0.56, 0.1],
      ...arch(-axle, wheelR + 0.03, 0.1),
      ...arch(axle, wheelR + 0.03, 0.1),
      [0.56, 0.1], [0.585, 0.17], [0.575, 0.25], [0.5, 0.29], [0.3, 0.32], [0.13, 0.45], [-0.08, 0.475], [-0.22, 0.47], [-0.44, 0.38],
      [-0.56, 0.32], [-0.585, 0.22],
    ],
    [axle, wheelR],
  );
  const wheel: CardSpec = useMemo(
    () => ({
      k: "car-wheel",
      outline: circle(wheelR, 28),
      base: "#2F2A26",
      px: 128,
      print: (p) => {
        p.circle(0, 0, wheelR * 0.66, "#D8D2C6", { lift: 0.4 });
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          p.line([[0, 0], [Math.cos(a) * wheelR * 0.6, Math.sin(a) * wheelR * 0.6]], "#8E877C", 0.018);
        }
        p.circle(0, 0, wheelR * 0.18, trim, { lift: 0.3 });
      },
    }),
    [trim, wheelR],
  );
  useFrame((state) => {
    const m = motion.current;
    const a = -m.travelled / wheelR;
    wheels.current.forEach((w) => w && (w.rotation.z = a));
    // a soft ride: the body floats a hair on its springs while moving
    if (chassis.current) chassis.current.position.y = Math.sin(state.clock.elapsedTime * 13) * 0.004 * Math.min(1, m.speed * 0.5);
  });
  const side: PrintFn = (p) => {
    // glass band with the driver inside, the door seam, a trim line and the light bars
    p.poly([[0.27, 0.325], [0.12, 0.435], [-0.08, 0.455], [-0.21, 0.45], [-0.4, 0.37], [-0.42, 0.33]], glass, { lift: 0.4 });
    p.circle(0.02, 0.37, 0.045, "#E3B99A", { lift: 0.3 });
    p.layer((c) => {
      c.arc(p.X(0.02), p.Y(0.375), 0.05 * p.k, Math.PI * 0.95, Math.PI * 2.05);
      c.closePath();
    }, "#2E2520");
    p.rect(-0.03, 0.31, 0.1, 0.045, shade(body, -0.25), 0.02);
    p.line([[-0.045, 0.33], [-0.045, 0.455]], body, 0.022);
    p.line([[-0.05, 0.12], [-0.05, 0.32]], shade(body, -0.18), 0.008);
    p.line([[-0.5, 0.215], [0.5, 0.215]], trim, 0.014, 0.9);
    p.rect(0.1, 0.27, 0.07, 0.015, shade(body, -0.3), 0.007);
    p.rect(0.5, 0.245, 0.08, 0.022, "#FFF6DC", 0.01, { lift: 0.3 });
    p.rect(-0.585, 0.27, 0.09, 0.025, "#B33A2E", 0.01, { lift: 0.3 });
  };
  const zs = CAR.width / 2 + 0.035;
  return (
    <group>
      <group ref={chassis}>
        <Solid k="car-body" outline={outline} base={body} band={shade(body, -0.05)} print={side} depth={CAR.width} px={512} />
      </group>
      {[[-axle, zs], [axle, zs], [-axle, -zs], [axle, -zs]].map(([x, z], i) => (
        <group key={i} ref={(g) => void (wheels.current[i] = g)} position={[x, wheelR, z]}>
          <Card {...wheel} backPrint thickness={0.07} />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ LA: a skater with a briefcase -------------------- */

export type SkaterStyle = { jacket: string; shirt: string; trousers: string; skin: string; hair: string; shoes: string; deck: string; grip: string; bag: string };

const DECK_Y = 0.11;
const THIGH = 0.28, SHIN = 0.28, UPPER = 0.2, FORE = 0.2;

/**
 * Stands sideways on the board, facing out of the road (+z); the back foot kicks while the board picks up speed and
 * rests on the deck while it glides. The briefcase never leaves the hand.
 */
export function Skater({ motion, style: s }: CharacterProps & { style: SkaterStyle }) {
  const limbs = {
    "thigh-b": useRef<THREE.Group>(null),
    "shin-b": useRef<THREE.Group>(null),
    "shoe-b": useRef<THREE.Group>(null),
    "thigh-f": useRef<THREE.Group>(null),
    "shin-f": useRef<THREE.Group>(null),
    "shoe-f": useRef<THREE.Group>(null),
    "upper-b": useRef<THREE.Group>(null),
    "fore-b": useRef<THREE.Group>(null),
    "upper-f": useRef<THREE.Group>(null),
    "fore-f": useRef<THREE.Group>(null),
  };
  const bag = useRef<THREE.Group>(null);
  const hand = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const k = useRef({ prev: 0, acc: 0, kick: 0 });

  const specs = useMemo(() => {
    const limb = (key: string, len: number, w: number, color: string): CardSpec => ({
      k: `skate-${key}`,
      outline: barOutline(len, w),
      base: color,
      px: 128,
      print: (p) => p.line([[0, w * 0.18], [len, w * 0.18]], shade(color, 0.18), w * 0.16, 0.6),
    });
    const torso: Pt[] = [[-0.12, 0], [0.12, 0], [0.15, 0.3], [0.13, 0.38], [0.05, 0.41], [-0.05, 0.41], [-0.13, 0.38], [-0.15, 0.3]];
    return {
      torso,
      torsoPrint: ((p) => {
        p.poly([[-0.05, 0.41], [0.05, 0.41], [0, 0.26]], s.shirt, { lift: 0.4 });
        p.poly([[-0.018, 0.36], [0.018, 0.36], [0.026, 0.2], [0, 0.17], [-0.026, 0.2]], "#BD8065", { lift: 0.3 }); // tie
        p.line([[0, 0.02], [0, 0.26]], shade(s.jacket, -0.3), 0.01, 0.6);
        p.circle(0.03, 0.12, 0.012, shade(s.jacket, 0.4));
        p.circle(0.03, 0.06, 0.012, shade(s.jacket, 0.4));
      }) as PrintFn,
      face: {
        k: "skate-face",
        outline: circle(0.105, 24),
        base: s.skin,
        px: 192,
        print: (p) => {
          p.layer((c) => {
            c.arc(p.X(0), p.Y(0), 0.112 * p.k, Math.PI * 0.02, Math.PI * 0.98, true);
            c.lineTo(p.X(-0.05), p.Y(0.05));
            c.lineTo(p.X(0.08), p.Y(0.06));
            c.closePath();
          }, s.hair);
          p.circle(-0.037, -0.005, 0.011, "#2F2A26");
          p.circle(0.037, -0.005, 0.011, "#2F2A26");
          p.circle(-0.058, -0.042, 0.016, "#E2A08A", { lift: 0.1 });
          p.circle(0.058, -0.042, 0.016, "#E2A08A", { lift: 0.1 });
          p.layer((c) => c.arc(p.X(0), p.Y(-0.045), 0.025 * p.k, Math.PI * 0.15, Math.PI * 0.85), "transparent");
          p.line([[-0.02, -0.055], [0, -0.062], [0.02, -0.055]], shade(s.skin, -0.4), 0.008);
        },
      } as CardSpec,
      profile: {
        k: "skate-profile",
        outline: circle(0.11, 24),
        base: s.skin,
        px: 192,
        print: (p) => {
          p.layer((c) => {
            c.arc(p.X(0), p.Y(0), 0.115 * p.k, Math.PI * 0.9, Math.PI * 2.1);
            c.lineTo(p.X(-0.02), p.Y(0.03));
            c.closePath();
          }, s.hair);
          p.circle(-0.01, -0.01, 0.024, shade(s.skin, -0.12), { lift: 0.3 });
        },
      } as CardSpec,
      thigh: limb("thigh", THIGH, 0.1, s.trousers),
      shin: limb("shin", SHIN, 0.085, s.trousers),
      upperArm: limb("upper", UPPER, 0.08, s.jacket),
      foreArm: limb("fore", FORE, 0.07, s.jacket),
      shoe: { k: "skate-shoe", outline: [[-0.05, 0], [0.1, 0], [0.1, 0.035], [0.03, 0.06], [-0.05, 0.05]] as Pt[], base: s.shoes, px: 96 } as CardSpec,
      hand: { k: "skate-hand", outline: circle(0.032, 12), base: s.skin, px: 64 } as CardSpec,
      wheel: { k: "skate-wheel", outline: circle(0.042, 16), base: "#F1E6CF", px: 64, print: (p) => p.circle(0, 0, 0.016, "#9A958C") } as CardSpec,
      bag: {
        k: "skate-bag",
        outline: [[-0.13, -0.2], [0.13, -0.2], [0.13, -0.03], [0.045, -0.03], [0.045, 0.0], [-0.045, 0.0], [-0.045, -0.03], [-0.13, -0.03]] as Pt[],
        base: s.bag,
        px: 128,
        print: (p) => {
          p.rect(-0.13, -0.09, 0.26, 0.02, shade(s.bag, -0.25));
          p.rect(-0.02, -0.11, 0.04, 0.04, "#D9B25B", 0.005);
          p.rect(-0.1, -0.035, 0.2, 0.03, "#F7F1E3", 0, { lift: 0.3 }); // papers peeking out
        },
      } as CardSpec,
    };
  }, [s]);

  useFrame((state, dtRaw) => {
    const dt = Math.min(Math.max(dtRaw, 1e-4), 0.05);
    const m = motion.current;
    const t = state.clock.elapsedTime;
    const st = k.current;
    st.acc += ((m.speed - st.prev) / dt - st.acc) * Math.min(1, dt * 8);
    st.prev = m.speed;
    // push while the board speeds up, glide once it's rolling
    const want = m.speed > 0.4 && st.acc > 0.6 ? 1 : 0;
    st.kick += (want - st.kick) * Math.min(1, dt * 6);
    wheels.current.forEach((w) => w && (w.rotation.z = -m.travelled / 0.042));

    const crouch = 0.03 + st.kick * 0.05;
    const hipY = 0.64 - crouch;
    const L = (key: keyof typeof limbs) => limbs[key].current;
    if (upper.current) {
      upper.current.position.y = -crouch;
      upper.current.rotation.z = -0.06 - st.kick * 0.1 + Math.sin(t * 1.7) * 0.015; // lean into the ride
    }
    // front foot planted on the deck; the back foot kicks along the ground in a loop
    const phase = (m.travelled * 2.6) % (Math.PI * 2);
    const kx = -0.2 - st.kick * (0.12 + Math.sin(phase) * 0.14);
    const ky = DECK_Y + 0.01 - st.kick * (DECK_Y + 0.01) * Math.max(0, Math.cos(phase * 0.5) * 0.5 + 0.5);
    const feet = { b: [kx, ky] as Pt, f: [0.18, DECK_Y + 0.01] as Pt };
    const hips = { b: [-0.06, hipY] as Pt, f: [0.06, hipY] as Pt };
    for (const side of ["b", "f"] as const) {
      const knee = solve(hips[side], feet[side], THIGH, SHIN, side === "b" ? -1 : 1);
      place(L(`thigh-${side}`), hips[side], knee);
      place(L(`shin-${side}`), knee, feet[side]);
      L(`shoe-${side}`)?.position.set(feet[side][0] - 0.02, feet[side][1] - 0.012, L(`shoe-${side}`)!.position.z);
    }
    // arms (in the upper body's frame): the front one out for balance, the back one carrying the briefcase
    const sway = Math.sin(t * 2.1) * 0.03;
    const shoulders = { b: [-0.14, 0.97] as Pt, f: [0.14, 0.97] as Pt };
    const hands = { b: [-0.24, 0.6 + sway * 0.3] as Pt, f: [0.38, 0.8 + sway + st.kick * 0.06] as Pt };
    for (const side of ["b", "f"] as const) {
      const elbow = solve(shoulders[side], hands[side], UPPER, FORE, side === "b" ? 1 : -1);
      place(L(`upper-${side}`), shoulders[side], elbow);
      place(L(`fore-${side}`), elbow, hands[side]);
    }
    hand.current?.position.set(hands.b[0], hands.b[1], 0.07);
    if (bag.current) {
      bag.current.position.set(hands.b[0], hands.b[1] - 0.02, 0.09);
      bag.current.rotation.z = Math.sin(t * 2.1 + 0.6) * 0.08 - st.kick * 0.12;
    }
  });

  const deck: Pt[] = [[-0.36, 0.085], [0.36, 0.085], [0.43, 0.125], [0.44, 0.145], [0.41, 0.14], [0.35, 0.108], [-0.35, 0.108], [-0.41, 0.14], [-0.44, 0.145], [-0.43, 0.125]];
  return (
    <group scale={1.05}>
      {/* the board */}
      <Solid
        k={`skate-deck-${s.deck}`}
        outline={deck}
        base={s.deck}
        band={s.grip}
        depth={0.2}
        px={256}
        print={(p) => p.line([[-0.42, 0.13], [-0.35, 0.097], [0.35, 0.097], [0.42, 0.13]], shade(s.deck, -0.25), 0.008)}
      />
      {[-0.27, 0.27].map((x) => (
        <group key={x} position={[x, 0.07, 0]}>
          <Card k="skate-truck" outline={[[-0.04, 0], [0.04, 0], [0.025, 0.02], [-0.025, 0.02]]} base="#9A958C" px={64} thickness={0.16} />
        </group>
      ))}
      {[[-0.27, 0.085], [0.27, 0.085], [-0.27, -0.085], [0.27, -0.085]].map(([x, z], i) => (
        <group key={i} ref={(g) => void (wheels.current[i] = g)} position={[x, 0.042, z]}>
          <Card {...specs.wheel} backPrint thickness={0.035} />
        </group>
      ))}
      {/* legs */}
      <group ref={limbs["thigh-b"]} position={[0, 0, -0.03]}><Card {...specs.thigh} /></group>
      <group ref={limbs["shin-b"]} position={[0, 0, -0.03]}><Card {...specs.shin} /></group>
      <group ref={limbs["shoe-b"]} position={[0, 0, -0.03]}><Card {...specs.shoe} thickness={0.07} /></group>
      <group ref={limbs["thigh-f"]} position={[0, 0, 0.03]}><Card {...specs.thigh} /></group>
      <group ref={limbs["shin-f"]} position={[0, 0, 0.03]}><Card {...specs.shin} /></group>
      <group ref={limbs["shoe-f"]} position={[0, 0, 0.03]}><Card {...specs.shoe} thickness={0.07} /></group>
      {/* the upper body leans and crouches as one */}
      <group ref={upper}>
        <group position={[0, 0.58, 0]}>
          <Solid k={`skate-torso-${s.jacket}`} outline={specs.torso} base={s.jacket} band={shade(s.jacket, -0.12)} print={specs.torsoPrint} depth={0.14} px={256} />
        </group>
        <group position={[0, 1.11, 0]}>
          <Card {...specs.face} thickness={0.02} position={[0, 0, 0.012]} />
          <group rotation={[0, Math.PI / 2, 0]}>
            <Card {...specs.profile} backPrint thickness={0.02} />
          </group>
        </group>
        <group ref={limbs["upper-b"]} position={[0, 0, 0.08]}><Card {...specs.upperArm} /></group>
        <group ref={limbs["fore-b"]} position={[0, 0, 0.08]}><Card {...specs.foreArm} /></group>
        <group ref={limbs["upper-f"]} position={[0, 0, 0.08]}><Card {...specs.upperArm} /></group>
        <group ref={limbs["fore-f"]} position={[0, 0, 0.08]}><Card {...specs.foreArm} /></group>
        <group ref={hand}><Card {...specs.hand} thickness={0.04} /></group>
        <group ref={bag}><Card {...specs.bag} backPrint thickness={0.09} /></group>
      </group>
    </group>
  );
}
