"use client";

// Esme, as a folded-paper figurine: ONE jointed model, reused in every world.
//
// Reference: Esme's own photograph (2026-12-30): dark-brown, shoulder-length hair parted in the middle with lighter
// brown ends, sunglasses pushed up on her head, small gold earrings, a fine necklace, a white cami under an open black
// cardigan, a black belt and white jeans. The face is a friendly closed smile with defined, winged eyes.
//
// How it is built
//   - Every part is a low-poly, flat-shaded solid in matte paper colours, so it sits in the papercraft worlds without
//     looking like a photo or a game asset. Geometry and materials are built once and shared by every instance.
//   - The face and the outfit's prints are small canvas textures (also shared), so features stay crisp at any size.
//   - The rig is a plain hierarchy of joints (pelvis → spine → chest → neck → head; shoulders → elbows → wrists; hips →
//     knees → ankles). An action is a function of time that writes joint angles; `useFrame` applies them. Every action
//     is periodic, so loops never jump.
//   - Height is in scene units (an adult in these worlds is ~1.8: the Tequila bartender is 1.9), set per scene.
//
// Joint angle conventions (the figure faces +z):
//   rx < 0 swings a limb forward (shoulder, hip); a knee bends with rx > 0; an elbow bends with rx < 0.
//   Her left side is +x. Raising the left arm sideways is rz > 0; the right arm, rz < 0.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------ proportions (height 1) -------------------------- */

// A miniature-figurine build: about five heads tall, so the face reads from the book's camera.
const P = {
  headR: 0.1,
  neck: 0.022,
  chest: 0.15, // chest segment, waist → shoulders
  spine: 0.05,
  hipY: 0.44, // pelvis pivot above the soles
  shoulderX: 0.1,
  hipX: 0.05,
  upperArm: 0.14,
  foreArm: 0.12,
  hand: 0.045,
  thigh: 0.2,
  shin: 0.21,
  ankle: 0.035,
};
/** Soles to the crown of the hair, in model units: `height` scales this to scene units. */
const TOTAL = P.hipY + 0.02 + P.spine + P.chest + P.neck + P.headR * 0.92 + P.headR * 1.07;

/* ------------------------------------------------------------------ palette ------------------------------------------ */

export const ESME = {
  skin: "#F0CDB4",
  skinShade: "#E2B396",
  hair: "#2A1D17",
  hairEnd: "#6A4532",
  lip: "#C9706E",
  blush: "#EFA79A",
  eye: "#22191A",
  brow: "#3A2A22",
  gold: "#D7B56D",
  shades: "#2A2024",
};

export type Outfit = "casual" | "chef" | "diver";

type OutfitSpec = {
  top: string; // under-layer at the chest
  layer: string; // cardigan / jacket / wetsuit body
  sleeve: string;
  legs: string;
  belt: string;
  shoe: string;
  /** The front of the torso: a strip of `top` shows where the layer is open. 0 = closed. */
  openFront: number;
  apron?: string;
};

const OUTFITS: Record<Outfit, OutfitSpec> = {
  casual: { top: "#FBF8F2", layer: "#1F1D22", sleeve: "#1F1D22", legs: "#F4F1EA", belt: "#18161A", shoe: "#2B2627", openFront: 0.1 },
  chef: { top: "#FBF8F2", layer: "#1F1D22", sleeve: "#FBF8F2", legs: "#F4F1EA", belt: "#18161A", shoe: "#2B2627", openFront: 0.1, apron: "#7F9467" },
  diver: { top: "#2E6F86", layer: "#1C3B4A", sleeve: "#1C3B4A", legs: "#1C3B4A", belt: "#E8B14A", shoe: "#E8B14A", openFront: 0 },
};

/* ------------------------------------------------------------------ shared geometry and materials ------------------- */

