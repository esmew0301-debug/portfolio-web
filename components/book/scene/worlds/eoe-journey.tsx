"use client";

// End of an Era, as a journey down a paper Los Angeles: warm stucco, terracotta, coral and palm green under the
// Hollywood Hills. An executor with a briefcase skateboards along a boulevard of Walk of Fame stars, from a movie
// palace marquee, through a downtown buried in paperwork, past a Sunset billboard, two houses, a freeway split
// and a row of storefronts, to an observatory below the Hollywood Sign. Every sign and board carries the case
// study's real material (the mind map, the component sheet, the final product); the city is the setting.

import { BoxFold, Card, Cross, Hotspot, Pop, type CardSpec } from "../pieces";
import { rng, shade, type Pt } from "../paper";
import { Flat, Sway, bushSpec, onPanel, signSpec, smoothPath, torn, type Greens, type Ground } from "../kit";
import { ImageBoard, type JourneyDef } from "../journey/engine";
import { Skater, Solid, type CharacterProps } from "../journey/characters";
import { Bar } from "../journey/bicycle";
import { C, grid, paperStack } from "./eoe";
import { spanPieces } from "./nio-journey";

export const LA = {
  stucco: "#F4E6CF",
  peach: "#F2C9A0",
  coral: "#E07A5F",
  terracotta: "#C4693F",
  pink: "#E9A6A0",
  palm: "#6B8A4E",
  palmDark: "#46663A",
  trunk: "#8C6A4A",
  pool: "#8ECBD0",
  gold: "#D9B25B",
  ink: "#3A3530",
  freeway: "#2F6B4F",
  paper: "#F3E2C7",
};

/* ------------------------------------------------------------------ layout ------------------------------------------ */

const STOPS = [-5, 4.5, 14, 23.5, 33, 42.5, 50.8];
const PANELS = 5;
const END = 9 + 9 * PANELS;

const ROAD: Pt[] = [
  [-9.6, 2.4], [-7.4, 1.7], [-5, 1.6], [-2.4, 2.3], [0, 2.1], [2.4, 1.5], [4.5, 1.4], [7, 2.0], [9, 2.1], [11.5, 1.5],
  [14, 1.4], [16.5, 2.2], [18.5, 2.3], [21, 1.5], [23.5, 1.5], [26, 2.2], [28, 2.2], [30.5, 1.5], [33, 1.4], [35.5, 2.1],
  [37.5, 2.2], [40, 1.5], [42.5, 1.5], [45, 2.2], [47, 2.1], [49, 1.6], [50.8, 1.6], [53, 2.0], [54.6, 2.3],
];

/** Landmark centres, behind the road. */
const L = STOPS.map((x) => ({ x, z: -1.9 }));

/* ------------------------------------------------------------------ ground -------------------------------------------- */

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rr = i % 2 ? r * 0.42 : r;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
}

function pool(g: Ground, x: number, z: number, w: number, d: number, rot: number) {
  const { ctx, gx, gz, s } = g;
  ctx.save();
  ctx.translate(gx(x), gz(z));
  ctx.rotate(rot);
  const blob = () => {
    ctx.beginPath();
    ctx.ellipse(-w * s * 0.22, 0, w * s * 0.32, d * s * 0.5, 0, 0, Math.PI * 2);
    ctx.ellipse(w * s * 0.22, d * s * 0.08, w * s * 0.3, d * s * 0.42, 0, 0, Math.PI * 2);
  };
  ctx.fillStyle = "#FBF4E6";
  ctx.save();
  ctx.scale(1.12, 1.2);
  blob();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = LA.pool;
  blob();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = s * 0.015;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-w * s * 0.35 + i * w * s * 0.18, -d * s * 0.1);
    ctx.quadraticCurveTo(-w * s * 0.3 + i * w * s * 0.18, -d * s * 0.2, -w * s * 0.22 + i * w * s * 0.18, -d * s * 0.1);
    ctx.stroke();
  }
  ctx.restore();
}

