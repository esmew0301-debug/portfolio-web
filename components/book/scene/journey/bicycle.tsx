"use client";

// A paper rider on a paper bicycle. Every part is a die-cut card: printed spoke wheels, a frame of bars, a crank,
// and a rider whose legs follow the pedals (two-bone IK) and whose hands stay on the bars. The head is two crossed
// cards so it reads from the side and from the front. Costume and accessory come from a per-project style.

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Card, type CardSpec } from "../pieces";
import { shade, type Pt } from "../paper";

export type RiderStyle = {
  key: string;
  jacket: string;
  shirt: string;
  trousers: string;
  skin: string;
  hair: string;
  shoes: string;
  frame: string;
  accent: string;
  accessory: "briefcase" | "magazine" | "backpack" | "folder";
};

/** Live motion shared with the journey engine: distance pedalled drives wheels and crank. */
export type RiderMotion = { travelled: number; speed: number };

const R = 0.3; // wheel radius
const REAR: Pt = [-0.44, R];
const FRONT: Pt = [0.44, R];
const BB: Pt = [-0.04, 0.33];
const CRANK = 0.12;
const SEAT: Pt = [-0.2, 0.82];
const HEAD_T: Pt = [0.3, 0.8];
const BAR: Pt = [0.27, 0.98];
const HIP: Pt = [-0.18, 0.88];
const SHOULDER: Pt = [0.06, 1.26];
const THIGH = 0.34, SHIN = 0.34, UPPER = 0.25, FORE = 0.24;

export function barOutline(len: number, w: number): Pt[] {
  const r = w / 2;
  const pts: Pt[] = [];
  for (let i = 0; i <= 6; i++) {
    const a = -Math.PI / 2 - (i / 6) * Math.PI;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI / 2 - (i / 6) * Math.PI;
    pts.push([len + Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts.reverse();
}

export function circle(r: number, n = 36, cx = 0, cy = 0): Pt[] {
  return Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r] as Pt);
}

/** A static bar from a to b. */
export function Bar({ k, a, b, w, color, z = 0, t = 0.03 }: { k: string; a: Pt; b: Pt; w: number; color: string; z?: number; t?: number }) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return (
    <group position={[a[0], a[1], z]} rotation={[0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]}>
      <Card k={`${k}-${len.toFixed(3)}-${w}`} outline={barOutline(len, w)} base={color} px={128} thickness={t} />
    </group>
  );
}

/** Two-bone IK in the bike plane: the joint bends toward `bend` (+1 forward/up, -1 back/down). */
export function solve(a: Pt, b: Pt, l1: number, l2: number, bend: 1 | -1): Pt {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1e-3);
  const phi = Math.atan2(dy, dx);
  const k = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const ang = phi + bend * k;
  return [a[0] + Math.cos(ang) * l1, a[1] + Math.sin(ang) * l1];
}

