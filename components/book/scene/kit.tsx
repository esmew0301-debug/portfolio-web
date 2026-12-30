"use client";

// Shared pieces and ground-printing helpers for the book's worlds. Each kind has a handful of seeded variants
// (outline, size, print) so no two neighbours are stamped clones.

import { useContext, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Card, Cross, Pop, RiseContext, type CardSpec } from "./pieces";
import { mottle, fibre, rng, shade, shape, type Painter, type Pt } from "./paper";

/* ------------------------------------------------------------------ palettes ---------------------------------------- */

export type Greens = { name: string; leaf: string; dark: string; light: string; accent: string; trunk: string };

export const MEADOW: Greens = { name: "meadow", leaf: "#8A9A78", dark: "#647559", light: "#A9B693", accent: "#BD8065", trunk: "#806B53" };
export const MOSS: Greens = { name: "moss", leaf: "#6F8261", dark: "#526249", light: "#93A27E", accent: "#D9A45B", trunk: "#6E5A45" };
export const SAGE: Greens = { name: "sage", leaf: "#9AA88A", dark: "#76866A", light: "#B9C3A6", accent: "#E9E0D2", trunk: "#806B53" };
export const TEAL: Greens = { name: "teal", leaf: "#7E9A93", dark: "#5C7973", light: "#A2B8B0", accent: "#C98B6B", trunk: "#6E5A45" };

const ellipse = (p: Painter, x: number, y: number, rx: number, ry: number, rot: number) => (c: CanvasRenderingContext2D) =>
  c.ellipse(p.X(x), p.Y(y), rx * p.k, ry * p.k, rot, 0, Math.PI * 2);

/* ------------------------------------------------------------------ piece specs ------------------------------------- */

export function treeSpec(seed: number, g: Greens, scale = 1): CardSpec {
  const r = rng(seed);
  const w = (1.25 + r() * 0.45) * scale;
  const h = (1.9 + r() * 0.55) * scale;
  const tw = 0.17 * scale, th = 0.55 * scale;
  const outline = shape.tree(w, h, tw, th, seed);
  const cy = th + (h - th) / 2;
  const rx = w / 2, ry = (h - th) / 2;
  return {
    k: `tree-${g.name}-${seed}-${scale}`,
    outline,
    base: g.leaf,
    seed,
    px: 384,
    print: (p) => {
      p.rect(-tw / 2, -0.1, tw, th + 0.35, g.trunk, 0, { lift: 0.6 });
      p.line([[0, th * 0.4], [0, th * 0.9]], shade(g.trunk, -0.25), 0.03, 0.6);
      // shadowed lower crown, then leaves back to front
      p.layer(ellipse(p, 0, cy - ry * 0.25, rx * 0.9, ry * 0.72, 0), g.dark, { lift: 0.8 });
      const n = 18 + Math.floor(r() * 6);
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.78;
        const x = Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
        const lw = w / 7, rot = r() * Math.PI;
        const col = i % 5 === 0 ? g.light : i % 3 === 0 ? g.dark : g.leaf;
        p.layer(ellipse(p, x, y, lw * 0.62, lw * 0.36, rot), shade(col, (r() - 0.5) * 0.12), { lift: 0.7 });
      }
      // a few accent fruit/blossoms
      for (let i = 0; i < 4; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.6;
        p.circle(Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, w * 0.035, g.accent, { lift: 0.5 });
      }
    },
  };
}