function paint(g: Ground) {
  const { ctx, gx, gz, s, rand } = g;
  // the hills' dry gold reaches down behind everything
  torn(g, [[-9.4, -6.2], [END + 0.4, -6.2], [END + 0.4, -4.6], [-9.4, -4.4]], "#E6CB98", { jitter: 0.12 });

  // the boulevard's sidewalks, the near one set with Walk of Fame stars
  const sm = smoothPath(ROAD, 10);
  const side = (off: number) =>
    sm.map(([x, z], i) => {
      const a = sm[Math.max(0, i - 1)], b = sm[Math.min(sm.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      return [x - (dz / l) * off, z + (dx / l) * off] as Pt;
    });
  for (const off of [0.62, -0.62]) {
    ctx.save();
    ctx.strokeStyle = "#E9DCC6";
    ctx.lineWidth = s * 0.36;
    ctx.lineCap = "round";
    ctx.beginPath();
    side(off).forEach(([x, z], i) => (i ? ctx.lineTo(gx(x), gz(z)) : ctx.moveTo(gx(x), gz(z))));
    ctx.stroke();
    ctx.restore();
  }
  const near = side(0.62);
  let acc = 0;
  for (let i = 1; i < near.length; i++) {
    acc += Math.hypot(near[i][0] - near[i - 1][0], near[i][1] - near[i - 1][1]);
    if (acc < 0.85) continue;
    acc = 0;
    const [x, z] = near[i];
    ctx.fillStyle = "#5A4E4A";
    ctx.fillRect(gx(x) - s * 0.15, gz(z) - s * 0.15, s * 0.3, s * 0.3);
    ctx.fillStyle = "#EBA7A0";
    star(ctx, gx(x), gz(z), s * 0.12);
    ctx.fill();
    ctx.strokeStyle = LA.gold;
    ctx.lineWidth = s * 0.012;
    ctx.stroke();
  }

  // 1 · the movie palace forecourt: tiles and a red carpet to the doors
  torn(g, [[-7.7, -1.25], [-2.3, -1.25], [-2.3, 0.9], [-7.7, 0.9]], "#EAD3B5", { jitter: 0.03 });
  for (let i = 0; i < 26; i++)
    for (let j = 0; j < 10; j++)
      if ((i + j) % 2 === 0) {
        ctx.fillStyle = "rgba(196,105,63,0.22)";
        ctx.fillRect(gx(-7.6 + i * 0.2), gz(-1.15 + j * 0.2), s * 0.2, s * 0.2);
      }
  ctx.fillStyle = "#B3413A";
  ctx.fillRect(gx(-5.3), gz(-1.3), s * 0.6, s * 2.5);
  ctx.fillStyle = LA.gold;
  ctx.fillRect(gx(-5.3), gz(-1.3), s * 0.04, s * 2.5);
  ctx.fillRect(gx(-4.74), gz(-1.3), s * 0.04, s * 2.5);
  // 2 · downtown under paperwork: loose sheets and printed routes that loop and go nowhere
  torn(g, [[1.0, -4.2], [8.4, -4.2], [8.6, 0.4], [1.0, 0.6]], "#E3D6C2", { jitter: 0.08 });
  for (let i = 0; i < 26; i++) {
    ctx.strokeStyle = `rgba(110,92,70,${0.12 + rand() * 0.12})`;
    ctx.lineWidth = s * (0.02 + rand() * 0.02);
    ctx.beginPath();
    let x = 1.3 + rand() * 6.8, z = -4 + rand() * 4.2;
    ctx.moveTo(gx(x), gz(z));
    for (let k = 0; k < 3; k++) {
      const nx = x + (rand() - 0.5) * 2, nz = z + (rand() - 0.5) * 2;
      ctx.quadraticCurveTo(gx(x + (rand() - 0.5) * 1.6), gz(z + (rand() - 0.5) * 1.6), gx(nx), gz(nz));
      x = nx;
      z = nz;
    }
    ctx.stroke();
  }
  for (let i = 0; i < 30; i++) {
    const x = -8.6 + rand() * 17, z = -4 + rand() * 9.4, a = rand() * Math.PI;
    if (Math.abs(z - 1.8) < 0.9 || (x < -2 && z > -1.4 && z < 1.0)) continue;
    ctx.save();
    ctx.translate(gx(x), gz(z));
    ctx.rotate(a);
    ctx.shadowColor = "rgba(84,46,22,0.22)";
    ctx.shadowBlur = s * 0.03;
    ctx.shadowOffsetY = s * 0.015;
    ctx.fillStyle = "#F8F2E7";
    ctx.fillRect(-s * 0.15, -s * 0.2, s * 0.3, s * 0.4);
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(90,80,70,0.35)";
    for (let l = 0; l < 5; l++) ctx.fillRect(-s * 0.1, -s * 0.13 + l * s * 0.06, s * (0.1 + rand() * 0.1), s * 0.017);
    ctx.restore();
  }
  // 3 · a lot off Sunset under the billboard
  torn(g, [[10.4, -4.0], [17.6, -4.0], [17.6, -0.1], [10.4, -0.1]], "#C9C0B2", { jitter: 0.03 });
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = s * 0.03;
  for (let x = 10.8; x < 17.4; x += 0.7) {
    ctx.beginPath();
    ctx.moveTo(gx(x), gz(-0.2));
    ctx.lineTo(gx(x), gz(-0.95));
    ctx.stroke();
  }
  // 4 · a lawn with its records filed, and an empty lot next door
  torn(g, [[19.2, -3.8], [23.0, -3.8], [23.0, -0.2], [19.2, -0.2]], "#B9C79B", { jitter: 0.05 });
  torn(g, [[24.0, -3.8], [27.6, -3.8], [27.6, -0.2], [24.0, -0.2]], "#DCC3A0", { jitter: 0.05 });
  ctx.save();
  ctx.setLineDash([s * 0.12, s * 0.1]);
  ctx.strokeStyle = "rgba(160,96,70,0.7)";
  ctx.lineWidth = s * 0.03;
  ctx.strokeRect(gx(24.2), gz(-3.6), 3.2 * s, 3.2 * s);
  ctx.restore();
  // 5 · the freeway split: two lanes around an island, rejoining. Two tracks, one flow
  const laneA: Pt[] = [[29.4, 1.9], [31.0, 0.4], [33.0, 0.1], [35.0, 0.4], [36.6, 1.9]];
  const laneB: Pt[] = [[29.4, 1.9], [31.0, 3.4], [33.0, 3.7], [35.0, 3.4], [36.6, 1.9]];
  torn(g, [[31.2, 2.4], [33, 1.5], [34.8, 2.4], [33, 3.1]], "#C6C9A3", { jitter: 0.03 });
  for (const lane of [laneA, laneB]) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(252,247,236,0.9)";
    ctx.lineWidth = s * 0.4;
    ctx.beginPath();
    lane.forEach(([x, z], i) => (i ? ctx.lineTo(gx(x), gz(z)) : ctx.moveTo(gx(x), gz(z))));
    ctx.stroke();
    ctx.strokeStyle = "#8F877C";
    ctx.lineWidth = s * 0.3;
    ctx.stroke();
    ctx.setLineDash([s * 0.1, s * 0.14]);
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = s * 0.025;
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.font = `italic 600 ${s * 0.2}px Georgia, serif`;
  ctx.fillStyle = "rgba(47,107,79,0.9)";
  ctx.fillText("Planner", gx(32.3), gz(-0.3));
  ctx.fillText("No Planner", gx(32.0), gz(4.35));
  ctx.restore();
  // 6 · the storefront sidewalk
  torn(g, [[37.3, -2.9], [45.8, -2.9], [45.8, -0.9], [37.3, -0.9]], "#EFE3CF", { jitter: 0.03 });
  // 7 · the observatory lawn and its paths
  ctx.save();
  ctx.fillStyle = "#BCC99D";
  ctx.beginPath();
  ctx.ellipse(gx(50.6), gz(-1.6), s * 3.4, s * 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#EFE3CF";
  ctx.lineWidth = s * 0.16;
  ctx.beginPath();
  ctx.moveTo(gx(50.8), gz(1.2));
  ctx.lineTo(gx(50.8), gz(-1.0));
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(gx(50.6), gz(-1.6), s * 2.4, s * 1.4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // backyard pools, here and there
  for (const [x, z, r] of [[-1.6, -4.0, 0.3], [9.8, -4.4, -0.2], [18.6, -3.6, 0.5], [28.7, -3.9, -0.4], [36.6, -4.0, 0.2]] as const) pool(g, x, z, 1.1, 0.6, r);
  // folio at each page corner
  ctx.save();
  ctx.fillStyle = "rgba(41,39,34,0.42)";
  ctx.font = `italic 500 ${s * 0.22}px Georgia, serif`;
  ctx.textAlign = "right";
  for (let i = 0; i < PANELS + 2; i++) ctx.fillText(String(i + 1), gx(-0.4 + 9 * i + (i === 0 ? -8.2 : 0)), gz(5.7));
  ctx.restore();
}

/* ------------------------------------------------------------------ pieces ------------------------------------------- */

function frondsOutline(R: number, n: number, seed: number): Pt[] {
  const r = rng(seed);
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.2;
    const len = R * (0.8 + r() * 0.3);
    // sideways fronds droop at the tip
    const droop = (1 - Math.abs(Math.sin(a))) * R * 0.35 + (Math.sin(a) < 0 ? R * 0.15 : 0);
    pts.push([Math.cos(a) * len, Math.sin(a) * len * 0.62 - droop]);
    const b = a + Math.PI / n;
    pts.push([Math.cos(b) * R * 0.12, Math.sin(b) * R * 0.1]);
  }
  return pts;
}

/** A tall fan palm: a slim, slightly bent trunk and a crown of drooping fronds (two crossed cards). */
export function Palm({ at, seed: raw, h = 2.6, breeze = false }: { at: [number, number]; seed: number; h?: number; breeze?: boolean }) {
  const seed = raw % 5;
  const bend = (rng(seed)() - 0.5) * 0.35;
  const trunk: Pt[] = [[-0.07, 0], [0.07, 0], [0.045 + bend * 0.4, h * 0.5], [0.035 + bend, h], [-0.035 + bend, h], [-0.045 + bend * 0.4, h * 0.5]];
  const crown = (k: number): CardSpec => ({
    k: `palm-crown-${seed}-${k}`,
    outline: frondsOutline(0.78, 9, seed * 3 + k),
    base: LA.palm,
    px: 384,
    print: (p) => {
      frondsOutline(0.78, 9, seed * 3 + k).forEach(([x, y], i) => {
        if (i % 2) return;
        p.line([[0, 0], [x * 0.95, y * 0.95]], LA.palmDark, 0.025, 0.8);
        for (let t = 0.25; t < 0.95; t += 0.12) p.line([[x * t, y * t], [x * t + 0.05, y * t - 0.07]], shade(LA.palm, 0.15), 0.012, 0.6);
      });
      p.circle(0, 0, 0.09, "#7A5A3C", { lift: 0.4 });
    },
  });
  return (
    <Pop at={at} rotY={(raw * 0.61) % 1 - 0.5}>
      <Card k={`palm-trunk-${seed}-${h}`} outline={trunk} base={LA.trunk} px={256} print={(p) => {
        for (let y = 0.12; y < h; y += 0.11) p.line([[-0.06, y], [0.06, y + 0.02]], shade(LA.trunk, -0.25), 0.01, 0.7);
      }} />
      <group position={[bend, h, 0]}>
        {breeze ? (
          <Sway amp={0.07} speed={0.8} phase={raw * 1.3}>
            <Cross spec={crown(0)} spec2={crown(1)} rotY={0.4} />
          </Sway>
        ) : (
          <Cross spec={crown(0)} spec2={crown(1)} rotY={0.4} />
        )}
      </group>
    </Pop>
  );
}

export function agaveSpec(seed: number): CardSpec {
  const r = rng(seed);
  // a low rosette of five broad, pointed leaves, left to right across the top
  const n = 5;
  const top: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (0.88 - (i / (n - 1)) * 0.76);
    const len = 0.3 + r() * 0.12;
    if (i > 0) {
      const m = Math.PI * (0.88 - ((i - 0.5) / (n - 1)) * 0.76);
      top.push([Math.cos(m) * 0.17, 0.04 + Math.sin(m) * 0.14]);
    }
    top.push([Math.cos(a) * len, Math.sin(a) * len]);
  }
  return {
    k: `agave-${seed}`,
    outline: [[-0.26, 0], [0.26, 0], ...top.reverse()],
    base: "#A3BFB3",
    px: 192,
    print: (p) => {
      p.rect(-0.26, 0, 0.52, 0.06, "#86A79C", 0, { lift: 0.3 });
      top.forEach(([x, y], i) => i % 2 === 0 && p.line([[x * 0.2, 0.05], [x * 0.85, y * 0.85]], "#7E9E92", 0.015, 0.8));
    },
  };
}

export function cypressSpec(seed: number): CardSpec {
  const h = 1.7 + (seed % 3) * 0.25;
  const pts: Pt[] = [];
  for (let i = 1; i <= 16; i++) {
    const t = i / 16;
    pts.push([0.2 * Math.sin(Math.PI * Math.pow(t, 0.75)) + 0.02, t * h]);
  }
  return {
    k: `cypress-${seed}`,
    outline: [[-0.03, 0], [0.03, 0], ...pts, ...pts.slice(0, -1).reverse().map(([x, y]) => [-x, y] as Pt)],
    base: "#55703F",
    px: 256,
    print: (p) => {
      for (let y = 0.2; y < h - 0.2; y += 0.14) p.line([[-0.1, y], [0.08, y + 0.08]], "#3F5A30", 0.014, 0.6);
    },
  };
}

// flowering shrubs: green leaves, bougainvillea-pink blossoms
export const BOUGAINVILLEA: Greens = { name: "bougainvillea", leaf: "#7E9A6A", dark: "#5F7A50", light: "#A4BC8C", accent: "#D9608E", trunk: "#6E5A45" };

/** A movie-palace marquee: lettered both sides, its rim lit with bulbs. */
function Marquee() {
  const out: Pt[] = [[-1.35, 0], [1.35, 0], [1.5, 0.62], [-1.5, 0.62]];
  return (
    <Solid
      k="la-marquee"
      outline={out}
      base={LA.ink}
      band="#D9B25B"
      depth={0.34}
      px={1024}
      print={(p) => {
        p.poly([[-1.26, 0.07], [1.26, 0.07], [1.38, 0.55], [-1.38, 0.55]], "#FBF4E6", { lift: 0.4 });
        for (let i = 0; i < 26; i++) {
          p.circle(-1.3 + i * 0.104, 0.035, 0.018, LA.gold);
          p.circle(-1.45 + i * 0.116, 0.59, 0.018, LA.gold);
        }
        p.text("NOW SHOWING", 0, 0.46, 0.065, C.terracotta, { weight: 700 });
        p.text("END OF AN ERA", 0, 0.32, 0.15, LA.ink, { weight: 700 });
        p.text("Product Development Intern · Feb – May 2026", 0, 0.15, 0.06, "#5B5046", { weight: 600 });
      }}
    />
  );
}

/* ------------------------------------------------------------------ landmarks --------------------------------------- */

/** 1 · Overview: the movie palace and its marquee. */
export function Theater({ overview = true }: { overview?: boolean }) {
  const { x, z } = L[0];
  const W = 2.8, D = 1.3, H = 2.0;
  return (
    <Hotspot id="m0">
      <Pop at={[x, z]} pivotZ={-D / 2} delay={0.04}>
        <BoxFold
          k="la-theater"
          w={W}
          d={D}
          h={H}
          wall="#EFD9BC"
          roof="#D8BE9C"
          facade={(p) => {
            for (const dx of [-1.2, -0.8, 0.8, 1.2]) p.rect(dx - 0.06, 0.9, 0.12, H - 0.85, LA.coral, 0.02, { lift: 0.4 });
            p.rect(-0.55, 1.3, 1.1, 0.6, "#E9C79F", 0.03, { lift: 0.3 });
            for (let i = 0; i < 7; i++) {
              const a = Math.PI * (0.1 + i * 0.13);
              p.line([[0, 1.32], [Math.cos(a) * 0.5, 1.32 + Math.sin(a) * 0.5]], LA.gold, 0.02, 0.9);
            }
            p.rect(-0.7, 0, 1.4, 0.7, "#5A3A2E", 0.02, { lift: 0.4 });
            for (const dx of [-0.48, -0.16, 0.16, 0.48]) p.rect(dx - 0.12, 0.05, 0.24, 0.58, "#C99A5E", 0.02, { lift: 0.3 });
            for (const dx of [-1.15, 1.15]) {
              p.rect(dx - 0.2, 0.15, 0.4, 0.55, LA.gold, 0.02, { lift: 0.4 });
              p.rect(dx - 0.16, 0.19, 0.32, 0.47, dx < 0 ? "#3F5560" : "#B3413A", 0.01, { lift: 0.3 });
            }
          }}
          seed={7}
        />
        {/* a stepped deco crown on the parapet */}
        <group position={[0, H + 0.1, D / 2 + 0.01]}>
          <Card
            k="la-crown"
            outline={[[-0.95, 0], [0.95, 0], [0.95, 0.22], [0.6, 0.22], [0.6, 0.42], [0.3, 0.42], [0.3, 0.62], [-0.3, 0.62], [-0.3, 0.42], [-0.6, 0.42], [-0.6, 0.22], [-0.95, 0.22]]}
            base={LA.coral}
            px={512}
            print={(p) => {
              p.rect(-0.25, 0.05, 0.5, 0.52, "#EFD9BC", 0.02, { lift: 0.4 });
              p.text("★", 0, 0.32, 0.26, LA.gold, { weight: 700 });
            }}
          />
        </group>
        <group position={[0, 0.85, D / 2 + 0.2]}>
          <Marquee />
        </group>
      </Pop>
      <Palm at={[x - 2.05, z + 0.6]} seed={1} h={2.9} />
      <Palm at={[x + 2.05, z + 0.5]} seed={2} h={2.6} />
      {overview && <Flat
        at={[x + 2.95, z + 2.0]}
        spec={signSpec("la-overview", ["Secure & Inventory Assets", "seven stops · from tangled to clear"], { w: 2.3, h: 0.62, board: LA.stucco, inkColor: LA.ink, post: "#6B5A4E", size: 0.18 })}
        rotY={-0.1}
        delay={0.2}
      />}
    </Hotspot>
  );
}

/** 2 · Context: downtown buried in paperwork, a deco clock tower counting down the legal deadlines. */
function Downtown() {
  const { x, z } = L[1];
  return (
    <Hotspot id="m1">
      <Pop at={[x - 1.5, z + 0.1]} pivotZ={-0.55} rotY={0.1} delay={0.04}>
        <BoxFold
          k="la-mission"
          w={1.7}
          d={1.1}
          h={1.4}
          gable={0.32}
          wall={LA.stucco}
          roof={LA.terracotta}
          facade={(p) => {
            for (const dx of [-0.5, 0, 0.5]) {
              p.layer((c) => {
                c.moveTo(p.X(dx - 0.13), p.Y(0.7));
                c.lineTo(p.X(dx - 0.13), p.Y(1.05));
                c.arc(p.X(dx), p.Y(1.05), 0.13 * p.k, Math.PI, 0);
                c.lineTo(p.X(dx + 0.13), p.Y(0.7));
                c.closePath();
              }, "#5A4E4A", { lift: 0.4 });
              p.line([[dx - 0.15, 0.72], [dx + 0.15, 0.72]], LA.ink, 0.02);
            }
            p.layer((c) => {
              c.moveTo(p.X(-0.2), p.Y(0));
              c.lineTo(p.X(-0.2), p.Y(0.42));
              c.arc(p.X(0), p.Y(0.42), 0.2 * p.k, Math.PI, 0);
              c.lineTo(p.X(0.2), p.Y(0));
              c.closePath();
            }, "#7A4A30", { lift: 0.4 });
          }}
          sidePrint={grid(1.1, 1.4, LA.stucco, "#E8D9A8", 3, 0.5, 0.05)}
          seed={61}
        />
      </Pop>
      <Pop at={[x + 1.0, z - 0.3]} pivotZ={-0.5} delay={0.08}>
        <BoxFold k="la-tower-base" w={1.2} d={1.0} h={1.8} wall="#E7DCC8" roof="#CFC2AC" facade={grid(1.2, 1.8, "#E7DCC8", "#E8D9A8", 5, 0.35, 0.02)} seed={62} />
        <group position={[0, 1.8, 0]}>
          <BoxFold
            k="la-tower-mid"
            w={0.78}
            d={0.7}
            h={1.0}
            wall="#EFE6D4"
            roof="#CFC2AC"
            facade={(p) => {
              p.circle(0, 0.62, 0.27, C.ink);
              p.circle(0, 0.62, 0.22, "#FBF4E6", { lift: 0.4 });
              p.line([[0, 0.62], [0, 0.79]], C.ink, 0.03);
              p.line([[0, 0.62], [0.13, 0.58]], LA.coral, 0.03);
              for (let i = 0; i < 12; i++) {
                const a = (i / 12) * Math.PI * 2;
                p.circle(Math.sin(a) * 0.18, 0.62 + Math.cos(a) * 0.18, 0.012, C.ink);
              }
              for (const dx of [-0.26, 0, 0.26]) p.rect(dx - 0.05, 0.08, 0.1, 0.24, "#B9AE9C", 0.02, { lift: 0.3 });
            }}
            seed={63}
          />
        </group>
        <group position={[0, 2.8, 0]}>
          <Cross spec={{ k: "la-tower-top", outline: [[-0.4, 0], [0.4, 0], [0.06, 0.9], [-0.06, 0.9]], base: "#D9CDB6", px: 256, print: (p) => p.rect(-0.02, 0.6, 0.04, 0.3, LA.gold, 0.01, { lift: 0.3 }) }} rotY={0} />
        </group>
      </Pop>
      {[[-2.9, 1.0, 6], [-0.4, 1.3, 5], [2.4, 0.9, 4], [-2.1, 1.9, 3], [2.9, -0.4, 5]].map(([dx, dz, n], i) => (
        <Flat key={i} at={[x + dx, z + dz]} spec={paperStack(40 + i, n)} rotY={(i % 3) * 0.25 - 0.25} />
      ))}
      <Flat
        at={[x + 2.5, z + 1.95]}
        spec={signSpec("la-due", ["Legal deadlines", "no legal or financial training"], { w: 1.95, h: 0.58, board: "#F3E3D6", inkColor: "#9B4E36", post: "#6B5A4E", size: 0.17 })}
        rotY={-0.12}
        delay={0.18}
      />
    </Hotspot>
  );
}

/** 3 · Discovery: the real mind map up on a Sunset billboard, a little roadside stand beside it. */
function Billboard() {
  const { x, z } = L[2];
  return (
    <Hotspot id="m2">
      <Pop at={[x - 0.4, z - 0.4]} delay={0.04}>
        <ImageBoard k="la-mindmap" src="/images/eoe/mindmap.webp" w={3.5} h={2.0} frame={LA.ink} legs={1.05} />
      </Pop>
      <Pop at={[x + 2.6, z + 0.4]} pivotZ={-0.45} delay={0.12}>
        <BoxFold
          k="la-stand"
          w={1.1}
          d={0.9}
          h={0.85}
          wall="#F0B7A8"
          roof="#E9DCC6"
          facade={(p) => {
            p.rect(-0.5, 0.35, 1.0, 0.36, "#FBF4E6", 0.02, { lift: 0.4 });
            p.rect(-0.55, 0.3, 1.1, 0.05, LA.coral);
            for (let i = 0; i < 5; i++) p.rect(-0.5 + i * 0.2, 0, 0.1, 0.3, "#E29A8A");
          }}
          seed={71}
        />
        <group position={[0, 0.85, 0.46]} rotation={[-0.25, 0, 0]}>
          <Card k="la-boomerang" outline={[[-0.8, 0], [0.75, 0.3], [0.82, 0.4], [-0.72, 0.12]]} base="#5E8A96" px={256} backPrint />
        </group>
      </Pop>
      <Flat
        at={[x - 2.6, z + 1.95]}
        spec={signSpec("la-map", ["Mapping the stage", "6 asset categories"], { w: 1.7, h: 0.55, board: "#E1EAEA", inkColor: C.tealDark, post: "#6B5A4E", size: 0.16 })}
        rotY={0.12}
        delay={0.18}
      />
    </Hotspot>
  );
}

/** 4 · Insights: a craftsman bungalow with its records filed, and the empty, dashed lot next door. */
function TwoStarts() {
  const { x, z } = L[3];
  const ghost: Pt[] = [[-0.65, 0], [0.65, 0], [0.65, 1.1], [0, 1.6], [-0.65, 1.1]];
  return (
    <Hotspot id="m3">
      <Pop at={[x - 1.8, z]} pivotZ={-0.55} delay={0.04}>
        <BoxFold
          k="la-bungalow"
          w={1.7}
          d={1.1}
          h={0.95}
          gable={0.42}
          wall="#A9B79A"
          roof="#6E4E3A"
          facade={(p) => {
            p.rect(-0.85, 0, 1.7, 0.08, "#8C7A66");
            for (const dx of [-0.7, 0.7]) p.poly([[dx - 0.09, 0.08], [dx + 0.09, 0.08], [dx + 0.06, 0.6], [dx - 0.06, 0.6]], "#F1EADC", { lift: 0.4 });
            p.rect(-0.85, 0.6, 1.7, 0.08, "#F1EADC", 0, { lift: 0.3 });
            p.rect(-0.17, 0.08, 0.34, 0.5, "#6E4E3A", 0.02, { lift: 0.4 });
            for (const dx of [-0.45, 0.45]) p.rect(dx - 0.15, 0.22, 0.3, 0.26, "#E8D9A8", 0.02, { lift: 0.3 });
            p.poly([[-0.25, 0.95], [0.25, 0.95], [0, 1.2]], "#F1EADC", { lift: 0.3 });
          }}
          seed={81}
        />
      </Pop>
      <Palm at={[x - 3.1, z + 0.4]} seed={3} h={2.4} />
      <Flat at={[x - 0.5, z + 0.9]} spec={paperStack(51, 5)} rotY={-0.1} />
      <Flat at={[x - 1.7, z + 1.75]} spec={signSpec("la-planner", ["Planner", "records already exist"], { w: 1.5, h: 0.5, board: "#E1EAEA", inkColor: C.tealDark, post: "#6B5A4E", size: 0.15 })} />
      <Pop at={[x + 1.6, z]} delay={0.1}>
        <Card
          k="la-ghost"
          outline={ghost}
          base="#F7F2E8"
          px={512}
          print={(p) => {
            p.ink((c) => {
              c.setLineDash([p.k * 0.06, p.k * 0.05]);
              c.strokeStyle = "rgba(160,96,70,0.85)";
              c.lineWidth = p.k * 0.025;
              c.beginPath();
              [[-0.57, 0.06], [0.57, 0.06], [0.57, 1.06], [0, 1.5], [-0.57, 1.06]].forEach(([a, b], i) => (i ? c.lineTo(p.X(a), p.Y(b)) : c.moveTo(p.X(a), p.Y(b))));
              c.closePath();
              c.stroke();
            }, "transparent");
            p.text("0 / 8", 0, 0.62, 0.24, "#9B4E36", { weight: 700 });
          }}
        />
      </Pop>
      <Flat at={[x + 1.7, z + 1.75]} spec={signSpec("la-noplanner", ["No Planner", "starts from zero"], { w: 1.5, h: 0.5, board: "#F3E3D6", inkColor: "#9B4E36", post: "#6B5A4E", size: 0.15 })} />
    </Hotspot>
  );
}

function freewaySign(k: string, lines: string[], arrow: string, w: number): CardSpec {
  return {
    k,
    outline: [[-w / 2, 0], [w / 2, 0], [w / 2, 0.62], [-w / 2, 0.62]],
    base: LA.freeway,
    px: 512,
    print: (p) => {
      p.line([[-w / 2 + 0.05, 0.05], [w / 2 - 0.05, 0.05], [w / 2 - 0.05, 0.57], [-w / 2 + 0.05, 0.57], [-w / 2 + 0.05, 0.05]], "#F4F1E8", 0.02);
      p.text(lines[0], -0.12, 0.38, 0.17, "#F4F1E8", { weight: 700 });
      if (lines[1]) p.text(lines[1], -0.12, 0.18, 0.1, "#F4F1E8", { weight: 600 });
      p.text(arrow, w / 2 - 0.2, 0.31, 0.26, "#F4F1E8", { weight: 700 });
    },
  };
}

/** 5 · Decisions: the freeway split under an overhead gantry, and a green sign per decision. */
function Freeway() {
  const { x, z } = L[4];
  const placards = [
    ["Two tracks,", "one flow"],
    ["Balances", "that lock"],
    ["Debts", "carried over"],
    ["Every belonging,", "tracked"],
  ];
  return (
    <Hotspot id="m4">
      <Pop at={[x, z + 0.3]} delay={0.04}>
        <Bar k="la-gantry-post" a={[-1.9, 0]} b={[-1.9, 2.3]} w={0.1} color="#9A958C" />
        <Bar k="la-gantry-post" a={[1.9, 0]} b={[1.9, 2.3]} w={0.1} color="#9A958C" />
        <group position={[0, 2.08, 0.04]}>
          <Card k="la-gantry-beam" outline={[[-2.0, 0], [2.0, 0], [2.0, 0.2], [-2.0, 0.2]]} base="#B5B0A6" px={512} print={(p) => {
            for (let i = 0; i < 20; i++) p.line([[-2 + i * 0.2, 0.02], [-1.9 + i * 0.2, 0.18]], "#8E8A82", 0.012);
          }} />
        </group>
        <group position={[-0.85, 1.42, 0.08]}>
          <Card {...freewaySign("la-fw-planner", ["Planner", "records arrive tagged"], "↖", 1.6)} />
        </group>
        <group position={[0.85, 1.42, 0.08]}>
          <Card {...freewaySign("la-fw-noplanner", ["No Planner", "starts from zero"], "↗", 1.6)} />
        </group>
      </Pop>
      {placards.map((t, i) => (
        <Flat
          key={i}
          at={[x + [-3.7, -2.8, 2.15, 3.2][i], z + (i % 2) * 0.55 - 0.2]}
          spec={signSpec(`la-dec-${i}`, t, { w: 1.35, h: 0.58, board: LA.freeway, inkColor: "#F4F1E8", post: "#9A958C", size: 0.15 })}
          rotY={(i < 2 ? 0.12 : -0.12) * (i % 2 ? 1 : -1)}
          delay={0.1 + i * 0.05}
        />
      ))}
      <Flat at={[x - 0.9, z + 1.0]} spec={agaveSpec(2)} />
      <Flat at={[x + 1.0, z + 1.1]} spec={agaveSpec(4)} />
    </Hotspot>
  );
}

const SHOPS = ["#F0B7A8", "#BFD8C8", "#F4E6CF", "#F2C9A0", "#BCD3DE", "#F1DE9B"];

/** 6 · Execution: six storefronts on the boulevard, steps 10 to 15, and the real component sheet beside them. */
function Storefronts() {
  const { x, z } = L[5];
  return (
    <Hotspot id="m5">
      {[10, 11, 12, 13, 14, 15].map((n, i) => {
        const h = 1.05 + (i % 3) * 0.18;
        const wall = SHOPS[i];
        return (
          <Pop key={n} at={[x - 4.4 + i * 1.04, z - 0.4 + (i % 2) * 0.1]} pivotZ={-0.4} delay={i * 0.05}>
            <BoxFold
              k={`la-shop-${n}`}
              w={0.94}
              d={0.8}
              h={h}
              wall={wall}
              roof={shade(wall, -0.15)}
              facade={(p) => {
                p.rect(-0.32, h - 0.32, 0.64, 0.26, LA.ink, 0.04, { lift: 0.4 });
                p.text(String(n), 0, h - 0.19, 0.18, "#FBF4E6", { weight: 700 });
                p.rect(-0.4, 0.05, 0.5, 0.5, "#BFD3D6", 0.02, { lift: 0.3 });
                p.rect(0.16, 0.0, 0.24, 0.58, shade(wall, -0.45), 0.02, { lift: 0.4 });
              }}
              seed={90 + i}
            />
            <group position={[0, 0.66, 0.4]} rotation={[0.75, 0, 0]}>
              <Card
                k={`la-awning-${i % 3}`}
                outline={[[-0.5, 0], [0.5, 0], [0.47, -0.32], [-0.47, -0.32]]}
                base="#FBF4E6"
                px={256}
                backPrint
                print={(p) => {
                  for (let k = 0; k < 6; k++) if (k % 2 === 0) p.rect(-0.5 + k * 0.167, -0.32, 0.167, 0.32, [LA.coral, "#5E8A96", "#C99A2E"][i % 3]);
                }}
              />
            </group>
          </Pop>
        );
      })}
      <Pop at={[x + 2.85, z + 0.1]} delay={0.25}>
        <ImageBoard k="la-components" src="/images/eoe/components-cards.webp" w={1.15} h={1.79} frame="#5E8A96" legs={0.4} />
      </Pop>
    </Hotspot>
  );
}

/** 7 · Outcome: an observatory on its lawn below the Hollywood Sign, the finished product on a board. */
function Observatory() {
  const { x, z } = L[6];
  const dome = (k: string, r: number): CardSpec => ({
    k,
    outline: Array.from({ length: 21 }, (_, i) => {
      const a = (i / 20) * Math.PI;
      return [Math.cos(a) * r, Math.sin(a) * r] as Pt;
    }),
    base: "#4F6F6A",
    px: 256,
    print: (p) => {
      for (let i = 1; i < 6; i++) p.line([[0, 0], [Math.cos((i / 6) * Math.PI) * r, Math.sin((i / 6) * Math.PI) * r]], "#3E5A56", 0.012, 0.8);
      p.rect(-r, 0, r * 2, 0.04, "#E9E2D2", 0, { lift: 0.3 });
    },
  });
  return (
    <Hotspot id="m6">
      <Pop at={[x + 0.4, z - 0.4]} pivotZ={-0.6} delay={0.04}>
        <BoxFold
          k="la-obs-main"
          w={1.9}
          d={1.2}
          h={1.15}
          wall="#F4F0E6"
          roof="#E2DACB"
          facade={(p) => {
            p.rect(-0.95, 0, 1.9, 0.12, "#D9CFBE");
            for (let i = 0; i < 6; i++) p.rect(-0.7 + i * 0.28, 0.15, 0.08, 0.85, "#E4DCCB", 0.01, { lift: 0.3 });
            p.rect(-0.2, 0.12, 0.4, 0.6, "#3F5560", 0.02, { lift: 0.4 });
            p.rect(-0.95, 1.03, 1.9, 0.08, "#D9CFBE");
          }}
          seed={101}
        />
        <group position={[0, 1.27, 0]}>
          <Cross spec={dome("la-dome", 0.6)} rotY={0} />
        </group>
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * 1.35, 0, 0]}>
            <BoxFold k="la-obs-wing" w={0.8} d={0.9} h={0.85} wall="#F4F0E6" roof="#E2DACB" facade={(p) => p.rect(-0.12, 0.1, 0.24, 0.5, "#B9C1BF", 0.02, { lift: 0.3 })} seed={102} />
            <group position={[0, 0.97, 0]}>
              <Cross spec={dome("la-dome-s", 0.3)} rotY={0} />
            </group>
          </group>
        ))}
      </Pop>
      <Pop at={[x - 2.85, z + 0.2]} delay={0.15}>
        <ImageBoard k="la-hero" src="/images/eoe/page-hero-v3.jpg" w={2.0} h={1.3} frame="#466F7A" legs={0.3} />
      </Pop>
      <Flat
        at={[x + 1.5, z + 1.95]}
        spec={signSpec("la-end", ["Settled", "six steps, both scenarios"], { w: 1.75, h: 0.54, board: "#E1EAEA", inkColor: C.tealDark, post: "#6B5A4E", size: 0.15 })}
        rotY={-0.1}
        delay={0.2}
      />
    </Hotspot>
  );
}