export function BicycleRider({ style, motion }: { style: RiderStyle; motion: MutableRefObject<RiderMotion> }) {
  const s = style;
  const rear = useRef<THREE.Group>(null);
  const front = useRef<THREE.Group>(null);
  const crank = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  // one ref per moving limb card (near and far side)
  const limbs: Record<string, MutableRefObject<THREE.Group | null>> = {
    "thigh-f": useRef<THREE.Group>(null),
    "shin-f": useRef<THREE.Group>(null),
    "shoe-f": useRef<THREE.Group>(null),
    "upper-f": useRef<THREE.Group>(null),
    "fore-f": useRef<THREE.Group>(null),
    "thigh-n": useRef<THREE.Group>(null),
    "shin-n": useRef<THREE.Group>(null),
    "shoe-n": useRef<THREE.Group>(null),
    "upper-n": useRef<THREE.Group>(null),
    "fore-n": useRef<THREE.Group>(null),
  };

  const specs = useMemo(() => {
    const wheel: CardSpec = {
      k: `wheel-${s.key}`,
      outline: circle(R),
      base: "#2F2A26",
      px: 256,
      print: (p) => {
        p.circle(0, 0, R * 0.86, "#EFE7D6", { lift: 0.5 });
        p.circle(0, 0, R * 0.8, shade(s.frame, 0.55), { lift: 0.2 });
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          p.line([[0, 0], [Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8]], "#6B6058", 0.008);
        }
        p.circle(0, 0, 0.05, s.frame, { lift: 0.4 });
        p.circle(0, 0, 0.018, "#2F2A26");
      },
    };
    const limb = (k: string, len: number, w: number, color: string): CardSpec => ({
      k: `${k}-${s.key}`,
      outline: barOutline(len, w),
      base: color,
      px: 128,
      print: (p) => p.line([[0, w * 0.18], [len, w * 0.18]], shade(color, 0.18), w * 0.18, 0.7),
    });
    // torso: from the hip, leaning forward to the shoulder (outline in bike coords, relative to the hip)
    const torso: Pt[] = [
      [-0.12, -0.04], [0.11, -0.06], [0.33, 0.33], [0.3, 0.42], [0.18, 0.45], [0.04, 0.42], [-0.12, 0.08],
    ];
    const torsoSpec: CardSpec = {
      k: `torso-${s.key}`,
      outline: torso,
      base: s.jacket,
      px: 256,
      print: (p) => {
        p.poly([[0.17, 0.43], [0.29, 0.4], [0.2, 0.22]], s.shirt, { lift: 0.4 }); // collar and shirt
        p.line([[0.05, 0.08], [0.22, 0.36]], shade(s.jacket, -0.3), 0.012, 0.7); // jacket seam
        p.circle(0.13, 0.15, 0.014, shade(s.jacket, 0.4));
        p.circle(0.17, 0.22, 0.014, shade(s.jacket, 0.4));
        if (s.accessory !== "backpack") p.line([[0.3, 0.38], [-0.06, 0.0]], s.accent, 0.03, 0.9); // bag strap
      },
    };
    const chest: CardSpec = {
      k: `chest-${s.key}`,
      outline: [[-0.1, 0], [0.1, 0], [0.11, 0.3], [-0.11, 0.3]],
      base: s.jacket,
      px: 128,
      print: (p) => {
        p.poly([[-0.05, 0.3], [0.05, 0.3], [0, 0.18]], s.shirt, { lift: 0.4 });
        p.line([[0, 0.02], [0, 0.18]], shade(s.jacket, -0.3), 0.01);
      },
    };
    const profile: CardSpec = {
      k: `head-side-${s.key}`,
      outline: circle(0.125, 24),
      base: s.skin,
      px: 192,
      print: (p) => {
        // hair cap and a low bun at the back; an eye and an ear
        p.layer((c) => {
          c.arc(p.X(0), p.Y(0), 0.13 * p.k, Math.PI * 0.95, Math.PI * 2.12);
          c.lineTo(p.X(-0.02), p.Y(0.02));
          c.closePath();
        }, s.hair);
        p.circle(-0.12, -0.03, 0.055, s.hair, { lift: 0.5 });
        p.circle(-0.02, -0.01, 0.028, shade(s.skin, -0.12), { lift: 0.3 });
        p.circle(0.075, 0.0, 0.013, "#2F2A26");
        p.line([[0.06, -0.06], [0.09, -0.065]], shade(s.skin, -0.35), 0.008);
      },
    };
    const face: CardSpec = {
      k: `head-front-${s.key}`,
      outline: circle(0.115, 24),
      base: s.skin,
      px: 192,
      print: (p) => {
        p.layer((c) => {
          c.arc(p.X(0), p.Y(0), 0.12 * p.k, Math.PI * 0.05, Math.PI * 0.95, true);
          c.lineTo(p.X(-0.06), p.Y(0.06));
          c.lineTo(p.X(0.07), p.Y(0.07));
          c.closePath();
        }, s.hair);
        p.circle(-0.04, -0.005, 0.012, "#2F2A26");
        p.circle(0.04, -0.005, 0.012, "#2F2A26");
        p.circle(-0.06, -0.045, 0.018, "#E2A08A", { lift: 0.1 });
        p.circle(0.06, -0.045, 0.018, "#E2A08A", { lift: 0.1 });
        p.line([[-0.02, -0.06], [0.02, -0.06]], shade(s.skin, -0.35), 0.008);
      },
    };
    return {
      wheel,
      torsoSpec,
      chest,
      profile,
      face,
      thigh: limb("thigh", THIGH, 0.11, s.trousers),
      shin: limb("shin", SHIN, 0.09, s.trousers),
      upper: limb("upper", UPPER, 0.085, s.jacket),
      fore: limb("fore", FORE, 0.075, s.jacket),
      shoe: { k: `shoe-${s.key}`, outline: [[-0.04, -0.03], [0.1, -0.03], [0.1, 0.0], [0.04, 0.04], [-0.04, 0.03]] as Pt[], base: s.shoes, px: 96 },
      hand: { k: `hand-${s.key}`, outline: circle(0.035, 12), base: s.skin, px: 64 },
    };
  }, [s]);

  useFrame(() => {
    const m = motion.current;
    const wheelAngle = -m.travelled / R;
    if (rear.current) rear.current.rotation.z = wheelAngle;
    if (front.current) front.current.rotation.z = wheelAngle;
    const theta = -m.travelled / 0.36;
    if (crank.current) crank.current.rotation.z = theta;
    // a small bob with the pedal stroke while moving
    if (body.current) body.current.position.y = Math.abs(Math.sin(theta)) * 0.012 * Math.min(1, m.speed * 0.6);
    const L = (k: string) => limbs[k].current;
    for (const [side, off] of [["n", 0], ["f", Math.PI]] as const) {
      const foot: Pt = [BB[0] + Math.cos(theta + off) * CRANK, BB[1] + Math.sin(theta + off) * CRANK];
      const knee = solve(HIP, foot, THIGH, SHIN, 1);
      place(L(`thigh-${side}`), HIP, knee);
      place(L(`shin-${side}`), knee, foot);
      L(`shoe-${side}`)?.position.set(foot[0], foot[1], L(`shoe-${side}`)!.position.z);
    }
    for (const side of ["n", "f"]) {
      const elbow = solve(SHOULDER, BAR, UPPER, FORE, -1);
      place(L(`upper-${side}`), SHOULDER, elbow);
      place(L(`fore-${side}`), elbow, BAR);
    }
  });

  const zn = 0.11, zf = -0.11;
  return (
    <group scale={0.9}>
      {/* wheels */}
      <group ref={rear} position={[REAR[0], REAR[1], 0]}>
        <Card {...specs.wheel} backPrint thickness={0.025} />
      </group>
      <group ref={front} position={[FRONT[0], FRONT[1], 0]}>
        <Card {...specs.wheel} backPrint thickness={0.025} />
      </group>
      {/* frame */}
      <Bar k={`chain-${s.key}`} a={REAR} b={BB} w={0.035} color={s.frame} />
      <Bar k={`seatstay-${s.key}`} a={REAR} b={[SEAT[0] + 0.03, SEAT[1] - 0.12]} w={0.03} color={s.frame} />
      <Bar k={`seattube-${s.key}`} a={BB} b={SEAT} w={0.04} color={s.frame} />
      <Bar k={`down-${s.key}`} a={BB} b={[HEAD_T[0] - 0.02, HEAD_T[1] - 0.12]} w={0.045} color={s.frame} />
      <Bar k={`top-${s.key}`} a={[SEAT[0] + 0.02, SEAT[1] - 0.06]} b={HEAD_T} w={0.038} color={s.frame} />
      <Bar k={`fork-${s.key}`} a={HEAD_T} b={FRONT} w={0.035} color={shade(s.frame, -0.2)} />
      <Bar k={`stem-${s.key}`} a={HEAD_T} b={BAR} w={0.035} color="#3A332D" />
      <Bar k={`rack-${s.key}`} a={[REAR[0] - 0.08, 0.62]} b={[SEAT[0] - 0.02, 0.62]} w={0.03} color="#3A332D" />
      {/* seat and handlebar grips (the handlebar crosses the frame, so it's a card turned side-on) */}
      <group position={[SEAT[0], SEAT[1], 0]}>
        <Card k={`saddle-${s.key}`} outline={[[-0.09, 0], [0.08, 0.0], [0.06, 0.035], [-0.09, 0.045]]} base="#3A332D" px={64} thickness={0.07} />
      </group>
      <group position={[BAR[0], BAR[1], 0]} rotation={[0, Math.PI / 2, 0]}>
        <Bar k={`handle-${s.key}`} a={[-0.17, 0]} b={[0.17, 0]} w={0.03} color="#3A332D" />
      </group>
      {/* crank */}
      <group ref={crank} position={[BB[0], BB[1], 0]}>
        <Card k={`ring-${s.key}`} outline={circle(0.07, 16)} base="#5A524B" px={64} thickness={0.02} />
        <Bar k={`crank-${s.key}`} a={[0, 0]} b={[CRANK, 0]} w={0.03} color="#3A332D" z={0.05} />
        <Bar k={`crank-${s.key}`} a={[0, 0]} b={[-CRANK, 0]} w={0.03} color="#3A332D" z={-0.05} />
      </group>

      {/* accessory on the rack */}
      <Accessory s={s} />

      {/* rider */}
      <group ref={body}>
        {/* far side limbs first */}
        <group ref={limbs["thigh-f"]} position={[0, 0, zf]}><Card {...specs.thigh} /></group>
        <group ref={limbs["shin-f"]} position={[0, 0, zf]}><Card {...specs.shin} /></group>
        <group ref={limbs["shoe-f"]} position={[0, 0, zf - 0.01]}><Card {...specs.shoe} thickness={0.06} /></group>
        <group ref={limbs["upper-f"]} position={[0, 0, zf - 0.02]}><Card {...specs.upper} /></group>
        <group ref={limbs["fore-f"]} position={[0, 0, zf - 0.02]}><Card {...specs.fore} /></group>
        <group position={[BAR[0], BAR[1], zf - 0.02]}><Card {...specs.hand} thickness={0.04} /></group>
        {/* torso: two side cards and a chest card give it volume */}
        <group position={[HIP[0], HIP[1], 0.085]}><Card {...specs.torsoSpec} /></group>
        <group position={[HIP[0], HIP[1], -0.085]}><Card {...specs.torsoSpec} backPrint /></group>
        <group position={[HIP[0] + 0.17, HIP[1] + 0.1, 0]} rotation={[0, 0, -0.55]}>
          <group rotation={[0, Math.PI / 2, 0]}>
            <Card {...specs.chest} backPrint />
          </group>
        </group>
        {/* head: crossed profile and face */}
        <group position={[SHOULDER[0] + 0.1, SHOULDER[1] + 0.17, 0]}>
          <Card {...specs.profile} backPrint thickness={0.02} />
          <group rotation={[0, Math.PI / 2, 0]}>
            <Card {...specs.face} thickness={0.02} />
          </group>
        </group>
        {/* near side limbs */}
        <group ref={limbs["thigh-n"]} position={[0, 0, zn]}><Card {...specs.thigh} /></group>
        <group ref={limbs["shin-n"]} position={[0, 0, zn]}><Card {...specs.shin} /></group>
        <group ref={limbs["shoe-n"]} position={[0, 0, zn + 0.01]}><Card {...specs.shoe} thickness={0.06} /></group>
        <group ref={limbs["upper-n"]} position={[0, 0, zn + 0.03]}><Card {...specs.upper} /></group>
        <group ref={limbs["fore-n"]} position={[0, 0, zn + 0.03]}><Card {...specs.fore} /></group>
        <group position={[BAR[0], BAR[1], zn + 0.03]}><Card {...specs.hand} thickness={0.04} /></group>
      </group>
    </group>
  );
}