export function pineSpec(seed: number, g: Greens, scale = 1): CardSpec {
  const r = rng(seed);
  const w = (1.0 + r() * 0.3) * scale;
  const h = (2.1 + r() * 0.7) * scale;
  const tiers = 3 + Math.floor(r() * 2);
  const tw = 0.14 * scale, th = 0.35 * scale;
  const outline = shape.pine(w, h, tiers, tw, th);
  return {
    k: `pine-${g.name}-${seed}-${scale}`,
    outline,
    base: g.dark,
    seed,
    px: 384,
    print: (p) => {
      p.rect(-tw / 2, -0.1, tw, th + 0.2, g.trunk, 0, { lift: 0.6 });
      const t = (h - th) / (tiers * 0.78 + 0.22);
      for (let i = 0; i < tiers; i++) {
        const y0 = th + i * t * 0.78;
        const ww = (w / 2) * (1 - i / (tiers + 0.6));
        // each tier a lighter left half and darker right half, like two cut layers
        p.poly([[0, y0 + 0.04], [0, y0 + t * 0.72 + 0.12], [-ww * 0.86, y0 + 0.04]], shade(g.leaf, 0.06), { lift: 0.6 });
        p.poly([[0, y0 + 0.04], [ww * 0.86, y0 + 0.04], [0, y0 + t * 0.72 + 0.12]], g.dark, { lift: 0.6 });
        for (let j = 0; j < 3; j++) {
          const x = (r() - 0.5) * ww * 1.1;
          p.ink([[x - 0.04, y0 + 0.08], [x + 0.04, y0 + 0.08], [x, y0 + 0.2]], g.light, 0.55);
        }
      }
    },
  };
}

export function bushSpec(seed: number, g: Greens, scale = 1): CardSpec {
  const r = rng(seed);
  const w = (0.9 + r() * 0.6) * scale;
  const h = (0.45 + r() * 0.25) * scale;
  const outline = shape.mound(w, h, 4 + Math.floor(r() * 3), seed);
  return {
    k: `bush-${g.name}-${seed}-${scale}`,
    outline,
    base: g.leaf,
    seed,
    px: 320,
    print: (p) => {
      p.layer(shape.mound(w * 0.85, h * 0.7, 4, seed + 3), g.dark, { lift: 0.7 });
      p.layer(shape.mound(w * 0.6, h * 0.45, 3, seed + 5).map(([x, y]) => [x - w * 0.12, y] as Pt), g.light, { lift: 0.6 });
      for (let i = 0; i < 6; i++) {
        p.layer(ellipse(p, (r() - 0.5) * w * 0.7, h * (0.25 + r() * 0.5), w * 0.07, h * 0.1, r() * 3), shade(g.leaf, 0.12), { lift: 0.4 });
      }
      for (let i = 0; i < 3 + Math.floor(r() * 3); i++) p.circle((r() - 0.5) * w * 0.7, h * (0.3 + r() * 0.45), 0.035 * scale, g.accent, { lift: 0.4 });
    },
  };
}

export function rockSpec(seed: number, base = "#B9AE9C", scale = 1): CardSpec {
  const r = rng(seed);
  const w = (0.6 + r() * 0.5) * scale;
  const h = (0.35 + r() * 0.25) * scale;
  const outline = shape.mound(w, h, 3, seed, 0.35);
  return {
    k: `rock-${base}-${seed}-${scale}`,
    outline,
    base,
    seed,
    px: 256,
    print: (p) => {
      p.poly([[-w * 0.3, h * 0.2], [w * 0.05, h * 0.85], [w * 0.25, h * 0.35]], shade(base, 0.18), { lift: 0.5 });
      p.poly([[w * 0.05, h * 0.1], [w * 0.4, h * 0.15], [w * 0.25, h * 0.45]], shade(base, -0.12), { lift: 0.5 });
    },
  };
}

export function flowerSpec(seed: number, petal: string, leaf = MEADOW.leaf): CardSpec {
  const r = rng(seed);
  const w = 0.5 + r() * 0.25, h = 0.32 + r() * 0.12;
  const outline = shape.mound(w, h, 5, seed, 0.4);
  return {
    k: `flower-${petal}-${seed}`,
    outline,
    base: leaf,
    seed,
    px: 256,
    print: (p) => {
      for (let i = 0; i < 6; i++) {
        const x = (r() - 0.5) * w * 0.75, y = h * (0.35 + r() * 0.45);
        p.circle(x, y, 0.055, petal, { lift: 0.5 });
        p.circle(x, y, 0.02, "#F3E3B5", { lift: 0.2 });
      }
    },
  };
}