function Landmarks() {
  return (
    <>
      <Theater />
      <Downtown />
      <Billboard />
      <TwoStarts />
      <Freeway />
      <Storefronts />
      <Observatory />
    </>
  );
}

/* ------------------------------------------------------------------ backdrop: the Hollywood Hills ----------------------- */

export function hillsSpec(seed: number, w: number, h: number, col: string): CardSpec {
  const r = rng(seed);
  const ph = [r() * 6, r() * 6];
  const n = 40;
  const top: Pt[] = Array.from({ length: n + 1 }, (_, i) => {
    const x = -w / 2 + (i / n) * w;
    const edge = Math.sin(Math.PI * (i / n));
    return [x, Math.max(0.06, h * edge * (0.72 + Math.sin(x * 1.3 + ph[0]) * 0.16 + Math.sin(x * 2.9 + ph[1]) * 0.08))] as Pt;
  });
  return {
    k: `lahill-${seed}-${col}-${w.toFixed(2)}`,
    outline: [[-w / 2, 0], [w / 2, 0], ...top.slice(1, -1).reverse()] as Pt[],
    base: col,
    seed,
    px: 640,
    print: (p) => {
      const q = rng(seed + 5);
      // dry-grass hatching, then dark chaparral clumps
      for (let i = 0; i < 40; i++) {
        const x = (q() - 0.5) * w * 0.9, y = h * (0.1 + q() * 0.45);
        p.line([[x, y], [x + 0.12, y + 0.05]], shade(col, 0.18), 0.015, 0.7);
      }
      for (let i = 0; i < 16; i++) p.circle((q() - 0.5) * w * 0.85, h * (0.08 + q() * 0.4), 0.05 + q() * 0.05, "#8C8A5E", { lift: 0.3 });
    },
  };
}

