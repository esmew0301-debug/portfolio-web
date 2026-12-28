"use client";

// Posse.io chapter cover: a San Diego beach at La Jolla. The focal piece is a sea lion sitting up on a layered coastal
// rock at the waterline, nodding and waving a flipper. Behind it the Pacific comes in as rows of cut-paper waves that
// swell and drift, with sandstone bluffs and their sea caves; in front, sand with tide pools, shells, a lifeguard
// tower and a beach umbrella. Built for this world only (docs/book-scene-standard.md): no shared village pieces.

import type { ReactNode } from "react";
import { BoxFold, Card, Cross, Hotspot, Pop, type CardSpec } from "../pieces";
import { rng, shade, shape, smooth, type Pt } from "../paper";
import { Birds, Drift, Sway, Swell, makeGround, torn, type Ground } from "../kit";
import { Bar } from "../journey/bicycle";
import { OpenSign, type CoverView } from "./previews";

/* ------------------------------------------------------------------ palette ----------------------------------------- */

export const BEACH = {
  sand: "#EADCBC",
  wetSand: "#D8C49C",
  deep: "#3D6C8C",
  sea: "#5A90AE",
  shallow: "#86BCCB",
  surf: "#B9DCDC",
  foam: "#F7F4EA",
  rock: "#857A70",
  rockDark: "#675D55",
  bluff: "#D4A877",
  seal: "#8E6747",
  belly: "#CCA477",
  ink: "#2F3A40",
  coral: "#E0775A",
};

export const POSSE_COVER_VIEW: CoverView = {
  target: [-0.4, 1.3, -0.7], dist: 24.5, pitch: 0.5, yaw: 0.02,
  portrait: { target: [-2.4, 1.6, -0.3], dist: 19, pitch: 0.42, yaw: 0.04 },
};
export const POSSE_COVER_ANCHORS: Record<string, [number, number, number]> = { open: [6.2, 1.6, 3.1] };

/** The waterline across the spread (z at x): the sea lies behind it, the sand in front. */
const shore = (x: number) => -0.95 + Math.sin(x * 0.55 + 0.8) * 0.22 + Math.sin(x * 1.3) * 0.07;

/* ------------------------------------------------------------------ the printed beach ------------------------------- */

function star(cx: number, cz: number, r: number, rot = 0): Pt[] {
  return Array.from({ length: 10 }, (_, i) => {
    const a = rot + (i / 10) * Math.PI * 2;
    const k = i % 2 ? r * 0.42 : r;
    return [cx + Math.cos(a) * k, cz + Math.sin(a) * k] as Pt;
  });
}
function blob(cx: number, cz: number, rx: number, rz: number, seed: number, n = 12): Pt[] {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 0.85 + r() * 0.3;
    return [cx + Math.cos(a) * rx * k, cz + Math.sin(a) * rz * k] as Pt;
  });
}
function fill(g: Ground, pts: Pt[], color: string) {
  const { ctx, gx, gz } = g;
  ctx.fillStyle = color;
  ctx.beginPath();
  pts.forEach(([x, z], i) => (i ? ctx.lineTo(gx(x), gz(z)) : ctx.moveTo(gx(x), gz(z))));
  ctx.closePath();
  ctx.fill();
}

/** A tide pool: a torn basin of clear water with a starfish, anemones and pebbles printed in it. */
function tidePool(g: Ground, cx: number, cz: number, rx: number, rz: number, seed: number) {
  torn(g, blob(cx, cz, rx + 0.16, rz + 0.12, seed), "#A99B89", { jitter: 0.05 });
  torn(g, blob(cx, cz, rx, rz, seed + 1), "#7FB5B9", { jitter: 0.04 });
  torn(g, blob(cx - rx * 0.15, cz + rz * 0.1, rx * 0.6, rz * 0.55, seed + 2), "#9CCBC8", { jitter: 0.03 });
  const r = rng(seed + 3);
  fill(g, star(cx + rx * 0.35, cz - rz * 0.2, 0.17, r()), "#E07A4F");
  fill(g, star(cx - rx * 0.45, cz + rz * 0.25, 0.12, r()), "#C9566A");
  for (let i = 0; i < 4; i++) {
    const x = cx + (r() - 0.5) * rx * 1.2, z = cz + (r() - 0.5) * rz * 1.1;
    fill(g, blob(x, z, 0.08, 0.08, seed + 10 + i, 8), "#5E9C7A");
    fill(g, blob(x, z, 0.035, 0.035, seed + 20 + i, 6), "#F0B6A8");
  }
  for (let i = 0; i < 7; i++) fill(g, blob(cx + (r() - 0.5) * rx * 1.5, cz + (r() - 0.5) * rz * 1.4, 0.05, 0.035, seed + 30 + i, 6), "#C8BBA6");
}

function shellPrint(g: Ground, x: number, z: number, r: number, color: string, rot: number) {
  const { ctx, gx, gz, s } = g;
  ctx.save();
  ctx.translate(gx(x), gz(z));
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, r * s * 0.3);
  ctx.arc(0, r * s * 0.3, r * s, Math.PI * 1.1, Math.PI * 1.9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(120,90,70,0.5)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const a = Math.PI * (1.1 + i * 0.16);
    ctx.beginPath();
    ctx.moveTo(0, r * s * 0.3);
    ctx.lineTo(Math.cos(a) * r * s, r * s * 0.3 + Math.sin(a) * r * s);
    ctx.stroke();
  }
  ctx.restore();
}

