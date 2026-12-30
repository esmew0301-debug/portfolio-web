"use client";

// Esme, as a folded-paper figurine: ONE jointed model, reused in every world.
//
// Reference: Esme's own photograph (2026-12-30): dark-brown, shoulder-length hair parted in the middle with lighter
// brown ends, small gold earrings, a fine necklace, a white cami under an open black cardigan, a black belt and white
// jeans. The face is a friendly closed smile with defined, winged eyes.
//
// How it is built
//   - Every part is a low-poly, flat-shaded solid made of the book's paper: each colour is printed on the same mottled,
//     fibred stock the worlds use (paper.ts `mottle` + `fibre`), and every piece carries the book's dark cut-paper line
//     (an inked hull just outside it, in the edge brown). Geometry, prints and materials are built once and shared.
//   - The hair is die-cut: wavy, tapering paper strands in two staggered layers, dark at the root and lighter at the
//     ends, each with a dark cut edge, over a printed cap that carries the centre part.
//   - The rig is a plain hierarchy of joints (pelvis → spine → chest → neck → head; shoulders → elbows → wrists; hips →
//     knees → ankles). An action is a function of time that writes joint angles; `useFrame` applies them. Every action
//     is periodic, so loops never jump.
//   - Height is in scene units (an adult in these worlds is ~1.8: the Tequila bartender is 1.9), set per scene.
//
// Joint angle conventions (the figure faces +z):
//   rx < 0 swings a limb forward (shoulder, hip); a knee bends with rx > 0; an elbow bends with rx < 0.
//   Her left side is +x. Raising the left arm sideways is rz > 0; the right arm, rz < 0.

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fibre, mottle, rng } from "../paper";

/* ------------------------------------------------------------------ proportions (height 1) -------------------------- */

// A miniature-figurine build: about five heads tall (counting the hair), so the face reads from the book's camera.
export const P = {
  headR: 0.1,
  neck: 0.022,
  chest: 0.135, // chest segment, waist → shoulders
  spine: 0.05,
  hipY: 0.46, // pelvis pivot above the soles
  shoulderX: 0.098,
  hipX: 0.048,
  upperArm: 0.14,
  foreArm: 0.12,
  hand: 0.045,
  thigh: 0.215,
  shin: 0.225,
  ankle: 0.03,
};
/** Soles to the crown of the hair, in model units: `height` scales this to scene units. */
export const TOTAL = P.hipY + 0.02 + P.spine + P.chest + P.neck + P.headR * 0.92 + P.headR * 1.07;

/* ------------------------------------------------------------------ palette ------------------------------------------ */

export const ESME = {
  skin: "#F2D2BA",
  hair: "#2A1D17",
  hairEnd: "#7A5038",
  lip: "#E0938F", // a soft, natural pink
  lipLine: "#BF6F6C",
  blush: "#EFA79A",
  eye: "#22191A",
  brow: "#3A2A22",
  gold: "#D7B56D",
  shades: "#2A2024",
  /** The book's cut-paper line. */
  ink: "#4A3626",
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
  casual: { top: "#FBF8F2", layer: "#232026", sleeve: "#232026", legs: "#F4F1EA", belt: "#18161A", shoe: "#2B2627", openFront: 0.1 },
  chef: { top: "#FBF8F2", layer: "#232026", sleeve: "#FBF8F2", legs: "#F4F1EA", belt: "#18161A", shoe: "#2B2627", openFront: 0.1, apron: "#7F9467" },
  diver: { top: "#2E6F86", layer: "#1C3B4A", sleeve: "#1C3B4A", legs: "#1C3B4A", belt: "#E8B14A", shoe: "#E8B14A", openFront: 0 },
};

/* ------------------------------------------------------------------ shared geometry, prints and materials ----------- */

const geo = new Map<string, THREE.BufferGeometry>();
export function g(key: string, make: () => THREE.BufferGeometry) {
  let x = geo.get(key);
  if (!x) geo.set(key, (x = make()));
  return x;
}

const tex = new Map<string, THREE.CanvasTexture>();
export function canvasTex(key: string, w: number, h: number, paint: (c: CanvasRenderingContext2D) => void, repeat = false) {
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
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    tex.set(key, t);
  }
  return t;
}

const seedOf = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);

/** The same printed stock as the worlds' cards: a colour with mottle and paper fibre. */
const paperTex = (color: string) =>
  canvasTex(
    `paper|${color}`,
    256,
    256,
    (c) => {
      c.fillStyle = color;
      c.fillRect(0, 0, 256, 256);
      const r = rng(seedOf(color));
      mottle(c, 256, 256, r, 0.07);
      fibre(c, 256, 256, r, 1.3);
    },
    true,
  );