export function fenceSpec(seed: number, len: number, color = "#E9E0D2"): CardSpec {
  const pickets = Math.max(3, Math.round(len / 0.22));
  const pw = len / pickets;
  const h = 0.42;
  const pts: Pt[] = [[len / 2, 0]];
  for (let i = pickets - 1; i >= 0; i--) {
    const x0 = -len / 2 + i * pw;
    pts.push([x0 + pw * 0.86, h * 0.82], [x0 + pw * 0.43, h], [x0, h * 0.82]);
  }
  pts.push([-len / 2, 0]);
  return {
    k: `fence-${color}-${len.toFixed(2)}`,
    outline: pts,
    base: color,
    seed,
    px: 384,
    print: (p) => {
      p.rect(-len / 2, h * 0.22, len, 0.06, shade(color, -0.1), 0, { lift: 0.5 });
      p.rect(-len / 2, h * 0.55, len, 0.06, shade(color, -0.1), 0, { lift: 0.5 });
      for (let i = 1; i < pickets; i++) p.line([[-len / 2 + i * pw, 0.02], [-len / 2 + i * pw, h * 0.8]], shade(color, -0.3), 0.012, 0.6);
    },
  };
}

export function lampSpec(seed: number, post = "#4E4134", glow = "#F2CF7A"): CardSpec {
  const h = 1.25;
  const outline: Pt[] = [
    [0.04, 0], [0.04, h - 0.26], [0.13, h - 0.26], [0.13, h - 0.04], [0, h + 0.06], [-0.13, h - 0.04], [-0.13, h - 0.26], [-0.04, h - 0.26], [-0.04, 0],
  ];
  return {
    k: `lamp-${post}-${glow}`,
    outline,
    base: post,
    seed,
    px: 256,
    print: (p) => {
      p.rect(-0.085, h - 0.22, 0.17, 0.14, glow, 0.02, { lift: 0.4 });
    },
  };
}

/** A board on a post with printed lettering. */
export function signSpec(k: string, lines: string[], opts: { w?: number; h?: number; board?: string; inkColor?: string; post?: string; size?: number } = {}): CardSpec {
  const w = opts.w ?? 1.6, bh = opts.h ?? 0.6, H = bh + 0.55;
  const board = opts.board ?? "#E9E0D2";
  const outline: Pt[] = [
    [0.05, 0], [0.05, H - bh], [w / 2, H - bh], [w / 2, H], [-w / 2, H], [-w / 2, H - bh], [-0.05, H - bh], [-0.05, 0],
  ];
  return {
    k,
    outline,
    base: opts.post ?? "#806B53",
    seed: 3,
    px: 768,
    print: (p) => {
      p.rect(-w / 2 + 0.02, H - bh + 0.02, w - 0.04, bh - 0.04, board, 0.04, { lift: 0.5 });
      p.rect(-w / 2 + 0.07, H - bh + 0.07, w - 0.14, bh - 0.14, shade(board, 0.25), 0.03, { lift: 0.35 });
      const size = opts.size ?? Math.min(0.2, (bh - 0.16) / (lines.length * 1.25));
      lines.forEach((s, i) => {
        const y = H - bh / 2 + ((lines.length - 1) / 2 - i) * size * 1.25;
        p.text(s, 0, y, i === 0 ? size : size * 0.72, opts.inkColor ?? "#292722", { weight: i === 0 ? 700 : 500 });
      });
    },
  };
}

/** A sail of nested landforms, stepped in value: height for the middle and back without raising terrain. */
export function hillSpec(seed: number, w: number, h: number, col: string): CardSpec {
  return {
    k: `hill-${seed}-${col}-${w}`,
    outline: shape.mound(w, h, 3 + Math.floor(rng(seed)() * 3), seed, 0.25),
    base: col,
    seed,
    px: 640,
    print: (p) => {
      const r = rng(seed + 9);
      for (let i = 0; i < 9; i++) {
        const x = (r() - 0.5) * w * 0.8, y = h * (0.15 + r() * 0.45);
        p.layer(shape.mound(w * 0.12, h * 0.16, 3, seed + i).map(([a, b]) => [a + x, b + y] as Pt), shade(col, -0.1), { lift: 0.5 });
      }
      for (let i = 0; i < 12; i++) p.circle((r() - 0.5) * w * 0.85, h * (0.1 + r() * 0.5), 0.03, shade(col, 0.2), { lift: 0.3 });
    },
  };
}

/* ------------------------------------------------------------------ placed pieces ----------------------------------- */