export function paintPosseCover() {
  return makeGround(813, BEACH.sand, (g: Ground) => {
    const { ctx, gx, gz, s } = g;
    const xs = Array.from({ length: 49 }, (_, i) => -9.6 + i * 0.4);
    const band = (off: number): Pt[] => xs.map((x) => [x, shore(x) + off] as Pt);
    // wet sand, then the sea in bands of depth, then the line of surf on the sand
    torn(g, [[-9.6, -6.4], [9.6, -6.4], ...band(0.95).reverse()], BEACH.wetSand, { jitter: 0.05 });
    torn(g, [[-9.6, -6.4], [9.6, -6.4], ...band(0.18).reverse()], BEACH.surf, { jitter: 0.06 });
    torn(g, [[-9.6, -6.4], [9.6, -6.4], ...band(-0.25).reverse()], BEACH.shallow, { jitter: 0.06 });
    torn(g, [[-9.6, -6.4], [9.6, -6.4], ...band(-1.6).reverse()], BEACH.sea, { jitter: 0.08 });
    torn(g, [[-9.6, -6.4], [9.6, -6.4], ...band(-3.6).reverse()], BEACH.deep, { jitter: 0.08 });
    // ripples on the water and a lacy wash on the sand
    ctx.strokeStyle = "rgba(255,255,255,0.42)";
    ctx.lineWidth = Math.max(1, s * 0.025);
    for (let z = -5.8; z < -1.2; z += 0.55)
      for (let x = -8.8 + ((z * 7) % 1.3); x < 8.8; x += 1.6) {
        ctx.beginPath();
        ctx.arc(gx(x), gz(z), s * 0.22, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = Math.max(1, s * 0.035);
    ctx.beginPath();
    xs.forEach((x, i) => {
      const z = shore(x) + 0.3 + Math.sin(x * 4.1) * 0.05;
      if (i) ctx.lineTo(gx(x), gz(z));
      else ctx.moveTo(gx(x), gz(z));
    });
    ctx.stroke();
    // tide pools among the rocks
    tidePool(g, 2.9, 2.4, 0.85, 0.5, 41);
    tidePool(g, -6.4, 3.4, 0.75, 0.42, 47);
    tidePool(g, -0.9, 4.6, 0.55, 0.3, 53);
    // a striped towel under the umbrella
    ctx.save();
    ctx.translate(gx(2.05), gz(1.45));
    ctx.rotate(-0.12);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? "#F4EDE0" : "#5E8FB0";
      ctx.fillRect(-s * 0.55 + i * s * 0.183, -s * 0.32, s * 0.185, s * 0.64);
    }
    ctx.restore();
    // footprints from the towel to the water
    ctx.fillStyle = "rgba(150,120,85,0.35)";
    for (let i = 0; i < 9; i++) {
      const x = 1.2 - i * 0.28, z = 1.25 - i * 0.2 + Math.sin(i) * 0.05;
      ctx.beginPath();
      ctx.ellipse(gx(x + (i % 2 ? 0.07 : -0.07)), gz(z), s * 0.045, s * 0.07, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    // shells and pebbles on the sand
    const r = rng(817);
    for (let i = 0; i < 26; i++) {
      const x = -8.6 + r() * 17.2, z = 0.6 + r() * 5.0;
      if (Math.abs(x) < 0.25) continue;
      if (i % 3) shellPrint(g, x, z, 0.08 + r() * 0.05, ["#F2D7C8", "#EBC9A8", "#F5E9DC"][i % 3], r() * 6);
      else fill(g, blob(x, z, 0.06, 0.045, 900 + i, 7), "#C7B9A3");
    }
  });
}

/* ------------------------------------------------------------------ pieces ------------------------------------------ */

/** A run of breaking waves: crests that rise slowly and break steeply forward, darker below, a foam lip on top. */
function waveSpec(seed: number, w: number, h: number, col: string, period: number): CardSpec {
  const r = rng(seed);
  const n = Math.max(2, Math.round(w / period));
  const ph = r();
  const top = (x: number) => {
    const t = (((((x + w / 2) / w) * n + ph) % 1) + 1) % 1;
    const f = t < 0.78 ? Math.pow(Math.sin((t / 0.78) * (Math.PI / 2)), 2.4) : Math.pow(1 - (t - 0.78) / 0.22, 1.6);
    return h * (0.5 + 0.5 * f) * (0.9 + 0.1 * Math.sin(x * 0.9 + seed));
  };
  const steps = n * 16;
  const ridge: Pt[] = Array.from({ length: steps + 1 }, (_, i) => {
    const x = w / 2 - (i / steps) * w;
    return [x, top(x)] as Pt;
  });
  return {
    k: `posse-wave-${seed}-${w}-${h.toFixed(3)}`,
    outline: [[w / 2, 0], ...ridge, [-w / 2, 0]],
    base: col,
    seed,
    px: 768,
    print: (p) => {
      p.layer([[w / 2, 0], ...ridge.map(([x, y]) => [x, y * 0.6] as Pt), [-w / 2, 0]], shade(col, -0.1), { lift: 0.5 });
      p.layer([[w / 2, 0], ...ridge.map(([x, y]) => [x, y * 0.28] as Pt), [-w / 2, 0]], shade(col, -0.2), { lift: 0.4 });
      // foam lip: a band hugging the crest line, thicker where each wave breaks
      p.layer([...ridge, ...ridge.slice().reverse().map(([x, y]) => [x, y - h * (0.07 + 0.08 * (y / h - 0.5))] as Pt)], BEACH.foam, { lift: 0.6 });
      for (let i = 0; i < n * 4; i++) {
        const x = (r() - 0.5) * w * 0.95;
        p.circle(x, top(x) - h * (0.2 + r() * 0.25), 0.02 + r() * 0.025, "rgba(255,255,255,0.65)");
      }
    },
  };
}

/** One row of the sea: on each page two runs of waves, staggered a little in depth so the row never reads as a wall. */
function WaveRow({ z, h, col, seed, delay }: { z: number; h: number; col: string; seed: number; delay: number }) {
  const r = rng(seed * 31);
  const runs: { a: number; b: number; dz: number; h: number; period: number }[] = [];
  for (const side of [-1, 1]) {
    const a = side < 0 ? -8.75 : 0.15, b = side < 0 ? -0.15 : 8.75;
    const m = a + (b - a) * (0.38 + r() * 0.24);
    runs.push({ a, b: m + 0.15, dz: side * 0.1, h: h * (0.9 + r() * 0.2), period: 0.95 + r() * 0.5 });
    runs.push({ a: m - 0.15, b, dz: -side * 0.1, h: h * (0.9 + r() * 0.2), period: 0.95 + r() * 0.5 });
  }
  return (
    <>
      {runs.map((u, i) => {
        const w = Number((u.b - u.a).toFixed(2));
        return (
          <Pop key={i} at={[(u.a + u.b) / 2, z + u.dz]} delay={delay + i * 0.02} name={`posse-wave-${seed}-${i}`}>
            <Swell amp={0.07} drift={0.05} speed={0.8 + ((seed + i) % 3) * 0.14} phase={seed * 1.7 + i * 2.1}>
              <Card {...waveSpec(seed * 10 + i, w, u.h, col, u.period)} />
            </Swell>
          </Pop>
        );
      })}
    </>
  );
}

/** La Jolla's sandstone bluffs: steep eroded faces, wavy strata, scrub along the top, sea caves at the waterline. */
function bluffSpec(seed: number, w: number, h: number, caves: number): CardSpec {
  const r = rng(seed);
  const top: Pt[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const edge = Math.min(1, Math.min(t, 1 - t) * 5.5);
    const env = edge * edge * (3 - 2 * edge);
    top.push([w / 2 - t * w, Math.max(0.05, h * (0.12 + 0.88 * env) * (0.93 + r() * 0.1))]);
  }
  const outline: Pt[] = [[w / 2, 0], ...top, [-w / 2, 0]];
  const sand = "#D8A877";
  return {
    k: `posse-bluff-${seed}-${w}`,
    outline,
    base: sand,
    seed,
    px: 768,
    print: (p) => {
      // wavy strata: lighter and darker bands of sandstone
      for (let i = 1; i < 7; i++) {
        const y0 = (h * i) / 7.5, ph = r() * 6;
        const line = Array.from({ length: 13 }, (_, k) => [w / 2 - (k / 12) * w, y0 + Math.sin(k * 0.9 + ph) * h * 0.035] as Pt);
        p.layer([...line, ...line.slice().reverse().map(([x, y]) => [x, y - h * 0.07] as Pt)], shade(sand, i % 2 ? -0.12 : 0.1), { lift: 0.35 });
      }
      // vertical erosion streaks
      for (let i = 0; i < 9; i++) {
        const x = (r() - 0.5) * w * 0.85, y = h * (0.2 + r() * 0.5);
        p.ink([[x - 0.03, y], [x + 0.03, y], [x + 0.015, y - h * 0.3], [x - 0.02, y - h * 0.3]], "#9C6E48", 0.35);
      }
      // scrub along the top edge
      for (let i = 0; i < 9; i++) {
        const t = 0.12 + (i / 8) * 0.76, x = w / 2 - t * w;
        const y = top[Math.round(t * 14)][1];
        p.layer(shape.mound(w * 0.14, h * 0.12, 3, seed + i).map(([a, b]) => [a + x, y - h * 0.06 + b] as Pt), i % 2 ? "#7E8C5C" : "#94A06B", { lift: 0.5 });
      }
      for (let i = 0; i < caves; i++) {
        const cx = -w * 0.28 + (i / Math.max(1, caves - 1)) * w * 0.5, cw = 0.3 + r() * 0.18, ch = 0.42 + r() * 0.22;
        p.layer(shape.roundTop(cw, ch, cw * 0.48).map(([x, y]) => [x + cx, y] as Pt), "#4A3E36", { lift: 0.7 });
      }
    },
  };
}

/** A coastal rock as a stack of torn cards, barnacles and a band of weed at the tide line. */
function rockCard(k: string, w: number, h: number, seed: number, base: string, flatTop = 0): CardSpec {
  const r = rng(seed);
  let outline = shape.mound(w, h, 4, seed, 0.3);
  if (flatTop) outline = outline.map(([x, y]) => [x, Math.abs(x) < flatTop && y > h * 0.8 ? h * (0.92 + 0.04 * Math.cos(x * 6)) : y] as Pt);
  return {
    k,
    outline,
    base,
    seed,
    px: 512,
    print: (p) => {
      p.layer(shape.mound(w * 0.9, h * 0.42, 4, seed + 4), "#5D7350", { lift: 0.5 });
      p.layer(shape.mound(w * 0.82, h * 0.22, 5, seed + 6), shade(base, -0.25), { lift: 0.4 });
      for (let i = 0; i < 4; i++) {
        const x = (r() - 0.5) * w * 0.6, y = h * (0.45 + r() * 0.35);
        p.poly([[x - w * 0.12, y], [x + w * 0.02, y + h * 0.18], [x + w * 0.1, y - h * 0.02]], shade(base, i % 2 ? 0.16 : -0.1), { lift: 0.5 });
      }
      for (let i = 0; i < 10; i++) p.circle((r() - 0.5) * w * 0.75, h * (0.25 + r() * 0.2), 0.018 + r() * 0.012, "#E8E1D2");
    },
  };
}

/* ---- the sea lion ---- */

// side profile facing +x, sitting up on y = 0 (its rock), about 1.45 tall before scaling
const SEAL_BODY: Pt[] = smooth(
  [[0.24, 0.0], [0.34, 0.24], [0.38, 0.55], [0.32, 0.86], [0.2, 1.1], [0.06, 1.2], [-0.06, 1.08], [-0.16, 0.8], [-0.32, 0.5], [-0.56, 0.26], [-0.82, 0.12], [-1.0, 0.04], [-0.9, 0.0], [-0.3, 0.0]],
  6,
).map(([x, y]) => [x, Math.max(0, y)] as Pt);
// the head, about the neck it nods on: a round crown and a short, blunt muzzle
const SEAL_HEAD: Pt[] = smooth(
  [[-0.02, -0.1], [-0.15, 0.02], [-0.17, 0.17], [-0.09, 0.3], [0.05, 0.36], [0.19, 0.33], [0.29, 0.26], [0.4, 0.22], [0.45, 0.15], [0.4, 0.08], [0.27, 0.05], [0.14, -0.04]],
  6,
);
const SEAL_FLIPPER: Pt[] = smooth([[-0.04, 0.06], [0.08, 0.04], [0.2, -0.22], [0.36, -0.42], [0.42, -0.5], [0.2, -0.5], [0.06, -0.34], [-0.06, -0.08]], 5);
const SEAL_TAIL: Pt[] = [[-0.8, 0.08], [-1.06, 0.3], [-1.14, 0.2], [-1.28, 0.14], [-1.2, 0.02], [-0.86, 0.01]];

const sealBody = (tone: number): CardSpec => ({
  k: `posse-seal-body-${tone}`,
  outline: SEAL_BODY,
  base: shade(BEACH.seal, tone),
  px: 512,
  backPrint: true,
  print: tone
    ? undefined
    : (p) => {
        p.layer([[0.24, 0.01], [0.34, 0.26], [0.37, 0.56], [0.3, 0.86], [0.18, 1.04], [0.12, 0.8], [0.16, 0.4], [0.1, 0.02]], BEACH.belly, { lift: 0.5 });
        p.line([[-0.06, 1.0], [-0.18, 0.74], [-0.34, 0.48], [-0.6, 0.26]], shade(BEACH.seal, 0.3), 0.04, 0.6);
      },
});
const SEAL_HEAD_SPEC: CardSpec = {
  k: "posse-seal-head",
  outline: SEAL_HEAD,
  base: BEACH.seal,
  px: 512,
  backPrint: true,
  print: (p) => {
    // pale muzzle, big shiny eye, round nose, a small smile and whiskers
    p.layer([[0.2, 0.06], [0.34, 0.06], [0.44, 0.12], [0.43, 0.2], [0.32, 0.22], [0.2, 0.16]], BEACH.belly, { lift: 0.4 });
    p.circle(0.09, 0.2, 0.072, "#1E1A18", { lift: 0.5 });
    p.circle(0.11, 0.225, 0.024, "#FFFFFF");
    p.circle(0.07, 0.18, 0.01, "#FFFFFF");
    p.circle(0.43, 0.17, 0.04, "#1E1A18", { lift: 0.3 });
    p.line([[0.28, 0.1], [0.34, 0.085], [0.4, 0.1]], "#3A2A20", 0.014, 0.9);
    for (let i = 0; i < 3; i++) {
      p.circle(0.31 + i * 0.035, 0.155 - i * 0.008, 0.009, "#5A4030");
      p.line([[0.33 + i * 0.035, 0.15 - i * 0.012], [0.52, 0.19 - i * 0.045]], "#F7EFE2", 0.009, 0.95);
    }
    p.line([[-0.08, 0.24], [-0.05, 0.19]], "#3A2A20", 0.018, 0.8);
    p.circle(0.19, 0.12, 0.035, "rgba(232,140,118,0.5)");
  },
};
const SEAL_FLIPPER_SPEC: CardSpec = { k: "posse-seal-flipper", outline: SEAL_FLIPPER, base: shade(BEACH.seal, -0.12), px: 256, backPrint: true };
const SEAL_FLIPPER_FAR: CardSpec = { k: "posse-seal-flipper-far", outline: SEAL_FLIPPER, base: shade(BEACH.seal, -0.28), px: 256, backPrint: true };
const SEAL_TAIL_SPEC: CardSpec = { k: "posse-seal-tail", outline: SEAL_TAIL, base: shade(BEACH.seal, -0.18), px: 256, backPrint: true };

/** A sea lion sitting up: layered body for thickness, a head that nods and looks about, a front flipper that waves. */
function SeaLion({ scale = 1, phase = 0 }: { scale?: number; phase?: number }) {
  return (
    <group scale={scale}>
      <Card {...SEAL_FLIPPER_FAR} position={[0.14, 0.5, -0.1]} />
      <Card {...sealBody(-0.16)} position={[-0.02, 0, -0.07]} />
      <Card {...SEAL_TAIL_SPEC} position={[0, 0, -0.04]} />
      <Card {...sealBody(0)} />
      <group position={[0.06, 1.12, 0.035]} scale={1.18}>
        <Sway amp={0.12} speed={1.1} phase={phase}>
          <Card {...SEAL_HEAD_SPEC} />
        </Sway>
      </group>
      <group position={[0.18, 0.52, 0.075]}>
        <Sway amp={0.08} speed={1.9} phase={phase + 1}>
          <Card {...SEAL_FLIPPER_SPEC} />
        </Sway>
      </group>
    </group>
  );
}

/** The sea lion's rock: three torn cards stepped in depth, the middle one flattened on top for it to sit on. */
function SealRock({ at, w, h, seed, children, name, focal, delay = 0 }: { at: [number, number]; w: number; h: number; seed: number; children?: ReactNode; name: string; focal?: boolean; delay?: number }) {
  const d = w * 0.22;
  return (
    <Pop at={at} pivotZ={-d} delay={delay} name={name} focal={focal}>
      <Card {...rockCard(`posse-rock-${seed}-b`, w, h * 1.1, seed, BEACH.rockDark)} position={[0.05, 0, -d]} />
      <Card {...rockCard(`posse-rock-${seed}-m`, w * 0.86, h, seed + 1, BEACH.rock, w * 0.3)} />
      <Card {...rockCard(`posse-rock-${seed}-f`, w * 0.62, h * 0.5, seed + 2, shade(BEACH.rock, 0.1))} position={[-0.1, 0, d]} />
      <group position={[0, h * 0.9, 0.05]}>{children}</group>
    </Pop>
  );
}

const GULL: Pt[] = smooth([[0.2, 0.18], [0.12, 0.3], [0.02, 0.33], [-0.08, 0.3], [-0.3, 0.26], [-0.36, 0.2], [-0.2, 0.15], [-0.02, 0.12]], 5);
const GULL_SPEC: CardSpec = {
  k: "posse-gull",
  outline: [...GULL, [0.01, 0.12], [0.0, 0.0], [0.03, 0.0], [0.04, 0.12]],
  base: "#F4F1EA",
  px: 256,
  backPrint: true,
  print: (p) => {
    p.layer([[-0.06, 0.28], [-0.34, 0.24], [-0.3, 0.19], [-0.05, 0.2]], "#9AA3A8", { lift: 0.4 });
    p.poly([[0.17, 0.27], [0.3, 0.25], [0.17, 0.23]], "#E9B54A");
    p.circle(0.1, 0.28, 0.014, "#1E1A18");
    p.rect(0.0, 0, 0.04, 0.13, "#E9B54A");
  },
};

/** A small scallop shell standing in the sand. */
function shellSpec(seed: number, col: string): CardSpec {
  const r = 0.17;
  const arc: Pt[] = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (0.05 + (i / 10) * 0.9);
    const k = r * (i % 2 ? 0.92 : 1);
    return [Math.cos(a) * k, 0.03 + Math.sin(a) * k] as Pt;
  });
  const outline: Pt[] = [[0.03, 0], ...arc, [-0.03, 0]];
  return {
    k: `posse-shell-${seed}`,
    outline,
    base: col,
    px: 128,
    backPrint: true,
    print: (p) => {
      for (let i = 1; i < 6; i++) {
        const a = Math.PI * (0.95 - (i / 6) * 0.9);
        p.line([[0, 0.03], [Math.cos(a) * r * 0.95, 0.03 + Math.sin(a) * r * 0.95]], shade(col, -0.2), 0.008, 0.8);
      }
    },
  };
}

function umbrellaSpec(): CardSpec {
  const w = 1.7, h = 0.5;
  const top: Pt[] = Array.from({ length: 17 }, (_, i) => {
    const a = (i / 16) * Math.PI;
    return [Math.cos(a) * (w / 2), Math.sin(a) * h] as Pt;
  });
  const hem: Pt[] = Array.from({ length: 6 }, (_, i) => [-w / 2 + ((i + 0.5) / 6) * w, -0.06] as Pt);
  const outline: Pt[] = [...top, ...hem.flatMap((p, i) => [p, [-w / 2 + ((i + 1) / 6) * w, 0] as Pt]).slice(0, -1)];
  return {
    k: "posse-umbrella",
    outline,
    base: "#F6EFE3",
    px: 384,
    backPrint: true,
    print: (p) => {
      for (let i = 0; i < 6; i += 2) {
        const a0 = Math.PI - (i / 6) * Math.PI, a1 = Math.PI - ((i + 1) / 6) * Math.PI;
        p.poly([[0, 0.02], [Math.cos(a0) * w, Math.sin(a0) * h * 2], [Math.cos(a1) * w, Math.sin(a1) * h * 2], [0, -0.1]], BEACH.coral, { lift: 0.3 });
      }
    },
  };
}

function surfboardSpec(seed: number, col: string, stripe: string): CardSpec {
  const len = 1.55, w = 0.36;
  const outline: Pt[] = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const y = (Math.sin(a) * 0.5 + 0.5) * len;
    const k = Math.pow(Math.cos(a), 1) * (w / 2) * (y > len * 0.6 ? 1 - ((y - len * 0.6) / (len * 0.4)) * 0.55 : 1);
    return [k, y] as Pt;
  });
  return {
    k: `posse-board-${seed}`,
    outline: outline.map(([x, y]) => [x, Math.max(0, y - 0.05)] as Pt),
    base: col,
    px: 256,
    backPrint: true,
    print: (p) => {
      p.rect(-0.02, 0.1, 0.04, len - 0.3, stripe, 0.01);
      p.rect(-w / 2, len * 0.55, w, 0.08, stripe);
    },
  };
}