const mats = new Map<string, THREE.Material>();
type MatOpts = { map?: THREE.Texture; key?: string; alpha?: boolean; side?: THREE.Side; smooth?: boolean; lift?: number };
/** A matte paper material. Without a `map` the colour is printed on the paper stock. `lift` brightens it evenly. */
export function lambert(color: string, opts: MatOpts = {}) {
  const key = `${opts.key ?? color}|${opts.side ?? 0}|${opts.alpha ? 1 : 0}|${opts.smooth ? 1 : 0}|${opts.lift ?? 0}`;
  let m = mats.get(key);
  if (!m) {
    const map = opts.map ?? paperTex(color);
    m = new THREE.MeshLambertMaterial({
      color: map ? "#ffffff" : color,
      map,
      flatShading: !opts.smooth,
      alphaTest: opts.alpha ? 0.5 : 0,
      side: opts.side ?? THREE.FrontSide,
      emissive: opts.lift ? "#ffffff" : "#000000",
      emissiveMap: opts.lift ? map ?? null : null,
      emissiveIntensity: opts.lift ?? 0,
    });
    mats.set(key, m);
  }
  return m;
}

// The cut-paper line: every piece is drawn again, a hair larger and inside out, in the book's edge brown, so its
// silhouette and every overlap carry a dark cut edge like the worlds' cards.
const INK_W = 0.0052;
function inkMaterial(alphaMap?: THREE.Texture) {
  const key = `ink|${alphaMap?.uuid ?? ""}`;
  let m = mats.get(key);
  if (!m) {
    const b = new THREE.MeshBasicMaterial({ color: ESME.ink, side: THREE.BackSide, alphaMap, alphaTest: alphaMap ? 0.5 : 0 });
    b.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = vec3(position) + normalize(normal) * ${INK_W.toFixed(5)};`);
    };
    b.customProgramCacheKey = () => "avatar-ink";
    b.userData.ink = !alphaMap;
    mats.set(key, (m = b));
  }
  return m;
}
/** The hull a piece's line is drawn with: the same shape with its corners welded, so the line never splits at a crease. */
const hulls = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
function hullOf(src: THREE.BufferGeometry, keepUv = false) {
  let h = hulls.get(src);
  if (!h) {
    if (keepUv) h = src;
    else {
      const c = src.clone();
      for (const a of Object.keys(c.attributes)) if (a !== "position") c.deleteAttribute(a);
      h = mergeVertices(c, 1e-4);
      h.computeVertexNormals();
    }
    hulls.set(src, h);
  }
  return h;
}

type PartProps = {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  name?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** false for tiny bits (earrings, buttons) that would drown in their own line. */
  ink?: boolean;
  shadow?: boolean;
};
/** A paper piece with its cut-paper line. */
export function Part({ geometry, material, name, position, rotation, ink = true, shadow = true }: PartProps) {
  return (
    <group position={position} rotation={rotation}>
      <mesh name={name} geometry={geometry} material={material} castShadow={shadow} />
      {ink && <mesh geometry={hullOf(geometry)} material={inkMaterial()} />}
    </group>
  );
}

/** A tapered limb segment hanging down from its joint (length `len`), seven-sided like a rolled paper tube. */
export const limb = (rTop: number, rBot: number, len: number, sides = 7) =>
  g(`limb|${rTop}|${rBot}|${len}|${sides}`, () => {
    const c = new THREE.CylinderGeometry(rTop, rBot, len, sides, 1);
    c.translate(0, -len / 2, 0);
    return c;
  });

/* ------------------------------------------------------------------ welding rigid pieces ---------------------------- */

const BONE = /^(root$|j-|cat-)/;
const KEEP = ["position", "normal", "uv"];

/** A paper material that also draws the cut-paper line, for a welded mesh whose `inkv` = 1 vertices are its hull. */
const inked = new Map<string, THREE.Material>();
function inkedVariant(host: THREE.Material) {
  let m = inked.get(host.uuid);
  if (!m) {
    const v = host.clone();
    v.side = THREE.DoubleSide;
    const inkColor = { value: new THREE.Color(ESME.ink) };
    v.onBeforeCompile = (sh) => {
      sh.uniforms.inkColor = inkColor;
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float inkv;\nvarying float vInk;")
        .replace("#include <begin_vertex>", `vec3 transformed = vec3(position) + normalize(normal) * inkv * ${INK_W.toFixed(5)};\nvInk = inkv;`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vInk;\nuniform vec3 inkColor;")
        // the line is the hull seen from inside; the paper, its own front faces
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vInk > 0.5) { if (gl_FrontFacing) discard; } else if (!gl_FrontFacing) discard;")
        .replace("#include <tonemapping_fragment>", "if (vInk > 0.5) gl_FragColor = vec4(inkColor, 1.0);\n#include <tonemapping_fragment>");
    };
    v.customProgramCacheKey = () => "avatar-inked";
    inked.set(host.uuid, (m = v));
  }
  return m;
}

/** Pieces baked into their joint's space, as one geometry; `ink` marks them as line (hull) vertices. */
function bake(parts: THREE.Mesh[], inv: THREE.Matrix4, ink: number | null): THREE.BufferGeometry[] {
  const rel = new THREE.Matrix4();
  return parts.map((m) => {
    const src = m.geometry;
    const c = src.index ? src.toNonIndexed() : src.clone();
    for (const n of Object.keys(c.attributes)) if (!KEEP.includes(n)) c.deleteAttribute(n);
    if (ink !== null) {
      const n = c.getAttribute("position").count;
      if (!c.getAttribute("uv")) c.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
      c.setAttribute("inkv", new THREE.BufferAttribute(new Float32Array(n).fill(ink), 1));
    }
    c.clearGroups();
    rel.multiplyMatrices(inv, m.matrixWorld);
    c.applyMatrix4(rel);
    return c;
  });
}
const sig = (gm: THREE.BufferGeometry) => Object.keys(gm.attributes).filter((n) => KEEP.includes(n) || n === "inkv").sort().join();

/**
 * Draw calls: a figure is built from many small paper pieces (and each has its line), but only its joints move. Once
 * mounted, the pieces riding on each joint are welded: those sharing a material become one mesh, and the joint's lines
 * are drawn by its largest paper mesh in the same pass, so a joint costs about one draw per material. The original
 * pieces stay in the tree, hidden. Named meshes (the head, whose print swaps to blink) and anything under a `noMerge`
 * group (a prop held in the hand, which may move on its own) are left alone. Returns the new geometries, to dispose.
 */
export function weldRigid(top: THREE.Object3D): THREE.BufferGeometry[] {
  top.updateMatrixWorld(true);
  type Grp = { mat: THREE.Material; shadow: boolean; parts: THREE.Mesh[] };
  const bones = new Map<THREE.Object3D, Map<string, Grp>>();
  top.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || mesh.name || Array.isArray(mesh.material) || !mesh.visible) return;
    let bone: THREE.Object3D | null = null;
    for (let a = mesh.parent; a; a = a.parent) {
      if (a.userData.noMerge) return;
      if (a === top || BONE.test(a.name) || a.userData.bone) {
        bone = a;
        break;
      }
    }
    if (!bone) return;
    const mat = mesh.material as THREE.Material;
    const key = `${mat.uuid}|${mesh.castShadow ? 1 : 0}`;
    let per = bones.get(bone);
    if (!per) bones.set(bone, (per = new Map()));
    let grp = per.get(key);
    if (!grp) per.set(key, (grp = { mat, shadow: mesh.castShadow, parts: [] }));
    grp.parts.push(mesh);
  });
  const made: THREE.BufferGeometry[] = [];
  const inv = new THREE.Matrix4();
  const place = (bone: THREE.Object3D, geos: THREE.BufferGeometry[], mat: THREE.Material, shadow: boolean, hide: THREE.Mesh[]) => {
    const merged = geos.length && geos.every((x) => sig(x) === sig(geos[0])) ? mergeGeometries(geos) : null;
    geos.forEach((x) => x.dispose());
    if (!merged) return;
    const w = new THREE.Mesh(merged, mat);
    w.castShadow = shadow;
    bone.add(w);
    for (const m of hide) m.visible = false;
    made.push(merged);
  };
  for (const [bone, per] of bones) {
    inv.copy(bone.matrixWorld).invert();
    const all = [...per.values()];
    const ink = all.find((x) => x.mat.userData.ink);
    // the host for the lines: the joint's biggest plain paper (opaque, one-sided, lit)
    const hosts = all.filter((x) => x !== ink && (x.mat as THREE.MeshLambertMaterial).isMeshLambertMaterial && x.mat.side === THREE.FrontSide && !x.mat.alphaTest);
    const host = ink && hosts.sort((a, b) => b.parts.length - a.parts.length)[0];
    for (const grp of all) {
      if (grp === ink && host) continue;
      if (grp === host && ink) {
        place(bone, [...bake(grp.parts, inv, 0), ...bake(ink.parts, inv, 1)], inkedVariant(grp.mat), grp.shadow, [...grp.parts, ...ink.parts]);
      } else if (grp.parts.length > 1) {
        place(bone, bake(grp.parts, inv, null), grp.mat, grp.shadow, grp.parts);
      }
    }
  }
  return made;
}

/* ------------------------------------------------------------------ the face print ----------------------------------- */

// The head is a sphere with an equirectangular face print. On a 1024 × 512 canvas one radian is 163 px both ways; the
// face looks down +z, which is u = 0.25 (x = 256), and the equator is y = 256.
const FX = 256;
const R2P = 1024 / (Math.PI * 2);
const fy = (theta: number) => (theta / Math.PI) * 512;
const fx = (phi: number) => FX + phi * R2P;
/** The features are drawn this much larger than life-size for the book's distance. */
const F = 1.13;

/**
 * The face print at full size. `b` > 1 draws the features bolder (wider liner, darker and larger eyes, a fuller smile)
 * for the texture's smaller mip levels, which are what the GPU samples when she is small on screen; `paper` adds the
 * mottle and fibre (only worth it at the larger levels).
 */
function paintFace(c: CanvasRenderingContext2D, blink: boolean, b = 1, paper = true) {
  const bw = 1 + (b - 1) * 0.45; // across: eyes must not meet in the middle
  c.fillStyle = ESME.skin;
  c.fillRect(0, 0, 1024, 512);
  const r = rng(91);
  if (paper) mottle(c, 1024, 512, r, 0.035);
  // a little extra light on the lower face, so the chin and jaw stay fresh under the key light
  const low = c.createRadialGradient(fx(0), fy(1.98), 10, fx(0), fy(1.98), 150);
  low.addColorStop(0, "rgba(255,244,232,0.55)");
  low.addColorStop(1, "rgba(255,244,232,0)");
  c.fillStyle = low;
  c.fillRect(fx(0) - 160, fy(1.98) - 160, 320, 320);
  // blush and the little gold sticker she wears on her cheek
  for (const s of [-1, 1]) {
    const grd = c.createRadialGradient(fx(s * 0.42), fy(1.86), 2, fx(s * 0.42), fy(1.86), 28);
    grd.addColorStop(0, "rgba(239,167,154,0.6)");
    grd.addColorStop(1, "rgba(239,167,154,0)");
    c.fillStyle = grd;
    c.fillRect(fx(s * 0.42) - 32, fy(1.86) - 32, 64, 64);
  }
  c.fillStyle = ESME.gold;
  c.beginPath();
  c.arc(fx(0.31), fy(1.85), 3.4, 0, Math.PI * 2);
  c.fill();
  // brows: thin, softly arched
  c.strokeStyle = ESME.brow;
  c.lineCap = "round";
  c.lineWidth = 4.4 * b;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(fx(s * 0.11), fy(1.39));
    c.quadraticCurveTo(fx(s * 0.27), fy(1.32), fx(s * 0.45), fy(1.41));
    c.stroke();
  }
  // eyes: almond, with a short wing of liner and a catch-light; closed: a soft downward arc
  for (const s of [-1, 1]) {
    const cx = fx(s * 0.27);
    const cy = fy(1.6);
    if (blink) {
      c.strokeStyle = ESME.eye;
      c.lineWidth = 4.4 * b;
      c.beginPath();
      c.moveTo(cx - 20 * F * bw, cy);
      c.quadraticCurveTo(cx, cy + 9 * F * b, cx + 20 * F * bw, cy);
      c.stroke();
    } else {
      c.fillStyle = "#FFFDF9";
      c.beginPath();
      c.ellipse(cx, cy, 21 * F * bw, 13 * F * b, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = ESME.eye;
      c.beginPath();
      c.ellipse(cx + s * 1, cy + 1, 12 * F * b, 13 * F * b, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(cx - 3.5 * b, cy - 4.5 * b, 3.6 * Math.min(b, 1.4), 0, Math.PI * 2);
      c.fill();
      // upper lid line and wing
      c.strokeStyle = ESME.eye;
      c.lineWidth = 4.8 * b;
      c.beginPath();
      c.moveTo(cx - s * 22 * F * bw, cy + 1);
      c.quadraticCurveTo(cx, cy - 17 * F * b, cx + s * 22 * F * bw, cy - 3);
      c.lineTo(cx + s * 31 * F * bw, cy - 10 * b);
      c.stroke();
    }
  }
  // nose: a hint of shadow
  c.strokeStyle = "rgba(190,130,110,0.5)";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(fx(-0.035), fy(1.86));
  c.quadraticCurveTo(fx(0), fy(1.895), fx(0.035), fy(1.86));
  c.stroke();
  // a closed, warm smile in soft pink
  const mw = 0.15 * F * (1 + (b - 1) * 0.3);
  c.fillStyle = ESME.lip;
  c.beginPath();
  c.moveTo(fx(-mw), fy(1.995));
  c.quadraticCurveTo(fx(0), fy(1.995), fx(mw), fy(1.995));
  c.quadraticCurveTo(fx(0), fy(1.995 + 0.175 * Math.min(b, 1.6)), fx(-mw), fy(1.995));
  c.fill();
  c.strokeStyle = ESME.lipLine;
  c.lineWidth = 2.6 * b;
  c.beginPath();
  c.moveTo(fx(-mw - 0.02), fy(1.975));
  c.quadraticCurveTo(fx(0), fy(2.08), fx(mw + 0.02), fy(1.975));
  c.stroke();
  if (paper) fibre(c, 1024, 512, r, 0.7);
}

/**
 * The face texture with its own mip chain: each smaller level is painted, not averaged, with the features drawn bolder
 * as the level shrinks, so the eyes and smile still read when she stands small in a world.
 */
function faceTexture(blink: boolean) {
  const key = `face-${blink ? "shut" : "open"}`;
  let t = tex.get(key);
  if (!t && typeof document !== "undefined") {
    const levels: HTMLCanvasElement[] = [];
    for (let L = 0, w = 1024, h = 512; w >= 1; L++, w >>= 1, h = Math.max(1, h >> 1)) {
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const c = cv.getContext("2d")!;
      c.scale(w / 1024, h / 512);
      paintFace(c, blink, L < 2 ? 1 : Math.min(2.0, 1 + (L - 1) * 0.36), L < 2);
      levels.push(cv);
    }
    t = new THREE.CanvasTexture(levels[0]);
    t.mipmaps = levels;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    tex.set(key, t);
  }
  return t;
}

/** The torso print: the layer all round, the top showing through where the layer is open at the front. */
function paintTorso(c: CanvasRenderingContext2D, o: OutfitSpec, necklace: boolean) {
  c.save();
  c.scale(2, 2);
  c.fillStyle = o.layer;
  c.fillRect(0, 0, 256, 128);
  if (o.openFront > 0) {
    const w = o.openFront * 256;
    c.fillStyle = o.top;
    c.fillRect(0, 0, w, 128);
    c.fillRect(256 - w, 0, w, 128);
    // the cardigan's edges, a printed fold line, and its buttons
    c.strokeStyle = "rgba(0,0,0,0.35)";
    c.lineWidth = 1.2;
    for (const x of [w, 256 - w]) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 128);
      c.stroke();
    }
    c.fillStyle = "#C9C3BA";
    for (let i = 0; i < 4; i++) for (const x of [w + 4, 256 - w - 4]) c.fillRect(x - 1.5, 24 + i * 24, 3, 3);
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
  c.restore();
  const r = rng(seedOf(o.layer + o.top));
  mottle(c, 512, 256, r, 0.07);
  fibre(c, 512, 256, r, 1.3);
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

/** A pose: joint angles (radians, xyz) plus the root's offset (model units: the figure is TOTAL tall) and turn. Missing joints rest at zero. */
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
  /** The sunglasses pushed up on her head (off by default). */
  shades?: boolean;
  /** Something she rides or holds still (a bicycle, a scooter, a book), in model units; it does not follow her root. */
  mount?: ReactNode;
  /** Worn on the back (a dive tank), in chest space, model units. */
  back?: ReactNode;
};

const ZERO: [number, number, number] = [0, 0, 0];

export function Avatar({ height = 1.8, outfit = "casual", action, phase = 0, left, right, hat, shades = false, mount, back }: Props) {
  const o = OUTFITS[outfit];
  const rig = useRef<THREE.Group>(null);
  // the joints, found by name once the rig is mounted (refs can't be read while rendering)
  const found = useRef<{ joints: Partial<Record<Joint, THREE.Object3D>>; root?: THREE.Object3D; head?: THREE.Mesh } | null>(null);
  const set = (k: Joint) => `j-${k}`;
  const welded = useRef<THREE.BufferGeometry[]>([]);
  useEffect(() => () => welded.current.forEach((x) => x.dispose()), []);

  const faceOpen = useMemo(() => faceTexture(false), []);
  const faceShut = useMemo(() => faceTexture(true), []);
  const torsoMap = useMemo(() => canvasTex(`torso-${outfit}`, 512, 256, (c) => paintTorso(c, o, outfit === "casual")), [o, outfit]);
  const m = useMemo(
    () => ({
      skin: lambert(ESME.skin, { lift: 0.1 }),
      gold: lambert(ESME.gold),
      faceOpen: lambert("face-open", { map: faceOpen, key: "face-open", smooth: true, lift: 0.3 }),
      faceShut: lambert("face-shut", { map: faceShut, key: "face-shut", smooth: true, lift: 0.3 }),
      torso: lambert(`torso-${outfit}`, { map: torsoMap, key: `torso-${outfit}` }),
      layer: lambert(o.layer),
      hem: lambert(o.layer, { side: THREE.DoubleSide }),
      sleeve: lambert(o.sleeve),
      legs: lambert(o.legs),
      belt: lambert(o.belt),
      shoe: lambert(o.shoe),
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
      welded.current = weldRigid(rig.current);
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
      r.position.set(q.x ?? 0, q.y ?? 0, q.z ?? 0);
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
        <Part geometry={g("shoulder", () => new THREE.IcosahedronGeometry(0.034, 0))} material={m.sleeve} shadow={false} />
        <Part geometry={limb(0.031, 0.026, P.upperArm)} material={m.sleeve} />
        <group name={set(L ? "elL" : "elR")} position={[0, -P.upperArm, 0]}>
          <Part geometry={limb(0.026, 0.021, P.foreArm)} material={m.sleeve} shadow={false} />
          <group name={set(L ? "haL" : "haR")} position={[0, -P.foreArm, 0]}>
            <Part geometry={g("hand", () => { const h = new THREE.IcosahedronGeometry(0.023, 1); h.scale(0.78, 1.15, 0.58); h.translate(0, -0.021, 0); return h; })} material={m.skin} shadow={false} />
            <group position={[0, -0.03, 0.01]} userData={{ noMerge: true }}>{L ? left : right}</group>
          </group>
        </group>
      </group>
    );
  };
  const leg = (side: 1 | -1) => {
    const L = side > 0;
    return (
      <group name={set(L ? "hipL" : "hipR")} position={[side * P.hipX, -0.02, 0]}>
        {/* a slim, tapering leg: full at the hip, narrow at the knee and ankle */}
        <Part geometry={limb(0.047, 0.033, P.thigh)} material={m.legs} />
        <group name={set(L ? "knL" : "knR")} position={[0, -P.thigh, 0]}>
          <Part geometry={limb(0.033, 0.025, P.shin - P.ankle)} material={m.legs} />
          <group name={set(L ? "anL" : "anR")} position={[0, -(P.shin - P.ankle), 0]}>
            <Part geometry={g("ankle", () => { const c = new THREE.CylinderGeometry(0.017, 0.019, 0.016, 7); c.translate(0, -0.006, 0.004); return c; })} material={m.skin} shadow={false} />
            {/* a slim shoe, narrowing to the toe */}
            <Part geometry={g("foot", () => { const f = new THREE.CylinderGeometry(0.016, 0.024, 0.09, 7, 1); f.rotateX(Math.PI / 2); f.scale(1.05, 0.95, 1); f.translate(0, -P.ankle + 0.023, 0.024); return f; })} material={m.shoe} />
            {outfit === "diver" && (
              <Part geometry={g("fin", () => { const s = new THREE.Shape([new THREE.Vector2(-0.022, 0), new THREE.Vector2(0.022, 0), new THREE.Vector2(0.04, 0.13), new THREE.Vector2(0.012, 0.115), new THREE.Vector2(0, 0.135), new THREE.Vector2(-0.012, 0.115), new THREE.Vector2(-0.04, 0.13)]); const e = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false }); e.rotateX(Math.PI / 2); e.translate(0, -P.ankle + 0.012, 0.045); return e; })} material={m.shoe} shadow={false} />
            )}
          </group>
        </group>
      </group>
    );
  };

  return (
    <group ref={rig} scale={height / TOTAL}>
      {mount}
      <group name="root">
        <group name={set("pelvis")} position={[0, P.hipY, 0]}>
          {/* hips: white jeans, black belt */}
          <Part geometry={g("hips", () => { const c = new THREE.CylinderGeometry(0.082, 0.09, 0.08, 8); c.translate(0, -0.032, 0); c.scale(1, 1, 0.72); return c; })} material={m.legs} />
          <Part geometry={g("belt", () => { const c = new THREE.CylinderGeometry(0.084, 0.084, 0.016, 8); c.translate(0, 0.012, 0); c.scale(1, 1, 0.74); return c; })} material={m.belt} shadow={false} />
          {leg(1)}
          {leg(-1)}
          <group name={set("spine")} position={[0, 0.02, 0]}>
            <group name={set("chest")} position={[0, P.spine, 0]}>
              {/* torso: the print carries the open cardigan over the white top */}
              <Part geometry={g("torso", () => { const c = new THREE.CylinderGeometry(0.098, 0.078, P.chest + P.spine, 8); c.translate(0, (P.chest - P.spine) / 2, 0); c.scale(1, 1, 0.66); return c; })} material={m.torso} />
              {/* the cardigan's hem falls past the waist, open at the front */}
              {outfit !== "diver" && (
                <Part geometry={g("hem", () => { const c = new THREE.CylinderGeometry(0.082, 0.096, 0.095, 8, 1, true, Math.PI * 0.18, Math.PI * 1.64); c.translate(0, -P.spine - 0.038, 0); c.scale(1, 1, 0.76); return c; })} material={m.hem} />
              )}
              {m.apron && (
                <Part geometry={g("apron", () => { const b = new THREE.BoxGeometry(0.12, 0.26, 0.008); b.translate(0, -0.03, 0.06); return b; })} material={m.apron} />
              )}
              {back}
              {arm(1)}
              {arm(-1)}
              <group name={set("neck")} position={[0, P.chest, 0]}>
                <Part geometry={g("neck", () => { const c = new THREE.CylinderGeometry(0.025, 0.029, P.neck + 0.02, 7); c.translate(0, P.neck / 2, 0); return c; })} material={m.skin} shadow={false} />
                {outfit === "casual" && <Part geometry={g("pendant", () => new THREE.OctahedronGeometry(0.006, 0))} material={m.gold} position={[0, -0.045, 0.06]} ink={false} shadow={false} />}
                <group name={set("head")} position={[0, P.neck + H * 0.92, 0]}>
                  <Part name="head" geometry={g("head", () => { const s = new THREE.SphereGeometry(H, 24, 18); s.scale(0.94, 1.0, 0.92); return s; })} material={m.faceOpen} />
                  {/* ears, with small gold earrings */}
                  {[1, -1].map((s) => (
                    <group key={s} position={[s * H * 0.88, -0.03, -0.01]}>
                      <Part geometry={g("ear", () => { const e = new THREE.IcosahedronGeometry(0.015, 1); e.scale(0.45, 1, 0.75); return e; })} material={m.skin} ink={false} shadow={false} />
                      <Part geometry={g("earring", () => new THREE.IcosahedronGeometry(0.0055, 0))} material={m.gold} position={[s * 0.004, -0.016, 0.004]} ink={false} shadow={false} />
                    </group>
                  ))}
                  <Hair />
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

/* ------------------------------------------------------------------ hair ------------------------------------------- */

// The cap is a sphere shell printed with the hair, the face cut out of it: a centre part, a high hairline at the part
// that sweeps down to the temples, the ears left clear. Canvas 512 × 256 spans phi 0…2π and theta 0…CAP. The mask
// version (white where there is hair) cuts the cap's line to the same shape.
const CAP = Math.PI * 0.6;
const CAP_R = P.headR * 1.05;
function paintCap(c: CanvasRenderingContext2D, mask: boolean) {
  const X = (phi: number) => (phi / (Math.PI * 2)) * 512;
  const Y = (theta: number) => (theta / CAP) * 256;
  c.fillStyle = mask ? "#ffffff" : ESME.hair;
  c.fillRect(0, 0, 512, 256);
  const line = (d: number) => {
    const a = Math.abs(d);
    if (a < 0.9) return 0.9 + 0.88 * Math.pow(a / 0.9, 1.3); // forehead: high at the part, sweeping down past the temples
    if (a < 1.45) return 1.95; // beside the face: the hair covers the ears
    return CAP + 0.1; // the back: all hair
  };
  const opening = () => {
    c.beginPath();
    c.moveTo(X(Math.PI / 2 - 1.45), 256);
    for (let i = 0; i <= 60; i++) {
      const d = -1.45 + (i / 60) * 2.9;
      c.lineTo(X(Math.PI / 2 + d), Y(line(d)));
    }
    c.lineTo(X(Math.PI / 2 + 1.45), 256);
    c.closePath();
  };
  if (!mask) {
    // combed strands sweeping from the part and the crown, a sheen either side of the part, then paper fibre
    const r = rng(17);
    for (let i = 0; i < 70; i++) {
      const p0 = r() * Math.PI * 2;
      const toward = p0 + (r() - 0.5) * 0.5;
      c.strokeStyle = r() > 0.5 ? "rgba(110,78,58,0.35)" : "rgba(15,10,8,0.35)";
      c.lineWidth = 1 + r() * 1.5;
      c.beginPath();
      c.moveTo(X(Math.PI / 2 + (p0 - Math.PI / 2) * 0.1), Y(0.12));
      c.quadraticCurveTo(X(p0), Y(0.9), X(toward), Y(CAP));
      c.stroke();
    }
    c.strokeStyle = "rgba(130,96,74,0.45)";
    c.lineWidth = 4;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(X(Math.PI / 2 + s * 0.1), Y(0.32));
      c.quadraticCurveTo(X(Math.PI / 2 + s * 0.45), Y(0.62), X(Math.PI / 2 + s * 0.82), Y(1.15));
      c.stroke();
    }
    mottle(c, 512, 256, r, 0.06);
    fibre(c, 512, 256, r, 1.2);
    // the part, and the printed cut line along the hairline
    c.strokeStyle = "#8A6A56";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(X(Math.PI / 2), Y(0.16));
    c.lineTo(X(Math.PI / 2), Y(0.92));
    c.stroke();
    c.strokeStyle = ESME.ink;
    c.lineWidth = 5;
    opening();
    c.stroke();
  }
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = "#000"; // fully opaque, so the cut removes all of it
  opening();
  c.fill();
  c.globalCompositeOperation = "source-over";
}

// Each strand is a die-cut paper ribbon: a gentle S-wave, full at the root and tapering to a soft point, cut from a
// print that is dark at the root and lighter at the ends. It follows the skull from its root, then falls and flares a
// little, so the hair has volume without a helmet's hard rim.
type Strand = { phi: number; top: number; len: number; w: number; wave: number; wph: number; gap: number; flare: number };
const STRAND_T = 0.005;

function strandGeometry(st: Strand) {
  const N = 18;
  const cx = (t: number) => st.wave * Math.sin(t * Math.PI * 2.1 + st.wph) * Math.min(1, t * 2.5);
  const hw = (t: number) => (st.w / 2) * (1 - 0.82 * Math.pow(t, 1.8));
  const pts: THREE.Vector2[] = [];
  // the root: a soft round top
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI - (i / 6) * Math.PI;
    pts.push(new THREE.Vector2(cx(0) + Math.cos(a) * st.w * 0.5, Math.sin(a) * st.w * 0.22));
  }
  for (let i = 1; i <= N; i++) {
    const t = i / N;
    pts.push(new THREE.Vector2(cx(t) + hw(t), -t * st.len));
  }
  // the tip, curling a touch to one side
  pts.push(new THREE.Vector2(cx(1) + st.wave * 0.4, -st.len - st.w * 0.12));
  for (let i = N; i >= 1; i--) {
    const t = i / N;
    pts.push(new THREE.Vector2(cx(t) - hw(t), -t * st.len));
  }
  const geom = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: STRAND_T, bevelEnabled: false, curveSegments: 1 });
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  const uv = geom.getAttribute("uv") as THREE.BufferAttribute;
  const sides = geom.groups[1];
  const R = CAP_R * 0.97;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i) - STRAND_T / 2;
    const t = Math.min(1, Math.max(0, -y / st.len));
    // print: dark root to light ends across the face of the strand; its cut sides take the edge column
    const isSide = sides && i >= sides.start && i < sides.start + sides.count;
    uv.setXY(i, isSide ? 0.985 : 0.08 + 0.8 * Math.min(1, Math.max(0, x / st.w + 0.5)), 1 - t);
    // follow the skull from the root, then fall and flare
    const yy = st.top + y;
    const d = (yy > 0 ? Math.sqrt(Math.max(R * R - yy * yy, (R * 0.45) ** 2)) : R) + st.gap + st.flare * Math.max(0, st.top * 0.3 - yy);
    // and wrap around the head across its width, so a strand hugs it instead of standing off it
    const ang = x / d;
    pos.setXYZ(i, Math.sin(ang) * (d + z), yy, Math.cos(ang) * (d + z));
  }
  geom.clearGroups();
  geom.rotateY(st.phi);
  geom.computeVertexNormals();
  return geom;
}

function paintStrand(c: CanvasRenderingContext2D) {
  const grd = c.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, ESME.hair);
  grd.addColorStop(0.55, "#33241C");
  grd.addColorStop(0.82, "#5E3E2C");
  grd.addColorStop(1, ESME.hairEnd);
  c.fillStyle = grd;
  c.fillRect(0, 0, 64, 256);
  // fine strand lines, waving down the ribbon
  const r = rng(29);
  for (let i = 0; i < 9; i++) {
    const x0 = 6 + r() * 46;
    c.strokeStyle = r() > 0.4 ? "rgba(150,110,84,0.32)" : "rgba(10,6,4,0.35)";
    c.lineWidth = 0.8 + r() * 1.2;
    c.beginPath();
    c.moveTo(x0, 0);
    c.bezierCurveTo(x0 + 6, 80, x0 - 6, 170, x0 + 2, 256);
    c.stroke();
  }
  mottle(c, 64, 256, r, 0.06);
  fibre(c, 64, 256, r, 1.4);
  // the cut-edge column
  c.fillStyle = "#3A2A20";
  c.fillRect(60, 0, 4, 256);
}

/** Back and sides in two staggered layers, then a lock either side of the face. */
const STRANDS: Strand[] = (() => {
  const H = P.headR;
  const out: Strand[] = [];
  const a = 8;
  for (let i = 0; i < a; i++) {
    const u = i / (a - 1);
    const phi = Math.PI * (0.5 + u * 1.0);
    const side = Math.abs(Math.sin(phi));
    out.push({ phi, top: H * (0.7 + 0.04 * Math.sin(i * 2.3)), len: H * (1.98 + 0.1 * Math.sin(i * 1.7)), w: 0.068, wave: 0.011, wph: i * 1.1, gap: 0.003, flare: 0.06 + 0.12 * side });
  }
  const b = 5;
  for (let i = 0; i < b; i++) {
    const u = i / (b - 1);
    const phi = Math.PI * (0.66 + u * 0.68);
    const side = Math.abs(Math.sin(phi));
    out.push({ phi, top: H * (0.4 + 0.05 * Math.sin(i * 1.9)), len: H * (1.66 + 0.1 * Math.cos(i * 2.1)), w: 0.06, wave: -0.011, wph: i * 0.9 + 1, gap: 0.011, flare: 0.08 + 0.12 * side });
  }
  // the face-framing locks: from the temple, past the jaw, to the collarbone
  for (const s of [1, -1]) {
    out.push({ phi: s * Math.PI * 0.35, top: H * 0.55, len: H * 1.82, w: 0.05, wave: s * 0.009, wph: 0.4, gap: 0.006, flare: 0.04 });
    out.push({ phi: s * Math.PI * 0.43, top: H * 0.45, len: H * 1.72, w: 0.05, wave: -s * 0.009, wph: 1.6, gap: 0.004, flare: 0.07 });
  }
  return out;
})();

function Hair() {
  const { cap, capInk, strands } = useMemo(() => {
    const t = canvasTex("hair-cap", 512, 256, (c) => paintCap(c, false));
    const mask = canvasTex("hair-cap-mask", 512, 256, (c) => paintCap(c, true));
    const st = canvasTex("hair-strand", 64, 256, paintStrand);
    return {
      cap: lambert("hair-cap", { map: t, key: "hair-cap", alpha: true, side: THREE.DoubleSide }),
      capInk: inkMaterial(mask),
      strands: lambert("hair-strand", { map: st, key: "hair-strand" }),
    };
  }, []);
  const capGeo = g("hair-cap", () => { const s = new THREE.SphereGeometry(CAP_R, 24, 16, 0, Math.PI * 2, 0, CAP); s.scale(0.97, 1.02, 0.98); return s; });
  const strandGeo = g("hair-strands", () => mergeGeometries(STRANDS.map(strandGeometry))!);
  return (
    <group>
      <mesh geometry={capGeo} material={cap} castShadow />
      <mesh geometry={hullOf(capGeo, true)} material={capInk} />
      <Part geometry={strandGeo} material={strands} />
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
    root: { y: -Math.abs(w) * 0.004 },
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