export function Tree({ at, seed, g = MEADOW, scale = 1, delay }: { at: [number, number]; seed: number; g?: Greens; scale?: number; delay?: number }) {
  return (
    <Pop at={at} delay={delay}>
      <Cross spec={treeSpec(seed % 6, g, scale)} spec2={treeSpec((seed + 3) % 6, g, scale)} rotY={(seed * 0.37) % 1.2} />
    </Pop>
  );
}

export function Pine({ at, seed, g = MOSS, scale = 1 }: { at: [number, number]; seed: number; g?: Greens; scale?: number }) {
  return (
    <Pop at={at}>
      <Cross spec={pineSpec(seed % 5, g, scale)} rotY={(seed * 0.53) % 1.4} />
    </Pop>
  );
}

export function Flat({ at, spec, rotY = 0, delay }: { at: [number, number]; spec: CardSpec; rotY?: number; delay?: number }) {
  // flats in a row (a backdrop of hills) share a plane: a tiny depth step, fixed by position, keeps overlapping ones
  // from flickering through each other (z-fighting)
  // (steps of 4 mm by position along the row: two flats close enough to overlap never share a step)
  const dz = ((((Math.floor(at[0] / 1.3) % 5) + 5) % 5) * 0.004);
  return (
    <Pop at={[at[0], at[1] + dz]} rotY={rotY} delay={delay}>
      <Card {...spec} />
    </Pop>
  );
}