/** The lifeguard tower on its stilts, with a ramp up to the deck and a flag on the roof. */
function LifeguardTower() {
  const stilt = "#E9E3D6";
  return (
    <Hotspot id="tower">
      <Pop at={[5.5, -0.15]} pivotZ={-0.5} delay={0.14} name="posse-lifeguard">
        {[-0.42, 0.42].map((z) =>
          [-0.48, 0.48].map((x) => <Bar key={`${x}${z}`} k="posse-stilt" a={[x, 0.04]} b={[x, 1.2]} w={0.08} color={stilt} z={z} />),
        )}
        <Bar k="posse-brace" a={[-0.48, 0.25]} b={[0.48, 1.0]} w={0.04} color={stilt} z={0.42} />
        <Bar k="posse-ramp" a={[1.55, 0.12]} b={[0.5, 1.18]} w={0.24} color="#CDBA98" z={0.15} />
        <group position={[0, 1.2, 0]}>
          <Card k="posse-deck" outline={shape.rect(1.35, 1.1).map(([x, y]) => [x, y - 0.55] as Pt)} base="#CDBA98" px={128} rotation={[-Math.PI / 2, 0, 0]} />
          <BoxFold
            k="posse-cabin"
            w={1.05}
            d={0.82}
            h={0.78}
            wall="#F5F1E7"
            side="#6FA3C2"
            roof="#5E8FB0"
            facade={(p) => {
              p.rect(-0.525, 0, 1.05, 0.14, "#6FA3C2");
              p.rect(-0.4, 0.3, 0.8, 0.36, "#2F4D63", 0.03, { lift: 0.5 });
              p.rect(-0.38, 0.32, 0.36, 0.32, "#8FC1D6", 0.02);
              p.text("LIFEGUARD", 0, 0.17, 0.1, "#F5F1E7", { weight: 700, align: "center", spacing: 0.01 });
            }}
            seed={141}
          />
          <Bar k="posse-flagpole" a={[-0.4, 0.8]} b={[-0.4, 1.55]} w={0.035} color="#4E4134" />
          <group position={[-0.38, 1.52, 0]}>
            <Sway amp={0.12} speed={2.4} axis="x">
              <Card k="posse-flag" outline={[[0, 0], [0.42, -0.06], [0.4, -0.2], [0, -0.24]]} base="#D9534F" px={128} backPrint />
            </Sway>
          </group>
        </group>
      </Pop>
    </Hotspot>
  );
}