/** Block letters for the sign. The counters in O and D are cut through a hairline slit, so each stays one die-cut card. */
function letterO(): Pt[] {
  const cx = 0.24, cy = 0.31;
  const outer: Pt[] = [], inner: Pt[] = [];
  for (let i = 0; i <= 28; i++) {
    const a = -Math.PI / 2 + 0.03 + (i / 28) * (Math.PI * 2 - 0.06);
    outer.push([cx + Math.cos(a) * 0.24, cy + Math.sin(a) * 0.31]);
    inner.push([cx + Math.cos(a) * 0.12, cy + Math.sin(a) * 0.19]);
  }
  return [...outer, ...inner.reverse()];
}
function letterD(): Pt[] {
  const arc = (rx: number, ry: number, from: number, to: number) =>
    Array.from({ length: 15 }, (_, i) => {
      const a = from + (i / 14) * (to - from);
      return [0.2 + Math.cos(a) * rx, 0.31 + Math.sin(a) * ry] as Pt;
    });
  return [
    [0.125, 0], [0.2, 0], ...arc(0.25, 0.31, -Math.PI / 2, Math.PI / 2), [0, 0.62], [0, 0], [0.115, 0],
    [0.115, 0.12], [0.115, 0.5], ...arc(0.12, 0.19, Math.PI / 2, -Math.PI / 2), [0.125, 0.12],
  ];
}
export const LETTERS: Record<string, Pt[]> = {
  H: [[0, 0], [0.12, 0], [0.12, 0.26], [0.33, 0.26], [0.33, 0], [0.45, 0], [0.45, 0.62], [0.33, 0.62], [0.33, 0.37], [0.12, 0.37], [0.12, 0.62], [0, 0.62]],
  L: [[0, 0], [0.4, 0], [0.4, 0.12], [0.12, 0.12], [0.12, 0.62], [0, 0.62]],
  Y: [[0.17, 0], [0.29, 0], [0.29, 0.3], [0.46, 0.62], [0.33, 0.62], [0.23, 0.42], [0.13, 0.62], [0, 0.62], [0.17, 0.3]],
  W: [[0, 0.62], [0.08, 0], [0.2, 0], [0.26, 0.3], [0.32, 0], [0.44, 0], [0.52, 0.62], [0.4, 0.62], [0.36, 0.26], [0.3, 0.52], [0.22, 0.52], [0.16, 0.26], [0.12, 0.62]],
  O: letterO(),
  D: letterD(),
};