/** Small paper birds crossing slowly above the world. */
export function Birds({ count = 3, seed = 1, color = "#4A3F36", center = [0, 0] as [number, number] }) {
  const group = useRef<THREE.Group>(null);
  const r = rng(seed);
  const birds = Array.from({ length: count }, () => ({ rad: 3 + r() * 4, speed: 0.08 + r() * 0.05, phase: r() * 6.28, y: 3.6 + r() * 1.4, flap: 5 + r() * 2 }));
  const wing: Pt[] = [[0, 0], [0.34, 0.1], [0.3, 0.16], [0, 0.05]];
  const spec: CardSpec = { k: `wing-${color}`, outline: wing, base: color, px: 128 };
  const rise = useContext(RiseContext);
  const size = useRef(0);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const out = rise.current.cover > Math.PI * 0.97 && rise.current.up && !rise.current.onLeaf;
    // on the turn from the contents to NIO they fly off, and in, instead of vanishing between two frames
    size.current = rise.current.snug ? Math.min(1, Math.max(0, size.current + (out ? dt : -dt) / 0.3)) : out ? 1 : 0;
    if (group.current) group.current.visible = size.current > 0;
    group.current?.children.forEach((b, i) => {
      b.scale.setScalar(Math.max(0.001, 0.8 * size.current));
      const o = birds[i];
      const a = o.phase + t * o.speed;
      b.position.set(center[0] + Math.cos(a) * o.rad, o.y + Math.sin(t * 0.7 + i) * 0.12, center[1] + Math.sin(a) * o.rad * 0.55);
      b.rotation.y = -a;
      const f = Math.sin(t * o.flap + i) * 0.6;
      (b.children[0] as THREE.Object3D).rotation.x = f;
      (b.children[1] as THREE.Object3D).rotation.x = -f;
    });
  });
  return (
    // flying, so not hinged to the page: hidden whenever the page isn't fully open (validate.ts: free)
    <group ref={group} userData={{ free: "birds" }}>
      {birds.map((_, i) => (
        <group key={i} scale={0.8}>
          <group rotation={[0, 0, 0]}>
            <Card {...spec} rotation={[-Math.PI / 2, 0, 0]} thickness={0.01} />
          </group>
          <group>
            <Card {...spec} rotation={[-Math.PI / 2, Math.PI, 0]} thickness={0.01} />
          </group>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ layout rules (docs/book-scene-standard.md) ----- */

/** The panel a point lies on: the two pages ([-9, 0], [0, 9]) and each fold-out panel after them ([9, 18], ...). */
export function panelOf(x: number): [number, number] {
  const k = Math.floor((x + 9) / 9);
  return [k * 9 - 9, k * 9];
}

/** Keeps a piece `half` wide on its own panel, `inset` clear of the gutter, the creases and the paper's edge. */
export function onPanel(x: number, half: number, inset = 0.12) {
  const [a, b] = panelOf(x);
  const lo = a + inset + half, hi = b - inset - half;
  return lo > hi ? (a + b) / 2 : Math.min(hi, Math.max(lo, x));
}

export type Footprint = { x: number; z: number; r: number };

/**
 * Filler that reads as placed by hand: drops (never moves, so the rest keep their places) any scattered piece that
 * would stand in the gutter or a crease, hang off the paper, sit inside a landmark, or cut through a filler piece
 * kept before it. Returns the indices to keep.
 */
export function declutter(items: Footprint[], solid: Footprint[] = [], opts: { x1?: number; gap?: number } = {}) {
  const x1 = opts.x1 ?? 9;
  const gap = opts.gap ?? 0.05;
  const kept: Footprint[] = [];
  const out: number[] = [];
  items.forEach((it, i) => {
    const [a, b] = panelOf(it.x);
    // a card turned a little reaches further sideways than its footprint: half again, at the gutter and edges
    const side = it.r * 1.6;
    if (it.x - side < a + 0.05 || it.x + side > b - 0.05 || it.x + side > x1 - 0.05) return;
    if (it.z - it.r < -5.95 || it.z + it.r * 0.5 > 5.95) return;
    if (solid.some((o) => Math.hypot(o.x - it.x, o.z - it.z) < o.r + it.r * 0.8)) return;
    if (kept.some((o) => Math.hypot(o.x - it.x, o.z - it.z) < o.r + it.r + gap)) return;
    kept.push(it);
    out.push(i);
  });
  return out;
}

/* ------------------------------------------------------------------ scatter ----------------------------------------- */

export type Keepout = { x: number; z: number; r: number } | { path: Pt[]; r: number };

/** Seeded scatter with minimum spacing and keep-out areas (landmarks, paths). */
export function scatter(seed: number, n: number, area: { x0: number; x1: number; z0: number; z1: number }, keep: Keepout[], minGap = 0.7) {
  const r = rng(seed);
  const out: Pt[] = [];
  let tries = 0;
  while (out.length < n && tries < n * 60) {
    tries++;
    const x = area.x0 + r() * (area.x1 - area.x0);
    const z = area.z0 + r() * (area.z1 - area.z0);
    if (Math.abs(x) < 0.25) continue; // the gutter crease
    if (keep.some((k) => ("path" in k ? nearPath(x, z, k.path, k.r) : Math.hypot(x - k.x, z - k.z) < k.r))) continue;
    if (out.some(([a, b]) => Math.hypot(a - x, b - z) < minGap)) continue;
    out.push([x, z]);
  }
  return out;
}

/** Whether (x, z) lies within r of the path: the same answer as distToPath(...) < r, skipping far segments. */
const boxes = new WeakMap<Pt[], number[]>();
export function nearPath(x: number, z: number, path: Pt[], r: number) {
  let b = boxes.get(path);
  if (!b) {
    // per segment: its bounding box, to rule it out without the projection
    b = [];
    for (let i = 0; i < path.length - 1; i++) {
      const [ax, az] = path[i], [bx, bz] = path[i + 1];
      b.push(Math.min(ax, bx), Math.max(ax, bx), Math.min(az, bz), Math.max(az, bz));
    }
    boxes.set(path, b);
  }
  const r2 = r * r;
  for (let i = 0; i < path.length - 1; i++) {
    if (x < b[i * 4] - r || x > b[i * 4 + 1] + r || z < b[i * 4 + 2] - r || z > b[i * 4 + 3] + r) continue;
    const [ax, az] = path[i], [bx, bz] = path[i + 1];
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const ex = x - (ax + t * dx), ez = z - (az + t * dz);
    if (ex * ex + ez * ez < r2) return true;
  }
  return false;
}

export function distToPath(x: number, z: number, path: Pt[]) {
  let best = Infinity;
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, az] = path[i], [bx, bz] = path[i + 1];
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - (ax + t * dx), z - (az + t * dz)));
  }
  return best;
}