const geo = new Map<string, THREE.BufferGeometry>();
function g(key: string, make: () => THREE.BufferGeometry) {
  let x = geo.get(key);
  if (!x) geo.set(key, (x = make()));
  return x;
}
const mats = new Map<string, THREE.Material>();
function lambert(color: string, opts: { map?: THREE.Texture; key?: string; alpha?: boolean; side?: THREE.Side; smooth?: boolean } = {}) {
  const key = `${opts.key ?? color}|${opts.side ?? 0}|${opts.alpha ? 1 : 0}|${opts.smooth ? 1 : 0}`;
  let m = mats.get(key);
  if (!m) {
    m = new THREE.MeshLambertMaterial({
      color: opts.map ? "#ffffff" : color,
      map: opts.map,
      flatShading: !opts.smooth,
      alphaTest: opts.alpha ? 0.5 : 0,
      transparent: false,
      side: opts.side ?? THREE.FrontSide,
    });
    mats.set(key, m);
  }
  return m;
}

/** A tapered limb segment hanging down from its joint (length `len`), seven-sided like a rolled paper tube. */
const limb = (rTop: number, rBot: number, len: number, sides = 7) =>
  g(`limb|${rTop}|${rBot}|${len}|${sides}`, () => {
    const c = new THREE.CylinderGeometry(rTop, rBot, len, sides, 1);
    c.translate(0, -len / 2, 0);
    return c;
  });

/* ------------------------------------------------------------------ textures (canvas) -------------------------------- */

const tex = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  let t = tex.get(key);
  if (!t && typeof document !== "undefined") {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const c = cv.getContext("2d")!;
    paint(c);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    tex.set(key, t);
  }
  return t;
}

// The head is a low-poly sphere with an equirectangular face print. On a 1024 × 512 canvas one radian is 163 px both
// ways; the face looks down +z, which is u = 0.25 (x = 256), and the equator is y = 256.
const FX = 256;
const R2P = 1024 / (Math.PI * 2);
const fy = (theta: number) => (theta / Math.PI) * 512;
const fx = (phi: number) => FX + phi * R2P;