/* ---- small things on the sand ---- */

const CRAB = "#D9573F";
const CRAB_BODY: CardSpec = {
  k: "posse-crab-body",
  outline: smooth([[0.24, 0.16], [0.2, 0.27], [0.0, 0.31], [-0.2, 0.27], [-0.24, 0.16], [-0.12, 0.1], [0.12, 0.1]], 5),
  base: CRAB,
  px: 256,
  backPrint: true,
  print: (p) => {
    p.layer(smooth([[0.18, 0.2], [0.0, 0.29], [-0.18, 0.2], [0.0, 0.14]], 4), shade(CRAB, 0.15), { lift: 0.4 });
    p.line([[-0.05, 0.17], [0.0, 0.15], [0.05, 0.17]], "#5A2018", 0.012, 0.9);
  },
};
const CLAW: CardSpec = {
  k: "posse-crab-claw",
  outline: [[0, 0], [0.1, 0.06], [0.16, 0.16], [0.1, 0.13], [0.11, 0.2], [0.03, 0.14]],
  base: shade(CRAB, -0.08),
  px: 128,
  backPrint: true,
};

/** A red rock crab scuttling sideways along the sand, waving its claws. */
function Crab({ at, phase = 0 }: { at: [number, number]; phase?: number }) {
  return (
    <Pop at={at} delay={0.34} name="posse-crab">
      <Drift range={0.5} speed={0.55} phase={phase}>
        {[-1, 1].map((sx) =>
          [0, 1, 2].map((i) => (
            <Bar key={`${sx}${i}`} k="posse-crab-leg" a={[sx * (0.1 + i * 0.05), 0.15]} b={[sx * (0.24 + i * 0.07), 0.03]} w={0.03} color={shade(CRAB, -0.15)} z={-0.02 + i * 0.02} />
          )),
        )}
        <Card {...CRAB_BODY} />
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * 0.2, 0.24, 0.03]} scale={[sx, 1, 1]}>
            <Sway amp={0.25} speed={2.6} phase={phase + sx}>
              <Card {...CLAW} />
            </Sway>
          </group>
        ))}
        {[-0.06, 0.06].map((x) => (
          <group key={x}>
            <Bar k="posse-crab-stalk" a={[x, 0.28]} b={[x * 1.3, 0.37]} w={0.02} color={CRAB} z={0.02} />
            <mesh position={[x * 1.3, 0.38, 0.03]}>
              <sphereGeometry args={[0.025, 8, 6]} />
              <meshLambertMaterial color="#1E1A18" />
            </mesh>
          </group>
        ))}
      </Drift>
    </Pop>
  );
}