/** Smooth a polyline (open) for paths. */
export function smoothPath(pts: Pt[], samples = 8): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < samples; k++) {
      const t = k / samples, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/* ------------------------------------------------------------------ ground printing --------------------------------- */

// Ground prints are painted in world units, so their resolution is free: phones (touch screens) print at 70 %
// (1680 x 1120, still above what a portrait screen shows of a page) for half the painting time and GPU memory.
const GROUND_RES = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches ? 0.7 : 1;
export const SPREAD = { w: 18, d: 12, px: Math.round(2400 * GROUND_RES), py: Math.round(1600 * GROUND_RES) };

export type Ground = {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  /** Spread units to pixels. */
  gx: (x: number) => number;
  gz: (z: number) => number;
  s: number;
  rand: () => number;
};

export type GroundOpts = {
  /** Left edge of this canvas in world units (the spread starts at -9). */
  x0?: number;
  /** Width in world units (18 for the spread, 9 for a fold-out panel). */
  width?: number;
};

/**
 * Print a page surface. `paint` draws in world coordinates, so one painter can print the spread and every fold-out
 * panel: each canvas just shows its own window, and the same seed keeps torn edges and paths aligned across seams.
 */
export function makeGround(seed: number, paper: string, paint: (g: Ground) => void, opts: GroundOpts = {}) {
  const x0 = opts.x0 ?? -SPREAD.w / 2;
  const width = opts.width ?? SPREAD.w;
  const s = SPREAD.px / SPREAD.w;
  const W = Math.round(width * s), H = SPREAD.py;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d")!;
  const g: Ground = { ctx, W, H, gx: (x) => (x - x0) * s, gz: (z) => (z + SPREAD.d / 2) * s, s, rand: rng(seed) };
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);
  const t0 = performance.now();
  mottle(ctx, W, H, rng(seed + 1000 + Math.round(x0)), 0.06);
  const t1 = performance.now();
  paint(g);
  const t2 = performance.now();
  fibre(ctx, W, H, rng(seed + 2000 + Math.round(x0)), 0.8);
  if (typeof location !== "undefined" && location.search.includes("perf")) {
    performance.measure(`ground-mottle:${seed}`, { start: t0, end: t1 });
    performance.measure(`ground-paint:${seed}`, { start: t1, end: t2 });
    performance.measure(`ground-fibre:${seed}`, { start: t2 });
  }
  const crease = (cx: number, half: number, a: number) => {
    const gut = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
    gut.addColorStop(0, "rgba(90,60,35,0)");
    gut.addColorStop(0.45, `rgba(90,60,35,${a / 2})`);
    gut.addColorStop(0.5, `rgba(80,50,28,${a})`);
    gut.addColorStop(0.55, `rgba(90,60,35,${a / 2})`);
    gut.addColorStop(1, "rgba(90,60,35,0)");
    ctx.fillStyle = gut;
    ctx.fillRect(cx - half, 0, half * 2, H);
  };
  if (x0 < 0 && x0 + width > 0) crease(g.gx(0), s * 1.1, 0.2); // the gutter
  else {
    crease(0, s * 0.25, 0.12); // fold-out creases at both edges
    crease(W, s * 0.25, 0.12);
  }
  return cv;
}