function paintFace(c: CanvasRenderingContext2D, blink: boolean) {
  c.fillStyle = ESME.skin;
  c.fillRect(0, 0, 1024, 512);
  // blush and the little gold sticker she wears on her cheek
  for (const s of [-1, 1]) {
    const grd = c.createRadialGradient(fx(s * 0.42), fy(1.86), 2, fx(s * 0.42), fy(1.86), 26);
    grd.addColorStop(0, "rgba(239,167,154,0.75)");
    grd.addColorStop(1, "rgba(239,167,154,0)");
    c.fillStyle = grd;
    c.fillRect(fx(s * 0.42) - 30, fy(1.86) - 30, 60, 60);
  }
  c.fillStyle = ESME.gold;
  c.beginPath();
  c.arc(fx(0.3), fy(1.84), 3.2, 0, Math.PI * 2);
  c.fill();
  // brows: thin, softly arched
  c.strokeStyle = ESME.brow;
  c.lineCap = "round";
  c.lineWidth = 4;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(fx(s * 0.12), fy(1.4));
    c.quadraticCurveTo(fx(s * 0.26), fy(1.34), fx(s * 0.42), fy(1.42));
    c.stroke();
  }
  // eyes: almond, with a short wing of liner and a catch-light; closed: a soft downward arc
  for (const s of [-1, 1]) {
    const cx = fx(s * 0.27);
    const cy = fy(1.6);
    if (blink) {
      c.strokeStyle = ESME.eye;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(cx - 18, cy);
      c.quadraticCurveTo(cx, cy + 8, cx + 18, cy);
      c.stroke();
    } else {
      c.fillStyle = "#FFFDF9";
      c.beginPath();
      c.ellipse(cx, cy, 21, 13, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = ESME.eye;
      c.beginPath();
      c.ellipse(cx + s * 1, cy + 1, 12, 13, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(cx - 3, cy - 4, 3.2, 0, Math.PI * 2);
      c.fill();
      // upper lid line and wing
      c.strokeStyle = ESME.eye;
      c.lineWidth = 4.5;
      c.beginPath();
      c.moveTo(cx - s * 22, cy + 1);
      c.quadraticCurveTo(cx, cy - 17, cx + s * 22, cy - 3);
      c.lineTo(cx + s * 31, cy - 9);
      c.stroke();
    }
  }
  // nose: a hint of shadow
  c.strokeStyle = "rgba(170,110,90,0.55)";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(fx(-0.03), fy(1.86));
  c.quadraticCurveTo(fx(0), fy(1.89), fx(0.03), fy(1.86));
  c.stroke();
  // a closed, warm smile
  c.fillStyle = ESME.lip;
  c.beginPath();
  c.moveTo(fx(-0.15), fy(2.0));
  c.quadraticCurveTo(fx(0), fy(2.0), fx(0.15), fy(2.0));
  c.quadraticCurveTo(fx(0), fy(2.16), fx(-0.15), fy(2.0));
  c.fill();
  c.strokeStyle = "#9C4B4B";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(fx(-0.17), fy(1.98));
  c.quadraticCurveTo(fx(0), fy(2.08), fx(0.17), fy(1.98));
  c.stroke();
}

/** The torso print: the layer all round, the top showing through where the layer is open at the front. */
function paintTorso(c: CanvasRenderingContext2D, o: OutfitSpec, necklace: boolean) {
  c.fillStyle = o.layer;
  c.fillRect(0, 0, 256, 128);
  if (o.openFront > 0) {
    const w = o.openFront * 256;
    c.fillStyle = o.top;
    c.fillRect(0, 0, w, 128);
    c.fillRect(256 - w, 0, w, 128);
    // cardigan buttons along both edges
    c.fillStyle = "#C9C3BA";
    for (let i = 0; i < 4; i++) for (const x of [w + 3, 256 - w - 3]) c.fillRect(x - 1.5, 26 + i * 26, 3, 3);
    if (necklace) {
      c.strokeStyle = ESME.gold;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(256 - w + 6, 2);
      c.quadraticCurveTo(256 - 2, 34, 256, 34);
      c.stroke();
      c.beginPath();
      c.moveTo(w - 6, 2);
      c.quadraticCurveTo(2, 34, 0, 34);
      c.stroke();
    }
  }
}

/* ------------------------------------------------------------------ the rig ----------------------------------------- */

export const JOINTS = [
  "pelvis",
  "spine",
  "chest",
  "neck",
  "head",
  "shL",
  "elL",
  "haL",
  "shR",
  "elR",
  "haR",
  "hipL",
  "knL",
  "anL",
  "hipR",
  "knR",
  "anR",
] as const;
export type Joint = (typeof JOINTS)[number];

/** A pose: joint angles (radians, xyz) plus the root's offset and turn. Missing joints rest at zero. */
export type Pose = {
  j: Partial<Record<Joint, [number, number, number]>>;
  root?: { x?: number; y?: number; z?: number; ry?: number; rz?: number; rx?: number };
  blink?: boolean;
};

/** An action: the pose at time t (seconds). Must be periodic so the loop never jumps. */
export type Action = (t: number) => Pose;

type Props = {
  /** Height in scene units (an adult in these worlds is ~1.8). */
  height?: number;
  outfit?: Outfit;
  action: Action;
  /** Phase offset in seconds, so two figures never move in step. */
  phase?: number;
  /** Things held in the hands; each is placed at the palm (y down the hand, z forward). */
  left?: ReactNode;
  right?: ReactNode;
  /** Extra pieces on the head (a chef's hat, a dive mask), in head space (origin at the head's centre). */
  hat?: ReactNode;
  /** The sunglasses pushed up on her head (off by default: at book scale they read as two buns). */
  shades?: boolean;
};

const ZERO: [number, number, number] = [0, 0, 0];

export function Avatar({ height = 1.8, outfit = "casual", action, phase = 0, left, right, hat, shades = false }: Props) {
  const o = OUTFITS[outfit];
  const rig = useRef<THREE.Group>(null);
  // the joints, found by name once the rig is mounted (refs can't be read while rendering)
  const found = useRef<{ joints: Partial<Record<Joint, THREE.Object3D>>; root?: THREE.Object3D; head?: THREE.Mesh } | null>(null);
  const set = (k: Joint) => `j-${k}`;

  const faceOpen = useMemo(() => canvasTex("face-open", 1024, 512, (c) => paintFace(c, false)), []);
  const faceShut = useMemo(() => canvasTex("face-shut", 1024, 512, (c) => paintFace(c, true)), []);
  const torsoMap = useMemo(() => canvasTex(`torso-${outfit}`, 256, 128, (c) => paintTorso(c, o, outfit === "casual")), [o, outfit]);
  const m = useMemo(
    () => ({
      skin: lambert(ESME.skin),
      hair: lambert(ESME.hair),
      hairEnd: lambert(ESME.hairEnd),
      faceOpen: lambert("face-open", { map: faceOpen, key: "face-open", smooth: true }),
      faceShut: lambert("face-shut", { map: faceShut, key: "face-shut", smooth: true }),
      torso: lambert(`torso-${outfit}`, { map: torsoMap, key: `torso-${outfit}` }),
      top: lambert(o.top),
      layer: lambert(o.layer),
      sleeve: lambert(o.sleeve),
      legs: lambert(o.legs),
      belt: lambert(o.belt),
      shoe: lambert(o.shoe),
      gold: lambert(ESME.gold),
      shades: lambert(ESME.shades),
      apron: o.apron ? lambert(o.apron) : null,
    }),
    [faceOpen, faceShut, torsoMap, o, outfit],
  );

  useFrame((state) => {
    if (!rig.current) return;
    if (!found.current) {
      const joints: Partial<Record<Joint, THREE.Object3D>> = {};
      for (const k of JOINTS) joints[k] = rig.current.getObjectByName(`j-${k}`);
      found.current = { joints, root: rig.current.getObjectByName("root"), head: rig.current.getObjectByName("head") as THREE.Mesh };
    }
    const { joints, root, head } = found.current;
    const t = state.clock.elapsedTime + phase;
    const pose = action(t);
    for (const k of JOINTS) {
      const grp = joints[k];
      if (!grp) continue;
      const a = pose.j[k] ?? ZERO;
      grp.rotation.set(a[0], a[1], a[2]);
    }
    const r = root;
    if (r) {
      const q = pose.root ?? {};
      r.position.set(((q.x ?? 0) * TOTAL) / height, ((q.y ?? 0) * TOTAL) / height, ((q.z ?? 0) * TOTAL) / height);
      r.rotation.set(q.rx ?? 0, q.ry ?? 0, q.rz ?? 0);
    }
    if (head) head.material = pose.blink ? m.faceShut : m.faceOpen;
  });

  const H = P.headR;
  const arm = (side: 1 | -1) => {
    const L = side > 0;
    return (
      <group name={set(L ? "shL" : "shR")} position={[side * P.shoulderX, P.chest - 0.012, 0]}>
        {/* shoulder cap and upper sleeve */}
        <mesh geometry={g("shoulder", () => new THREE.IcosahedronGeometry(0.036, 0))} material={m.sleeve} castShadow />
        <mesh geometry={limb(0.033, 0.028, P.upperArm)} material={m.sleeve} castShadow />
        <group name={set(L ? "elL" : "elR")} position={[0, -P.upperArm, 0]}>
          <mesh geometry={limb(0.028, 0.024, P.foreArm)} material={m.sleeve} castShadow />
          {/* a cuff of skin at the wrist, then the hand */}
          <group name={set(L ? "haL" : "haR")} position={[0, -P.foreArm, 0]}>
            <mesh geometry={g("hand", () => { const h = new THREE.IcosahedronGeometry(0.024, 1); h.scale(0.8, 1.15, 0.6); h.translate(0, -0.022, 0); return h; })} material={m.skin} castShadow />
            <group position={[0, -0.03, 0.01]}>{L ? left : right}</group>
          </group>
        </group>
      </group>
    );
  };
  const leg = (side: 1 | -1) => {
    const L = side > 0;
    return (
      <group name={set(L ? "hipL" : "hipR")} position={[side * P.hipX, -0.02, 0]}>
        <mesh geometry={limb(0.05, 0.042, P.thigh)} material={m.legs} castShadow />
        <group name={set(L ? "knL" : "knR")} position={[0, -P.thigh, 0]}>
          <mesh geometry={limb(0.042, 0.04, P.shin - P.ankle)} material={m.legs} castShadow />
          <group name={set(L ? "anL" : "anR")} position={[0, -(P.shin - P.ankle), 0]}>
            <mesh geometry={g("foot", () => { const f = new THREE.BoxGeometry(0.056, P.ankle, 0.1, 1, 1, 1); f.translate(0, -P.ankle / 2, 0.022); return f; })} material={m.shoe} castShadow />
          </group>
        </group>
      </group>
    );
  };

  return (
    <group ref={rig} scale={height / TOTAL}>
      <group name="root">
        <group name={set("pelvis")} position={[0, P.hipY, 0]}>
          {/* hips: white jeans, black belt */}
          <mesh geometry={g("hips", () => { const c = new THREE.CylinderGeometry(0.084, 0.092, 0.08, 8); c.translate(0, -0.032, 0); c.scale(1, 1, 0.72); return c; })} material={m.legs} castShadow />
          <mesh geometry={g("belt", () => { const c = new THREE.CylinderGeometry(0.086, 0.086, 0.016, 8); c.translate(0, 0.012, 0); c.scale(1, 1, 0.74); return c; })} material={m.belt} castShadow />
          {leg(1)}
          {leg(-1)}
          <group name={set("spine")} position={[0, 0.02, 0]}>
            <group name={set("chest")} position={[0, P.spine, 0]}>
              {/* torso: the print carries the open cardigan over the white top */}
              <mesh geometry={g("torso", () => { const c = new THREE.CylinderGeometry(0.1, 0.08, P.chest + P.spine, 8); c.translate(0, (P.chest - P.spine) / 2, 0); c.scale(1, 1, 0.66); return c; })} material={m.torso} castShadow />
              {/* the cardigan's hem falls past the waist, open at the front */}
              {outfit !== "diver" && (
                <mesh geometry={g("hem", () => { const c = new THREE.CylinderGeometry(0.084, 0.098, 0.1, 8, 1, true, Math.PI * 0.18, Math.PI * 1.64); c.translate(0, -P.spine - 0.04, 0); c.scale(1, 1, 0.76); return c; })} material={lambert(o.layer, { side: THREE.DoubleSide })} castShadow />
              )}
              {m.apron && (
                <mesh geometry={g("apron", () => { const b = new THREE.BoxGeometry(0.12, 0.27, 0.008); b.translate(0, -0.03, 0.062); return b; })} material={m.apron} castShadow />
              )}
              {arm(1)}
              {arm(-1)}
              <group name={set("neck")} position={[0, P.chest, 0]}>
                <mesh geometry={g("neck", () => { const c = new THREE.CylinderGeometry(0.026, 0.03, P.neck + 0.02, 7); c.translate(0, P.neck / 2, 0); return c; })} material={m.skin} />
                {outfit === "casual" && <mesh geometry={g("pendant", () => new THREE.OctahedronGeometry(0.006, 0))} material={m.gold} position={[0, -0.045, 0.06]} />}
                <group name={set("head")} position={[0, P.neck + H * 0.92, 0]}>
                  <mesh name="head" geometry={g("head", () => { const s = new THREE.SphereGeometry(H, 24, 18); s.scale(0.94, 1.0, 0.92); return s; })} material={m.faceOpen} castShadow />
                  {/* ears, with small gold earrings */}
                  {[1, -1].map((s) => (
                    <group key={s} position={[s * H * 0.88, -0.03, -0.01]}>
                      <mesh geometry={g("ear", () => { const e = new THREE.IcosahedronGeometry(0.015, 1); e.scale(0.45, 1, 0.75); return e; })} material={m.skin} />
                      <mesh geometry={g("earring", () => new THREE.IcosahedronGeometry(0.0055, 0))} material={m.gold} position={[s * 0.004, -0.016, 0.004]} />
                    </group>
                  ))}
                  <Hair m={m} />
                  {shades && <Shades m={m} />}
                  {hat}
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );

}

/* ------------------------------------------------------------------ hair and sunglasses ----------------------------- */

// The hair cap is a sphere shell printed with the hair, the face cut out of it: a centre part, a high hairline at the
// part that sweeps down to the temples, the ears left clear. Canvas 512 × 256 spans phi 0…2π and theta 0…CAP.
const CAP = Math.PI * 0.62;
function paintCap(c: CanvasRenderingContext2D) {
  const X = (phi: number) => (phi / (Math.PI * 2)) * 512;
  const Y = (theta: number) => (theta / CAP) * 256;
  c.fillStyle = ESME.hair;
  c.fillRect(0, 0, 512, 256);
  // the face opening: the hairline as a function of the angle from the front
  const line = (d: number) => {
    const a = Math.abs(d);
    if (a < 0.9) return 0.74 + 1.0 * Math.pow(a / 0.9, 1.4); // forehead: high at the part, sweeping down past the temples
    if (a < 1.45) return 1.95; // beside the face: hair falls over the ears
    return CAP + 0.1; // the back: all hair
  };
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  c.moveTo(X(Math.PI / 2 - 1.45), 256);
  for (let i = 0; i <= 60; i++) {
    const d = -1.45 + (i / 60) * 2.9;
    c.lineTo(X(Math.PI / 2 + d), Y(line(d)));
  }
  c.lineTo(X(Math.PI / 2 + 1.45), 256);
  c.closePath();
  c.fill();
  c.globalCompositeOperation = "source-over";
  // the part: a fine, lighter line from the crown to the hairline, and a sheen either side of it
  c.strokeStyle = "#7A5A48";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(X(Math.PI / 2), Y(0.18));
  c.lineTo(X(Math.PI / 2), Y(0.74));
  c.stroke();
  c.strokeStyle = "rgba(120,86,66,0.35)";
  c.lineWidth = 3;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(X(Math.PI / 2 + s * 0.12), Y(0.3));
    c.quadraticCurveTo(X(Math.PI / 2 + s * 0.5), Y(0.6), X(Math.PI / 2 + s * 0.85), Y(1.2));
    c.stroke();
  }
}