/** The Hollywood Sign, letter by letter on its scaffold legs, up on the last hillside. */
const SIGN_SCALE = 1.75;
const SIGN = "HOLLYWOOD".split("").reduce<{ ch: string; at: number; i: number; w: number }[]>((out, ch, i) => {
  const w = Math.max(...LETTERS[ch].map(([px]) => px)) * SIGN_SCALE;
  const prev = out[out.length - 1];
  out.push({ ch, at: prev ? prev.at + prev.w + 0.13 : 45.55, i, w });
  return out;
}, []);

function HollywoodSign() {
  const S = SIGN_SCALE;
  const placed = SIGN;
  return (
    <>
      {/* Mount Lee behind, the sign on its slope, and the slope in front hiding the scaffold feet */}
      <Flat at={[49.6, -5.6]} spec={hillsSpec(900, 8.6, 3.9, "#D7B67D")} />
      {placed.map(({ ch, at, i, w }) => (
        <Pop key={i} at={[at + w / 2, -5.2]} delay={0.3 + i * 0.06}>
          <Bar k="la-sign-leg2" a={[-w * 0.25, 0]} b={[-w * 0.25, 2.05]} w={0.03} color="#8E877C" />
          <Bar k="la-sign-leg2" a={[w * 0.25, 0]} b={[w * 0.25, 2.05]} w={0.03} color="#8E877C" />
          <Bar k="la-sign-brace" a={[-w * 0.25, 1.5]} b={[w * 0.25, 2.0]} w={0.02} color="#8E877C" />
          <group position={[-w / 2, 2.0, 0.03]} scale={S}>
            <Card k={`la-letter-${ch}`} outline={LETTERS[ch]} base="#FBF8F1" px={256} />
          </group>
        </Pop>
      ))}
      <Flat at={[49.6, -4.85]} spec={hillsSpec(910, 8.5, 2.05, "#CBA772")} />
    </>
  );
}