export function place(g: THREE.Group | null | undefined, a: Pt, b: Pt) {
  if (!g) return;
  g.position.x = a[0];
  g.position.y = a[1];
  g.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
}

/** What the rider carries: it says what this project is about. */
function Accessory({ s }: { s: RiderStyle }) {
  const y = 0.635;
  if (s.accessory === "briefcase")
    return (
      <group position={[-0.5, y, 0]}>
        {/* papers sticking out of a document case */}
        <Card k={`papers-${s.key}`} outline={[[-0.12, 0], [0.1, 0], [0.11, 0.26], [-0.1, 0.27]]} base="#F7F1E3"
          print={(p) => [0.1, 0.15, 0.2].forEach((yy) => p.line([[-0.07, yy], [0.06, yy]], "#B8AC98", 0.01))} px={96} thickness={0.06} />
        <Card k={`case-${s.key}`} outline={[[-0.17, 0], [0.17, 0], [0.17, 0.2], [0.06, 0.2], [0.06, 0.24], [-0.06, 0.24], [-0.06, 0.2], [-0.17, 0.2]]}
          base={s.accent} print={(p) => { p.rect(-0.17, 0.12, 0.34, 0.025, shade(s.accent, -0.25)); p.rect(-0.025, 0.1, 0.05, 0.05, "#D9B25B", 0.005); }}
          px={128} thickness={0.16} />
      </group>
    );
  if (s.accessory === "magazine")
    return (
      <group position={[-0.5, y, 0]}>
        <Card k={`mag-${s.key}`} outline={[[-0.15, 0], [0.15, 0], [0.15, 0.22], [-0.15, 0.22]]} base={s.accent}
          print={(p) => { p.rect(-0.12, 0.13, 0.24, 0.06, "#F7F1E3"); p.circle(0, 0.07, 0.04, "#F7F1E3"); }} px={128} thickness={0.12} />
      </group>
    );
  if (s.accessory === "folder")
    return (
      <group position={[-0.5, y, 0]}>
        <Card k={`folder-${s.key}`} outline={[[-0.16, 0], [0.16, 0], [0.16, 0.2], [-0.02, 0.2], [-0.05, 0.23], [-0.16, 0.23]]} base={s.accent} px={128} thickness={0.1} />
      </group>
    );
  return (
    <group position={[HIP[0] - 0.12, HIP[1] + 0.1, 0]}>
      <Card k={`pack-${s.key}`} outline={[[-0.1, 0], [0.08, 0], [0.1, 0.26], [0, 0.32], [-0.1, 0.27]]} base={s.accent}
        print={(p) => p.rect(-0.07, 0.04, 0.14, 0.09, shade(s.accent, -0.2), 0.02)} px={128} thickness={0.2} />
    </group>
  );
}