function Hair({ m }: { m: { hair: THREE.Material; hairEnd: THREE.Material } }) {
  const H = P.headR;
  const cap = useMemo(() => {
    const t = canvasTex("hair-cap", 512, 256, paintCap);
    return lambert("hair-cap", { map: t, key: "hair-cap", alpha: true, side: THREE.DoubleSide });
  }, []);
  return (
    <group>
      <mesh geometry={g("hair-cap", () => { const s = new THREE.SphereGeometry(H * 1.06, 20, 14, 0, Math.PI * 2, 0, CAP); s.scale(0.97, 1, 0.97); return s; })} material={cap} castShadow />
      {/* the length: a curtain down the back to the shoulders, lighter at the ends */}
      <mesh geometry={g("hair-fall", () => { const c = new THREE.CylinderGeometry(H * 1.0, H * 1.12, H * 1.25, 12, 1, true, Math.PI * 0.55, Math.PI * 0.9); c.translate(0, -H * 0.42, 0); c.scale(1, 1, 0.9); return c; })} material={lambert(ESME.hair, { side: THREE.DoubleSide })} castShadow />
      <mesh geometry={g("hair-ends", () => { const c = new THREE.CylinderGeometry(H * 1.12, H * 1.15, H * 0.32, 12, 1, true, Math.PI * 0.55, Math.PI * 0.9); c.translate(0, -H * 1.2, 0); c.scale(1, 1, 0.9); return c; })} material={lambert(ESME.hairEnd, { side: THREE.DoubleSide })} castShadow />
      {/* a lock either side, from the temple past the jaw to the collarbone, framing the face */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * H * 0.86, -H * 0.05, H * 0.3]} rotation={[0.1, 0, s * 0.1]}>
          <mesh geometry={g("lock", () => { const b = new THREE.BoxGeometry(0.03, H * 1.05, 0.026); b.translate(0, -H * 0.52, 0); return b; })} material={m.hair} castShadow />
          <mesh geometry={g("lock-end", () => { const b = new THREE.BoxGeometry(0.032, H * 0.34, 0.026); b.translate(0, -H * 1.2, 0); return b; })} material={m.hairEnd} castShadow />
        </group>
      ))}
    </group>
  );
}