const HILLS = ["#D9BE8C", "#CBA772", "#B99A68"];

function Backdrop() {
  const back = spanPieces(45, 3.0, 3.8);
  const mid = spanPieces(END, 4.5, 4.4).map((p, i) => ({ ...p, x: onPanel(p.x + (i % 2 ? 0.3 : -0.3), p.w / 2) }));
  return (
    <>
      {back.map((p, i) => (
        <Flat key={`b${i}`} at={[p.x, -5.8]} spec={hillsSpec(300 + i, p.w, 2.2 + (i % 3) * 0.3, HILLS[0])} />
      ))}
      {mid.map((p, i) => (
        <Flat key={`m${i}`} at={[p.x, -5.0]} spec={hillsSpec(340 + i, p.w, 1.2 + (i % 2) * 0.3, i % 2 ? HILLS[1] : HILLS[2])} />
      ))}
      <HollywoodSign />
    </>
  );
}

/* ------------------------------------------------------------------ fill ------------------------------------------- */

function fill(x: number, z: number, i: number, at: { front: boolean; near: number }) {
  // the sign's hillside stays clear
  if (x > 44.8 && z < -3.0) return null;
  const k = i % 6;
  if (at.front || at.near < 1.1) {
    if (k === 0 || k === 3) return <Flat key={i} at={[x, z]} spec={agaveSpec(i % 5)} rotY={(i % 3) * 0.2 - 0.2} />;
    if (k === 1) return <Flat key={i} at={[x, z]} spec={bushSpec(i % 6, BOUGAINVILLEA, 0.7)} rotY={(i % 3) * 0.15 - 0.15} />;
    return null;
  }
  if (k === 0 || k === 2 || k === 4) return <Palm key={i} at={[x, z]} seed={i} h={2.2 + (i % 4) * 0.3} />;
  if (k === 1) return <Flat key={i} at={[x, z]} spec={cypressSpec(i % 3)} />;
  if (k === 3) return <Flat key={i} at={[x, z]} spec={bushSpec(i % 6, BOUGAINVILLEA, 0.85)} />;
  return <Flat key={i} at={[x, z]} spec={agaveSpec(i % 5)} />;
}