const SANDCASTLE = "#D9B887";
function castleSpec(k: string, w: number, h: number, towers: number[], gate: boolean, base: string): CardSpec {
  // a wall of height h with merlons, and towers (x positions) rising above it
  const tw = 0.26, th = h + 0.28;
  const top: Pt[] = [];
  const xs = [...towers].sort((a, b) => b - a);
  let x = w / 2;
  top.push([w / 2, 0]);
  const wall = (x0: number, x1: number) => {
    // merlons from x0 down to x1 (x0 > x1)
    const n = Math.max(1, Math.round((x0 - x1) / 0.16));
    for (let i = 0; i < n; i++) {
      const a = x0 - ((x0 - x1) * i) / n, b = x0 - ((x0 - x1) * (i + 0.5)) / n;
      top.push([a, h + 0.07], [b, h + 0.07], [b, h], [x0 - ((x0 - x1) * (i + 1)) / n, h]);
    }
  };
  for (const t of xs) {
    wall(x, t + tw / 2);
    top.push([t + tw / 2, th], [t + tw / 4, th + 0.06], [t, th], [t - tw / 4, th + 0.06], [t - tw / 2, th]);
    x = t - tw / 2;
  }
  wall(x, -w / 2);
  top.push([-w / 2, 0]);
  const outline = top.filter((p, i) => i === 0 || Math.hypot(p[0] - top[i - 1][0], p[1] - top[i - 1][1]) > 1e-4);
  return {
    k,
    outline,
    base,
    px: 384,
    print: (p) => {
      p.rect(-w / 2, 0, w, 0.08, shade(base, -0.15));
      for (const t of towers) p.rect(t - 0.04, th - 0.2, 0.08, 0.1, shade(base, -0.35), 0.03);
      if (gate) p.layer(shape.roundTop(0.2, 0.24, 0.1), shade(base, -0.38), { lift: 0.5 });
      for (let i = 0; i < 10; i++) p.circle((Math.sin(i * 7.3) * w) / 2.2, 0.1 + ((i * 0.37) % 1) * h * 0.8, 0.012, shade(base, 0.18));
    },
  };
}