function Shades({ m }: { m: { shades: THREE.Material; gold: THREE.Material } }) {
  const H = P.headR;
  // pushed up on the head, resting just behind the hairline
  return (
    <group position={[0, H * 0.99, H * 0.22]} rotation={[-1.05, 0, 0]}>
      {[1, -1].map((s) => (
        <mesh key={s} geometry={g("lens", () => { const l = new THREE.CylinderGeometry(0.024, 0.024, 0.006, 10); l.rotateX(Math.PI / 2); l.scale(1.15, 0.85, 1); return l; })} material={m.shades} position={[s * 0.03, 0, 0]} rotation={[0, s * 0.25, 0]} />
      ))}
      <mesh geometry={g("bridge", () => new THREE.BoxGeometry(0.018, 0.004, 0.004))} material={m.gold} position={[0, 0.008, 0]} />
    </group>
  );
}

/* ------------------------------------------------------------------ actions ----------------------------------------- */

const s = Math.sin;
const TAU = Math.PI * 2;

/** Blinks briefly every `every` seconds. */
const blinkAt = (t: number, every = 3.7) => t % every < 0.13;

/** Standing at ease: weight shifting from foot to foot, a little breath, the odd glance. */
export const idle: Action = (t) => {
  const w = s((t * TAU) / 4.8);
  return {
    j: {
      pelvis: [0, 0, w * 0.03],
      spine: [0.02 + s(t * 1.6) * 0.01, 0, -w * 0.025],
      neck: [0, s((t * TAU) / 9.6) * 0.25, 0],
      head: [0.04, 0, -w * 0.04],
      shL: [0.05, 0, 0.12 + w * 0.02],
      elL: [-0.15, 0, 0],
      shR: [0.05, 0, -0.12 + w * 0.02],
      elR: [-0.15, 0, 0],
      hipL: [0, 0, -w * 0.03],
      hipR: [0, 0, -w * 0.03],
      knL: [Math.max(0, w) * 0.12, 0, 0],
      knR: [Math.max(0, -w) * 0.12, 0, 0],
      anL: [-Math.max(0, w) * 0.12, 0, 0],
      anR: [-Math.max(0, -w) * 0.12, 0, 0],
    },
    root: { y: -Math.abs(w) * 0.006 },
    blink: blinkAt(t),
  };
};

/** Hello: the right hand waves high, the left holds a leash low; the body sways gently. */
export const wave: Action = (t) => {
  const sway = s((t * TAU) / 3.2);
  const flap = s(t * TAU * 1.4);
  return {
    j: {
      pelvis: [0, 0, sway * 0.04],
      spine: [0.02, 0, -sway * 0.05],
      neck: [0, 0.12, 0],
      head: [0.05, 0.05, 0.12 + sway * 0.04],
      shR: [-0.25, 0.2, -2.45],
      elR: [-0.35, 0, -0.35 + flap * 0.32],
      haR: [0, 0, flap * 0.15],
      shL: [-0.35, 0, 0.22],
      elL: [-0.55, 0, 0],
      haL: [0.2, 0, 0],
      hipL: [0, 0, -sway * 0.04],
      hipR: [0, 0, -sway * 0.04],
      knL: [Math.max(0, sway) * 0.1, 0, 0],
      knR: [Math.max(0, -sway) * 0.1, 0, 0],
      anL: [-Math.max(0, sway) * 0.1, 0, 0],
      anR: [-Math.max(0, -sway) * 0.1, 0, 0],
    },
    blink: blinkAt(t, 4.1),
  };
};