/** Palms are the only tall filler: their crowns reach about 0.8 either side. */
function fillReach(x: number, z: number, i: number, at: { front: boolean; near: number }) {
  const k = i % 6;
  return !(at.front || at.near < 1.1) && (k === 0 || k === 2 || k === 4) ? 0.78 : 0;
}

/* ------------------------------------------------------------------ config ---------------------------------------- */

const SKATER = { jacket: "#3F5560", shirt: "#F1EADC", trousers: "#3A3530", skin: "#E3B99A", hair: "#3A2A20", shoes: "#F4F1E8", deck: "#E07A5F", grip: "#3A3530", bag: "#806B53" };

function Executor({ motion }: CharacterProps) {
  return <Skater motion={motion} style={SKATER} />;
}

export const EOE_JOURNEY: JourneyDef = {
  key: "eoe-la",
  seed: 61,
  paper: LA.paper,
  panels: PANELS,
  road: ROAD,
  stops: STOPS,
  Character: Executor,
  roadStyle: { color: "#A79B8B", dash: "rgba(242,196,92,0.95)" },
  signs: { post: "#8C6B4A", upcoming: LA.stucco, active: LA.coral, done: LA.gold, ink: LA.ink, shape: "star" },
  paint,
  Landmarks,
  Backdrop,
  // nothing tall between a landmark and the road
  keep: L.map(({ x, z }, i) => ({ path: [[x - (i === 5 ? 4.9 : 3.2), z + 0.6], [x + 3.3, z + 0.6]] as Pt[], r: 2.3 })),
  greens: () => ({ name: "palm", leaf: LA.palm, dark: LA.palmDark, light: "#93AD86", accent: LA.coral, trunk: LA.trunk }),
  fill,
  fillReach,
  fillCount: 150,
  // at the observatory, the camera lifts to take in the Hollywood Sign
  lift: (x) => Math.min(1, Math.max(0, (x - 45) / 4)) * 1.1,
};