/** A sandcastle with a shell on its gate, a little flag on top, and a bucket left beside it. */
function Sandcastle({ at }: { at: [number, number] }) {
  return (
    <Pop at={at} pivotZ={-0.2} delay={0.3} name="posse-sandcastle">
      <Card {...castleSpec("posse-castle-back", 0.95, 0.42, [-0.32, 0.32], false, shade(SANDCASTLE, -0.08))} position={[0, 0, -0.2]} />
      <Card {...castleSpec("posse-castle-keep", 0.5, 0.62, [0], false, SANDCASTLE)} position={[0, 0, -0.05]} />
      <Card {...castleSpec("posse-castle-front", 1.1, 0.26, [-0.42, 0.42], true, shade(SANDCASTLE, 0.06))} position={[0, 0, 0.12]} />
      <Bar k="posse-castle-pole" a={[0, 0.9]} b={[0, 1.2]} w={0.02} color="#6B5A4E" z={-0.05} />
      <group position={[0.01, 1.2, -0.05]}>
        <Sway amp={0.15} speed={2.2} axis="x">
          <Card k="posse-castle-flag" outline={[[0, 0], [0.2, -0.04], [0, -0.1]]} base={BEACH.coral} px={64} backPrint />
        </Sway>
      </group>
      <group position={[0.85, 0, 0.1]} rotation={[0, -0.3, 0]}>
        <Card k="posse-bucket" outline={[[-0.11, 0], [0.11, 0], [0.15, 0.26], [-0.15, 0.26]]} base="#5E8FB0" px={128} backPrint print={(p) => p.rect(-0.15, 0.2, 0.3, 0.04, "#F5F1E7")} />
        <Bar k="posse-spade" a={[0.2, 0.03]} b={[0.32, 0.42]} w={0.03} color="#F2C14E" z={0.04} />
      </group>
    </Pop>
  );
}