/** A torn-paper region: jittered edge with a pale fibrous fringe. */
export function torn(g: Ground, pts: Pt[], fill: string, opts: { fringe?: number; jitter?: number } = {}) {
  const { ctx, gx, gz, rand, s } = g;
  const j = (opts.jitter ?? 0.06) * s;
  const ring: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const steps = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) * 6));
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      ring.push([gx(a[0] + (b[0] - a[0]) * t) + (rand() - 0.5) * j, gz(a[1] + (b[1] - a[1]) * t) + (rand() - 0.5) * j]);
    }
  }
  const trace = () => {
    ctx.beginPath();
    ring.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };
  ctx.save();
  ctx.shadowColor = "rgba(84,46,22,0.22)";
  ctx.shadowBlur = s * 0.05;
  ctx.shadowOffsetX = s * 0.02;
  ctx.shadowOffsetY = s * 0.03;
  ctx.strokeStyle = "rgba(252,247,236,0.95)";
  ctx.lineWidth = (opts.fringe ?? 0.05) * s;
  trace();
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = fill;
  trace();
  ctx.fill();
  // printed texture inside: soft value drift
  ctx.save();
  trace();
  ctx.clip();
  for (let i = 0; i < 14; i++) {
    const x = ring[Math.floor(rand() * ring.length)][0], y = ring[Math.floor(rand() * ring.length)][1];
    const r = s * (0.4 + rand() * 1.2);
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rand() > 0.5 ? "rgba(255,250,236,0.10)" : "rgba(60,40,20,0.07)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}

/** A printed path: pale fringe, then the band, then a dashed centre of stepping marks. */
export function paperPath(g: Ground, pts: Pt[], width: number, color: string, dash?: string) {
  const { ctx, gx, gz, s } = g;
  const sm = smoothPath(pts, 10);
  const trace = () => {
    ctx.beginPath();
    sm.forEach(([x, z], i) => (i ? ctx.lineTo(gx(x), gz(z)) : ctx.moveTo(gx(x), gz(z))));
  };
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(252,247,236,0.95)";
  ctx.lineWidth = (width + 0.1) * s;
  ctx.shadowColor = "rgba(84,46,22,0.2)";
  ctx.shadowBlur = s * 0.05;
  ctx.shadowOffsetY = s * 0.02;
  trace();
  ctx.stroke();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = color;
  ctx.lineWidth = width * s;
  trace();
  ctx.stroke();
  if (dash) {
    ctx.setLineDash([s * 0.12, s * 0.22]);
    ctx.strokeStyle = dash;
    ctx.lineWidth = s * 0.05;
    trace();
    ctx.stroke();
  }
  ctx.restore();
  return sm;
}

/** Printed folio numbers at the page corners, like a real book. */
export function folios(g: Ground, left: string, right: string, color = "rgba(41,39,34,0.45)") {
  const { ctx, gx, gz, s } = g;
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `italic 500 ${s * 0.22}px Georgia, serif`;
  ctx.textAlign = "left";
  ctx.fillText(left, gx(-8.6), gz(5.7));
  ctx.textAlign = "right";
  ctx.fillText(right, gx(8.6), gz(5.7));
  ctx.restore();
}

/* ------------------------------------------------------------------ idle motion ------------------------------------- */

let reducedMotion: boolean | null = null;
export const prefersReduced = () => {
  if (reducedMotion === null) reducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reducedMotion;
};

/** Turns its children slowly about the vertical axis (a paper globe, a carousel). */
export function Spin({ speed = 0.3, children }: { speed?: number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (g.current && !prefersReduced()) g.current.rotation.y += Math.min(dt, 0.05) * speed;
  });
  return <group ref={g}>{children}</group>;
}

/** Rocks its children gently about a horizontal axis at their base (fronds in a breeze, a hanging lantern). */
export function Sway({ amp = 0.04, speed = 0.9, phase = 0, axis = "z", children }: { amp?: number; speed?: number; phase?: number; axis?: "x" | "z"; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current || prefersReduced()) return;
    g.current.rotation[axis] = Math.sin(state.clock.elapsedTime * speed + phase) * amp;
  });
  return <group ref={g}>{children}</group>;
}

/** Water in motion: its children swell (scale up from their base, so they never dip under the paper) and drift a little. */
export function Swell({ amp = 0.05, drift = 0.05, speed = 0.8, phase = 0, children }: { amp?: number; drift?: number; speed?: number; phase?: number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current || prefersReduced()) return;
    const t = state.clock.elapsedTime * speed + phase;
    g.current.scale.y = 1 + Math.sin(t) * amp;
    g.current.position.x = Math.sin(t * 0.5) * drift;
  });
  return <group ref={g}>{children}</group>;
}

/** Moves its children back and forth along x (a crab scuttling, a boat on a swell): `range` either side of its place. */
export function Drift({ range = 0.4, speed = 0.6, phase = 0, children }: { range?: number; speed?: number; phase?: number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current || prefersReduced()) return;
    g.current.position.x = Math.sin(state.clock.elapsedTime * speed + phase) * range;
  });
  return <group ref={g}>{children}</group>;
}