/* ------------------------------------------------------------------ the world --------------------------------------- */

const WAVES = [
  { z: -5.6, h: 1.0, col: BEACH.deep },
  { z: -4.5, h: 0.86, col: shade(BEACH.deep, 0.12) },
  { z: -3.4, h: 0.72, col: BEACH.sea },
  { z: -2.35, h: 0.56, col: shade(BEACH.sea, 0.18) },
  { z: -1.55, h: 0.38, col: BEACH.shallow },
];

export function PosseCoverWorld() {
  return (
    <>
      {/* the Pacific rolling in, row behind row */}
      {WAVES.map((w, i) => (
        <WaveRow key={i} z={w.z} h={w.h} col={w.col} seed={i + 1} delay={0.02 + i * 0.03} />
      ))}
      {/* sandstone bluffs with their sea caves, standing out of the water */}
      <Pop at={[6.75, -3.95]} delay={0.08} name="posse-bluff-r">
        <Card {...bluffSpec(31, 3.7, 2.4, 3)} />
      </Pop>
      <Pop at={[-7.35, -5.05]} delay={0.06} name="posse-bluff-l">
        <Card {...bluffSpec(32, 2.7, 1.75, 1)} />
      </Pop>
      {/* the focal point: a sea lion sitting up on its rock at the waterline, and a pup on a lower one */}
      <Hotspot id="sealion">
        <SealRock at={[-2.7, -0.3]} w={3.1} h={0.95} seed={61} name="posse-sealion" focal delay={0.12}>
          <group position={[0.25, 0, 0]}>
            <SeaLion scale={1.5} />
          </group>
        </SealRock>
        <SealRock at={[-6.0, 0.55]} w={1.7} h={0.55} seed={67} name="posse-pup" delay={0.18}>
          <group position={[0.05, 0, 0]}>
            <SeaLion scale={0.72} phase={2.4} />
          </group>
        </SealRock>
      </Hotspot>
      {/* rocks along the tide line, one with a gull keeping watch */}
      <Pop at={[1.05, -0.95]} delay={0.2} name="posse-gull-rock">
        <Card {...rockCard("posse-rock-g", 1.1, 0.55, 71, BEACH.rockDark)} />
        <group position={[0.05, 0.5, 0.03]} scale={1.3}>
          <Card {...GULL_SPEC} />
        </group>
      </Pop>
      {[[-8.15, -0.55, 1.0, 0.5, 73], [3.6, -1.05, 1.2, 0.45, 75], [8.2, -0.85, 1.0, 0.6, 77]].map(([x, z, w, h, s]) => (
        <Pop key={s} at={[x, z]} delay={0.22} name={`posse-rock-${s}`}>
          <Card {...rockCard(`posse-rock-${s}`, w, h, s, s % 4 === 1 ? BEACH.rock : BEACH.rockDark)} />
        </Pop>
      ))}
      {/* rocks around the tide pools */}
      {[[2.25, 1.95, 0.8, 0.35, 81], [3.55, 1.9, 0.6, 0.3, 83], [-6.9, 3.0, 0.7, 0.32, 85], [-1.2, 4.3, 0.5, 0.25, 87]].map(([x, z, w, h, s]) => (
        <Pop key={s} at={[x, z]} delay={0.26} name={`posse-pool-rock-${s}`}>
          <Card {...rockCard(`posse-pool-rock-${s}`, w, h, s, BEACH.rock)} />
        </Pop>
      ))}
      {/* the sand: tower, umbrella, surfboards, shells */}
      <LifeguardTower />
      <Pop at={[2.05, 1.25]} delay={0.24} name="posse-umbrella">
        <group rotation={[0, 0, -0.1]}>
          <Bar k="posse-pole" a={[0, 0.03]} b={[0, 1.55]} w={0.05} color="#8A6E52" />
          <group position={[0, 1.32, 0]}>
            <Cross spec={umbrellaSpec()} rotY={0.4} />
          </group>
        </group>
      </Pop>
      <Pop at={[7.55, 0.95]} rotY={-0.25} delay={0.28} name="posse-board-a">
        <group rotation={[0, 0, 0.12]}>
          <Card {...surfboardSpec(1, "#F2C14E", BEACH.coral)} />
        </group>
      </Pop>
      <Pop at={[8.2, 1.25]} rotY={-0.2} delay={0.3} name="posse-board-b">
        <group rotation={[0, 0, -0.06]}>
          <Card {...surfboardSpec(2, "#7FB5C9", "#F5F1E7")} />
        </group>
      </Pop>
      {[[-3.8, 2.1, "#F2D7C8"], [-8.0, 4.6, "#EBC9A8"], [0.8, 3.2, "#F5E9DC"], [4.0, 4.7, "#F2D7C8"], [-4.9, 5.1, "#EBC9A8"], [8.1, 4.6, "#F5E9DC"]].map(([x, z, c], i) => (
        <Pop key={i} at={[x as number, z as number]} rotY={(i - 2.5) * 0.3} delay={0.32} name={`posse-shell-${i}`}>
          <Card {...shellSpec(i, c as string)} />
        </Pop>
      ))}
      <Hotspot id="sand">
        <Sandcastle at={[-4.1, 3.5]} />
        <Crab at={[-1.9, 2.5]} />
      </Hotspot>
      <OpenSign at={[6.2, 3.1]} k="posse-cv-open" board="#F6F0E2" ink={BEACH.ink} post="#7A6450" />
      <Birds count={4} seed={21} color="#F1EEE6" center={[-1, -2.5]} />
    </>
  );
}
