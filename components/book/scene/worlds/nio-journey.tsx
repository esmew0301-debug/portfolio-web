"use client";

// NIO, as a journey through a paper-cut China: red, muted gold and cream. A small electric car drives an imperial
// stone road from Tiananmen Gate, past the Great Wall on its ridge, through a hutong lane, a garden pavilion on a
// lotus pond and a pagoda archive, to the Bund and the Oriental Pearl Tower in Shanghai. Every stop is built from
// what the NIO page says (the work itself is under NDA); nothing on the signs is invented.

import { BoxFold, Card, Cross, Hotspot, Pop, type CardSpec } from "../pieces";
import { rng, shade, shape, type Pt } from "../paper";
import type { ReactNode } from "react";
import {
  Spin,
  Flat,
  bushSpec,
  onPanel,
  signSpec,
  torn,
  treeSpec,
  type Greens,
  type Ground,
} from "../kit";
import { ImageBoard, type JourneyDef } from "../journey/engine";
import { ElectricCar, Solid, type CharacterProps } from "../journey/characters";
import { Bar } from "../journey/bicycle";

export const N = {
  red: "#A8322D",
  deep: "#7E2622",
  gold: "#C9A45C",
  muted: "#B8955A",
  cream: "#F3EAD8",
  ink: "#2B2623",
  jade: "#6F8C74",
  jadeDark: "#4E6A57",
  stone: "#CDC3B1",
  tile: "#56676A",
  marble: "#EDE6D8",
  water: "#A9C2B5",
  paper: "#EFE4CC",
};

/* ------------------------------------------------------------------ layout ------------------------------------------ */

const STOPS = [-5, 4, 13.5, 22.5, 31.5, 40.5];
const PANELS = 4;
const END = 9 + 9 * PANELS;

const ROAD: Pt[] = Array.from({ length: 25 }, (_, i) => {
  const x = -9.6 + i * 2.31;
  return [x, 1.85 + Math.sin(x * 0.55) * 0.38] as Pt;
});

/** Landmark centres, behind the road. */
const L = STOPS.map((x) => ({ x, z: -1.9 }));

/* ------------------------------------------------------------------ ground -------------------------------------------- */

/** A paper-cut cloud scroll (xiangyun). */
export function cloud(g: Ground, x: number, z: number, r: number, col: string) {
  const { ctx, gx, gz, s } = g;
  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = s * 0.035;
  ctx.lineCap = "round";
  const R = r * s;
  for (const [dx, k] of [
    [-1.1, 0.7],
    [0, 1],
    [1.1, 0.7],
  ] as const) {
    ctx.beginPath();
    // a spiral curl
    for (let a = 0; a < Math.PI * 3.2; a += 0.15) {
      const rr = R * k * (1 - a / (Math.PI * 3.6));
      const px = gx(x + dx * r) + Math.cos(a + Math.PI) * rr,
        py = gz(z) + Math.sin(a + Math.PI) * rr * 0.75;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(gx(x - r * 2.1), gz(z) + R * 0.75);
  ctx.lineTo(gx(x + r * 2.1), gz(z) + R * 0.75);
  ctx.stroke();
  ctx.restore();
}

function rectW(
  g: Ground,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  fill: string,
) {
  g.ctx.fillStyle = fill;
  g.ctx.fillRect(g.gx(x0), g.gz(z0), (x1 - x0) * g.s, (z1 - z0) * g.s);
}

function paint(g: Ground) {
  const { ctx, gx, gz, s, rand } = g;
  // clouds printed faintly across the back of every page
  for (let x = -7.5; x < END - 1; x += 4.3)
    cloud(
      g,
      x + rand() * 1.2,
      -5.2 + rand() * 0.8,
      0.28 + rand() * 0.1,
      "rgba(184,149,90,0.32)",
    );

  // 1 · Tiananmen: the square, the Golden Water River with its five bridges
  torn(
    g,
    [
      [-8.8, -0.9],
      [-1.2, -0.9],
      [-1.2, 1.2],
      [-8.8, 1.2],
    ],
    "#E4D7BD",
    { jitter: 0.03 },
  );
  ctx.save();
  ctx.strokeStyle = "rgba(150,120,80,0.18)";
  ctx.lineWidth = s * 0.012;
  for (let x = -8.6; x < -1.2; x += 0.45) {
    ctx.beginPath();
    ctx.moveTo(gx(x), gz(-0.2));
    ctx.lineTo(gx(x), gz(1.2));
    ctx.stroke();
  }
  ctx.restore();
  rectW(g, -8.8, -0.85, -1.2, -0.35, N.water);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 18; i++)
    ctx.fillRect(
      gx(-8.6 + rand() * 7.2),
      gz(-0.75 + rand() * 0.3),
      s * 0.3,
      s * 0.02,
    );
  for (let i = 0; i < 5; i++) {
    const bx = -5 + (i - 2) * 0.85;
    rectW(g, bx - 0.17, -0.95, bx + 0.17, -0.25, N.marble);
    ctx.strokeStyle = "rgba(120,100,80,0.4)";
    ctx.lineWidth = s * 0.012;
    ctx.strokeRect(gx(bx - 0.17), gz(-0.95), 0.34 * s, 0.7 * s);
  }
  // 2 · the ridge country under the Great Wall
  torn(
    g,
    [
      [0.3, -6.2],
      [8.7, -6.2],
      [8.7, -2.6],
      [5.0, -2.2],
      [0.3, -2.8],
    ],
    "#D3CDA7",
    { jitter: 0.1 },
  );
  // 3 · hutong: grey courtyard plots
  for (const [x0, x1] of [
    [10.2, 12.4],
    [14.6, 16.8],
  ]) {
    torn(
      g,
      [
        [x0, -3.6],
        [x1, -3.6],
        [x1, -0.6],
        [x0, -0.6],
      ],
      "#CFC8BC",
      { jitter: 0.03 },
    );
    rectW(g, x0 + 0.5, -2.8, x1 - 0.5, -1.4, "#DCD6CB");
  }
  rectW(g, 12.4, -3.6, 14.6, -0.6, "#D8D0C2");
  // 4 · the lotus pond, a zigzag bridge from the road, and the fix → retest loop
  ctx.save();
  ctx.fillStyle = N.water;
  ctx.beginPath();
  ctx.ellipse(gx(22.5), gz(-1.7), s * 3.1, s * 1.75, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = s * 0.03;
  ctx.stroke();
  for (let i = 0; i < 22; i++) {
    const a = rand() * Math.PI * 2,
      d = 0.55 + rand() * 0.4;
    const px = 22.5 + Math.cos(a) * 2.8 * d,
      pz = -1.7 + Math.sin(a) * 1.5 * d;
    ctx.fillStyle = i % 3 ? "#7E9B78" : "#93AD86";
    ctx.beginPath();
    ctx.arc(gx(px), gz(pz), s * (0.12 + rand() * 0.08), 0.3, Math.PI * 2);
    ctx.lineTo(gx(px), gz(pz));
    ctx.fill();
    if (i % 4 === 0) {
      ctx.fillStyle = "#E7A3A0";
      ctx.beginPath();
      ctx.arc(gx(px + 0.05), gz(pz - 0.05), s * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = N.marble;
  ctx.lineWidth = s * 0.22;
  ctx.lineJoin = "miter";
  ctx.beginPath();
  [
    [21.6, 1.4],
    [21.6, 0.6],
    [22.9, 0.3],
    [22.1, -0.3],
    [22.5, -0.7],
  ].forEach(([x, z], i) =>
    i ? ctx.lineTo(gx(x), gz(z)) : ctx.moveTo(gx(x), gz(z)),
  );
  ctx.stroke();
  ctx.strokeStyle = "rgba(168,50,45,0.75)";
  ctx.lineWidth = s * 0.035;
  ctx.beginPath();
  ctx.ellipse(gx(24.9), gz(-0.6), s * 0.42, s * 0.28, 0, 0.4, Math.PI * 1.75);
  ctx.stroke();
  ctx.fillStyle = "rgba(168,50,45,0.75)";
  ctx.beginPath();
  ctx.moveTo(
    gx(24.9 + 0.42 * Math.cos(0.4)) + s * 0.07,
    gz(-0.6 + 0.28 * Math.sin(0.4)) - s * 0.02,
  );
  ctx.lineTo(
    gx(24.9 + 0.42 * Math.cos(0.4)) - s * 0.06,
    gz(-0.6 + 0.28 * Math.sin(0.4)) - s * 0.08,
  );
  ctx.lineTo(
    gx(24.9 + 0.42 * Math.cos(0.4)) - s * 0.02,
    gz(-0.6 + 0.28 * Math.sin(0.4)) + s * 0.08,
  );
  ctx.fill();
  ctx.font = `italic 600 ${s * 0.16}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.fillText("fix → retest", gx(24.9), gz(-0.05));
  ctx.restore();
  // 5 · the archive garden: raked gravel and flagstones
  torn(
    g,
    [
      [28.4, -3.8],
      [34.6, -3.8],
      [34.6, -0.4],
      [28.4, -0.4],
    ],
    "#E2D9C5",
    { jitter: 0.04 },
  );
  ctx.save();
  ctx.strokeStyle = "rgba(140,120,90,0.22)";
  ctx.lineWidth = s * 0.012;
  for (let r = 0.4; r < 3.2; r += 0.22) {
    ctx.beginPath();
    ctx.ellipse(gx(31.5), gz(-2.0), s * r, s * r * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // 6 · Shanghai: the Huangpu, the Bund promenade, Pudong on the far bank
  rectW(g, 36.2, -6.2, END, -3.7, "#DCD6CB");
  torn(
    g,
    [
      [36.2, -3.75],
      [END, -3.75],
      [END, -2.75],
      [36.2, -2.8],
    ],
    "#9FB8B4",
    { jitter: 0.05 },
  );
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  for (let i = 0; i < 26; i++)
    ctx.fillRect(
      gx(36.4 + rand() * 8.4),
      gz(-3.6 + rand() * 0.7),
      s * (0.2 + rand() * 0.3),
      s * 0.018,
    );
  rectW(g, 36.2, -2.75, END, -2.5, "#E9E0CF");
  // a tiny paper boat on the river
  ctx.fillStyle = N.red;
  ctx.beginPath();
  ctx.moveTo(gx(38.2), gz(-3.25));
  ctx.lineTo(gx(38.9), gz(-3.25));
  ctx.lineTo(gx(38.7), gz(-3.1));
  ctx.lineTo(gx(38.35), gz(-3.1));
  ctx.fill();
  // folio at each page corner
  ctx.save();
  ctx.fillStyle = "rgba(41,39,34,0.42)";
  ctx.font = `italic 500 ${s * 0.22}px Georgia, serif`;
  ctx.textAlign = "right";
  for (let i = 0; i < PANELS + 2; i++)
    ctx.fillText(
      String(i + 1),
      gx(-0.4 + 9 * i + (i === 0 ? -8.2 : 0)),
      gz(5.7),
    );
  ctx.restore();
}

/* ------------------------------------------------------------------ pieces ------------------------------------------- */

/** A paper lantern hanging from a short cord; optional tiny label. */
export function lanternSpec(
  k: string,
  w: number,
  label?: string,
  col = N.red,
): CardSpec {
  const rx = w / 2,
    ry = w * 0.42,
    cord = w * 0.35;
  const pts: Pt[] = [];
  for (let i = 0; i <= 30; i++) {
    const a = Math.PI / 2 + 0.2 + (i / 30) * (Math.PI * 2 - 0.4);
    pts.push([
      Math.cos(a) * rx,
      Math.max(-ry * 0.9, Math.min(ry * 0.9, Math.sin(a) * ry)),
    ]);
  }
  const top = ry * 0.9;
  return {
    k,
    outline: [
      ...pts,
      [0.012, top],
      [0.012, top + cord],
      [-0.012, top + cord],
      [-0.012, top],
    ],
    base: col,
    px: 256,
    print: (p) => {
      for (const dx of [-0.5, 0, 0.5])
        p.line(
          [
            [dx * rx, -ry * 0.85],
            [dx * rx, ry * 0.85],
          ],
          shade(col, -0.2),
          w * 0.02,
          0.6,
        );
      p.rect(-rx * 0.6, top - w * 0.08, rx * 1.2, w * 0.08, N.gold, 0.01, {
        lift: 0.4,
      });
      p.rect(-rx * 0.6, -top, rx * 1.2, w * 0.08, N.gold, 0.01, { lift: 0.4 });
      if (label) p.text(label, 0, 0, w * 0.14, N.cream, { weight: 700 });
    },
  };
}

/** The front of a sweeping roof: a tiled band whose corners turn up. */
function eaveSpec(
  k: string,
  w: number,
  h: number,
  col = N.gold,
  peak = 0,
): CardSpec {
  const outline: Pt[] = [
    [-w / 2 - 0.12, 0.14],
    [-w / 2 + 0.06, 0.0],
    [w / 2 - 0.06, 0.0],
    [w / 2 + 0.12, 0.14],
    [w / 2 - 0.18, h * 0.55],
    [w / 2 - 0.35 - peak, h],
    [-w / 2 + 0.35 + peak, h],
    [-w / 2 + 0.18, h * 0.55],
  ];
  return {
    k,
    outline,
    base: col,
    px: 768,
    print: (p) => {
      for (let x = -w / 2 + 0.05; x < w / 2; x += 0.08)
        p.line(
          [
            [x, 0.03],
            [x * (1 - 0.12), h * 0.9],
          ],
          shade(col, -0.18),
          0.012,
          0.6,
        );
      p.rect(-w / 2, 0, w, 0.05, shade(col, -0.3), 0, { lift: 0.3 });
      p.rect(
        -w / 2 + 0.35 + peak,
        h - 0.06,
        w - 0.7 - peak * 2,
        0.06,
        shade(col, -0.3),
        0.01,
        { lift: 0.3 },
      );
      for (const sx of [-1, 1])
        p.circle(sx * (w / 2 - 0.35 - peak), h + 0.0, 0.05, shade(col, -0.35), {
          lift: 0.3,
        });
    },
  };
}

/** Ink-wash mountains: sharp peaks with misty bands. */
export function peaksSpec(seed: number, w: number, h: number, col: string): CardSpec {
  const r = rng(seed);
  const peaks = Array.from({ length: 3 + Math.floor(r() * 2) }, () => ({
    c: (r() - 0.5) * w * 0.8,
    hh: h * (0.55 + r() * 0.45),
    rr: w * (0.16 + r() * 0.14),
  }));
  const n = 44;
  const top: Pt[] = Array.from({ length: n + 1 }, (_, i) => {
    const x = -w / 2 + (i / n) * w;
    const y = Math.max(
      0.08,
      ...peaks.map(
        (p) => p.hh * Math.pow(Math.max(0, 1 - Math.abs(x - p.c) / p.rr), 0.75),
      ),
    );
    return [x, y] as Pt;
  });
  return {
    k: `peaks-${seed}-${col}`,
    outline: [[-w / 2, 0], [w / 2, 0], ...top.slice().reverse()] as Pt[],
    base: col,
    seed,
    px: 640,
    print: (p) => {
      // darker ridges near the peaks, mist low down
      peaks.forEach((pk) => {
        p.layer(
          [
            [pk.c - pk.rr * 0.5, pk.hh * 0.45],
            [pk.c, pk.hh * 0.98],
            [pk.c + pk.rr * 0.25, pk.hh * 0.6],
            [pk.c + pk.rr * 0.1, pk.hh * 0.35],
          ],
          shade(col, -0.12),
          { lift: 0.3 },
        );
      });
      p.rect(-w / 2, 0, w, h * 0.22, shade(col, 0.3), 0, { lift: 0.2 });
    },
  };
}

/** A crooked pine with flat cloud-like foliage pads. */
export function CloudPine({
  at,
  seed: rawSeed,
  scale = 1,
}: {
  at: [number, number];
  seed: number;
  scale?: number;
}) {
  // seven shapes, reused (the cache keys below name the shape)
  const seed = rawSeed % 7;
  const r = rng(seed);
  const h = (1.5 + r() * 0.6) * scale;
  const lean = (r() - 0.5) * 0.3;
  const trunk: Pt[] = [
    [-0.07, 0],
    [0.07, 0],
    [0.05 + lean * 0.5, h * 0.5],
    [0.03 + lean, h],
    [-0.03 + lean, h],
    [-0.05 + lean * 0.5, h * 0.5],
  ];
  const pads = [
    { x: lean - 0.28, y: h * 0.55, w: 0.7 },
    { x: lean + 0.3, y: h * 0.75, w: 0.62 },
    { x: lean, y: h * 0.95, w: 0.8 },
  ];
  return (
    <Pop at={at} rotY={((rawSeed * 0.7) % 1) - 0.5}>
      <Card
        k={`cpine-trunk-${seed}-${scale}`}
        outline={trunk}
        base="#6B4F3A"
        px={128}
      />
      {pads.map((pd, i) => (
        <group key={i} position={[pd.x, pd.y - 0.08, 0.02 + i * 0.015]}>
          <Card
            k={`cpine-pad-${seed}-${i}-${scale}`}
            outline={shape
              .mound(pd.w * scale, 0.26 * scale, 4, seed + i, 0.3)
              .map(([x, y]) => [x, y] as Pt)}
            base={i === 2 ? N.jadeDark : N.jade}
            px={256}
            print={(p) => {
              for (let k = 0; k < 14; k++) {
                const x = (rng(seed + k)() - 0.5) * pd.w * 0.8 * scale;
                p.line(
                  [
                    [x, 0.03],
                    [x + 0.04, 0.16 * scale],
                  ],
                  shade(N.jade, -0.3),
                  0.012,
                  0.6,
                );
              }
            }}
          />
        </group>
      ))}
    </Pop>
  );
}

function bambooSpec(seed: number): CardSpec {
  const r = rng(seed);
  const h = 1.5 + r() * 0.6;
  return {
    k: `bamboo-${seed}`,
    outline: shape.mound(0.6, h, 3, seed, 0.12),
    base: "#8FA678",
    seed,
    px: 384,
    print: (p) => {
      for (let i = 0; i < 4; i++) {
        const x = -0.18 + i * 0.12;
        p.line(
          [
            [x, 0],
            [x + 0.02, h * 0.95],
          ],
          "#5F7A4C",
          0.03,
        );
        for (let y = 0.2; y < h; y += 0.24)
          p.line(
            [
              [x - 0.02, y],
              [x + 0.04, y],
            ],
            "#3F5A36",
            0.012,
          );
      }
      for (let i = 0; i < 26; i++) {
        const x = (r() - 0.5) * 0.5,
          y = h * (0.3 + r() * 0.65),
          a = (r() - 0.5) * 1.6;
        p.line(
          [
            [x, y],
            [x + Math.cos(a) * 0.14, y + Math.sin(a) * 0.05 - 0.04],
          ],
          i % 2 ? "#4E6A3F" : "#6F8C58",
          0.028,
        );
      }
    },
  };
}

export function scholarRockSpec(seed: number, scale = 1): CardSpec {
  return {
    k: `srock-${seed}-${scale}`,
    outline: shape.mound(0.42 * scale, 0.75 * scale, 3, seed, 0.3),
    base: "#A9A69C",
    seed,
    px: 256,
    print: (p) => {
      const r = rng(seed + 3);
      for (let i = 0; i < 4; i++)
        p.circle(
          (r() - 0.5) * 0.2 * scale,
          (0.15 + r() * 0.45) * scale,
          (0.035 + r() * 0.03) * scale,
          "#6F6C64",
          { lift: 0.3 },
        );
    },
  };
}

const stoneLantern: CardSpec = {
  k: "stone-lantern",
  outline: [
    [-0.14, 0],
    [0.14, 0],
    [0.06, 0.08],
    [0.06, 0.3],
    [0.12, 0.32],
    [0.12, 0.5],
    [0.2, 0.52],
    [0, 0.66],
    [-0.2, 0.52],
    [-0.12, 0.5],
    [-0.12, 0.32],
    [-0.06, 0.3],
    [-0.06, 0.08],
  ],
  base: "#BDB6A8",
  px: 128,
  print: (p) => p.rect(-0.06, 0.36, 0.12, 0.1, "#F2CF7A", 0.01, { lift: 0.4 }),
};

export const JADE: Greens = {
  name: "jade",
  leaf: "#7E9B78",
  dark: "#5C7A5A",
  light: "#A3B894",
  accent: "#E7A3A0",
  trunk: "#6B4F3A",
};
export const BLOSSOM: Greens = {
  name: "plum",
  leaf: "#E6B7B1",
  dark: "#CC8F8A",
  light: "#F4D6D1",
  accent: N.red,
  trunk: "#5B4636",
};

/* ------------------------------------------------------------------ landmarks --------------------------------------- */

/** 1 · Overview: Tiananmen Gate, with the palace wall behind it. */
export function Tiananmen() {
  const { x, z } = L[0];
  const W = 4.0,
    D = 1.3,
    H = 1.0;
  return (
    <Hotspot id="m0">
      <Pop at={[x, z - 1.4]} delay={0.02}>
        <Card
          k="nio-palace-wall"
          outline={[
            [-3.7, 0],
            [3.7, 0],
            [3.7, 0.55],
            [3.8, 0.6],
            [3.6, 0.72],
            [-3.6, 0.72],
            [-3.8, 0.6],
            [-3.7, 0.55],
          ]}
          base={N.red}
          px={1024}
          print={(p) => {
            p.rect(-3.8, 0.55, 7.6, 0.17, N.gold, 0.02, { lift: 0.4 });
            p.rect(-3.7, 0, 7.4, 0.06, N.marble, 0, { lift: 0.3 });
          }}
        />
      </Pop>
      <Pop at={[x, z]} pivotZ={-D / 2} delay={0.06}>
        <BoxFold
          k="nio-gate-base"
          w={W}
          d={D}
          h={H}
          wall={N.red}
          roof="#8F2A26"
          facade={(p) => {
            p.rect(-W / 2, 0, W, 0.09, N.marble, 0, { lift: 0.3 });
            p.rect(-W / 2, H - 0.02, W, 0.14, N.muted, 0, { lift: 0.3 });
            [-1.45, -0.72, 0, 0.72, 1.45].forEach((dx, i) => {
              const w = i === 2 ? 0.36 : 0.26,
                h = i === 2 ? 0.62 : 0.5;
              p.layer(
                (c) => {
                  c.moveTo(p.X(dx - w / 2), p.Y(0.09));
                  c.lineTo(p.X(dx - w / 2), p.Y(0.09 + h - w / 2));
                  c.arc(
                    p.X(dx),
                    p.Y(0.09 + h - w / 2),
                    (w / 2) * p.k,
                    Math.PI,
                    0,
                  );
                  c.lineTo(p.X(dx + w / 2), p.Y(0.09));
                  c.closePath();
                },
                "#4A1F1A",
                { lift: 0.5 },
              );
            });
            p.rect(-0.24, 0.76, 0.48, 0.16, N.gold, 0.02, { lift: 0.4 });
          }}
          seed={11}
        />
        <group position={[0, H + 0.02, -0.08]}>
          <BoxFold
            k="nio-gate-hall"
            w={3.3}
            d={0.9}
            h={0.52}
            gable={0.3}
            wall={N.red}
            roof={N.gold}
            facade={(p) => {
              for (let i = 0; i < 9; i++)
                p.rect(-1.6 + i * 0.4, 0, 0.07, 0.52, "#8F2A26", 0, {
                  lift: 0.3,
                });
              for (let i = 0; i < 8; i++)
                p.rect(-1.5 + i * 0.4, 0.12, 0.26, 0.3, "#C9A45C", 0.01, {
                  lift: 0.2,
                });
            }}
            seed={12}
          />
          {/* double eaves: a lower band and the upper roof, both turning up at the corners */}
          <group position={[0, 0.42, 0.5]}>
            <Card {...eaveSpec("nio-eave-low", 3.9, 0.3)} />
          </group>
          <group position={[0, 0.68, 0.2]}>
            <Card {...eaveSpec("nio-eave-high", 3.5, 0.5, N.gold, 0.25)} />
          </group>
          {[-0.95, 0.95].map((dx) => (
            <group key={dx} position={[dx, 0.12, 0.62]}>
              <Card {...lanternSpec("nio-gate-lantern", 0.3)} backPrint />
            </group>
          ))}
        </group>
      </Pop>
      {/* the carved marble columns (huabiao) in front */}
      {[-1, 1].map((sx) => (
        <Pop key={sx} at={[x + sx * 2.55, z + 1.25]} delay={0.14}>
          <Card
            k="nio-huabiao"
            outline={[
              [-0.08, 0],
              [0.08, 0],
              [0.07, 1.3],
              [0.24, 1.38],
              [0.24, 1.44],
              [0.07, 1.46],
              [0.09, 1.62],
              [0, 1.72],
              [-0.09, 1.62],
              [-0.07, 1.46],
              [-0.24, 1.44],
              [-0.24, 1.38],
              [-0.07, 1.3],
            ]}
            base={N.marble}
            px={256}
            backPrint
            print={(p) => {
              for (let y = 0.2; y < 1.25; y += 0.16)
                p.line(
                  [
                    [-0.06, y],
                    [0.06, y + 0.08],
                  ],
                  "#B9AE9C",
                  0.012,
                  0.8,
                );
            }}
          />
        </Pop>
      ))}
      <Flat
        at={[x + 2.75, z + 2.05]}
        spec={signSpec(
          "nio-title",
          ["NIO", "Brand Management Intern", "Jun – Sep 2026"],
          {
            w: 2.4,
            h: 0.95,
            board: N.red,
            inkColor: N.cream,
            post: N.deep,
            size: 0.26,
          },
        )}
        rotY={-0.12}
        delay={0.2}
      />
    </Hotspot>
  );
}

/** Ridge line under the Great Wall, in the card's own x. */
const ridgeY = (x: number) =>
  0.95 + Math.sin(x * 0.8) * 0.42 + Math.sin(x * 1.9 + 1) * 0.18;

/** The Great Wall itself: a crenellated wall riding a zigzag ridge, segment by segment, with a watchtower at
 * every bend. Each segment is a thick die-cut slab: the hillside below, the wall on top. */
const WALL_PATH: [number, number, number][] = [
  [0.6, -2.85, 0.15],
  [1.85, -3.65, 0.6],
  [3.05, -3.0, 1.05],
  [4.35, -3.9, 1.5],
  [5.7, -3.15, 0.95],
  [7.0, -4.0, 1.3],
  [8.4, -3.35, 0.55],
];
const WALL_H = 0.42;
const STONE = "#CFC4B1";

type WallPath = [number, number, number][];

function wallSegment(path: WallPath, key: string, i: number) {
  const [ax, az, ay] = path[i];
  const [bx, bz, by] = path[i + 1];
  const len = Math.hypot(bx - ax, bz - az);
  const h = len / 2;
  const top = (t: number) => ay + (by - ay) * t + WALL_H;
  // crenellated top, walked right to left
  const crest: Pt[] = [];
  const n = Math.max(6, Math.round(len / 0.11));
  for (let k = n; k > 0; k--) {
    const t1 = k / n, t0 = (k - 1) / n;
    const up = k % 2 === 0 ? 0.075 : 0;
    crest.push([-h + t1 * len, top(t1) + up], [-h + t0 * len, top(t0) + up]);
  }
  const outline: Pt[] = [[-h, 0], [h, 0], ...crest];
  return {
    at: [(ax + bx) / 2, (az + bz) / 2] as [number, number],
    rotY: Math.atan2(-(bz - az), bx - ax),
    spec: {
      k: `${key}-seg-${i}`,
      outline,
      base: STONE,
      px: 768,
      print: (p) => {
        // the hillside under the wall, with brush strokes of scrub
        p.poly([[-h, -0.05], [h, -0.05], [h, by], [-h, ay]], "#8F9C78");
        p.poly([[-h, -0.05], [h, -0.05], [h, by * 0.55], [-h, ay * 0.55]], "#7E8C69");
        const r = rng(400 + i);
        for (let k = 0; k < 14; k++) {
          const t = r(), xx = -h + t * len, yy = (ay + (by - ay) * t) * (0.2 + r() * 0.6);
          p.circle(xx, yy, 0.05 + r() * 0.04, "#6E7D5B", { lift: 0.3 });
        }
        // courses of stone, and the walkway's parapet line
        for (let c = 1; c < 4; c++) {
          const f = c / 4;
          p.line([[-h, ay + WALL_H * f], [h, by + WALL_H * f]], "#B5A993", 0.012, 0.8);
        }
        for (let xx = -h + 0.2; xx < h; xx += 0.34) {
          const t = (xx + h) / len;
          const y0 = ay + (by - ay) * t;
          p.line([[xx, y0], [xx, y0 + WALL_H * 0.75]], "#B5A993", 0.01, 0.6);
        }
        p.line([[-h, ay + 0.01], [h, by + 0.01]], "#9C907C", 0.02, 0.9);
      },
    } as CardSpec,
  };
}

function watchtower(path: WallPath, key: string, i: number) {
  const [x, z, y] = path[i];
  const H = y + WALL_H + 0.42;
  return (
    <Pop key={`t${i}`} name={`${key}-tower-${i}`} at={[x, z]} pivotZ={-0.26} delay={0.05 + i * 0.03}>
      <BoxFold
        k={`${key}-tower-${i}`}
        w={0.55}
        d={0.52}
        h={H}
        wall={STONE}
        roof="#B3A895"
        facade={(p) => {
          p.rect(-0.275, -0.05, 0.55, y + 0.02, "#8F9C78");
          for (let k = 0; k < 4; k++) p.rect(-0.25 + k * 0.15, H, 0.09, 0.1, "#BDB2A0", 0, { lift: 0.3 });
          p.layer((c) => {
            c.moveTo(p.X(-0.07), p.Y(y + 0.12));
            c.lineTo(p.X(-0.07), p.Y(y + 0.3));
            c.arc(p.X(0), p.Y(y + 0.3), 0.07 * p.k, Math.PI, 0);
            c.lineTo(p.X(0.07), p.Y(y + 0.12));
            c.closePath();
          }, "#5E5348", { lift: 0.4 });
        }}
        sidePrint={(p) => p.rect(-0.26, -0.05, 0.52, y + 0.02, "#7E8C69")}
        seed={200 + i}
      />
    </Pop>
  );
}

export function WallRun({ path = WALL_PATH, k = "nio-gw" }: { path?: WallPath; k?: string }) {
  return (
    <>
      {path.slice(0, -1).map((_, i) => {
        const seg = wallSegment(path, k, i);
        return (
          // a wall run is built into its watchtowers and meets the next run at them
          <Pop
            key={`s${i}`}
            name={`${k}-seg-${i}`}
            allow={[`${k}-tower-${i}`, `${k}-tower-${i + 1}`, `${k}-seg-${i - 1}`, `${k}-seg-${i + 1}`]}
            at={seg.at}
            rotY={seg.rotY}
            delay={0.03 + i * 0.03}
          >
            <Solid k={seg.spec.k} outline={seg.spec.outline} base={STONE} band="#B9AE9B" print={seg.spec.print} depth={0.2} px={768} position={[0, 0, -0.1]} />
          </Pop>
        );
      })}
      {path.slice(1, -1).map((_, j) => watchtower(path, k, j + 1))}
    </>
  );
}

/** 2 · Context: the Great Wall on its ridge, a watchtower by the road and three banners for the three brands. */
function GreatWall() {
  const { x, z } = L[1];
  const W = 7.8,
    cx = 4.4;
  const n = 60;
  const xs = Array.from({ length: n + 1 }, (_, i) => -W / 2 + (i / n) * W);
  const ridge: Pt[] = [
    [W / 2, 0],
    ...xs
      .slice()
      .reverse()
      .map((xx) => [xx, ridgeY(xx) - 0.02] as Pt),
    [-W / 2, 0],
  ].reverse() as Pt[];
  return (
    <Hotspot id="m1">
      {/* the wall and its towers are built along the ridge */}
      <Pop at={[cx, -4.1]} delay={0.02} name="nio-ridge" allow={["nio-gw-*"]}>
        <Card
          k="nio-ridge"
          outline={ridge}
          base="#9EA78A"
          px={1024}
          print={(p) => {
            for (let i = 0; i < 40; i++) {
              const xx = -W / 2 + (i / 40) * W;
              p.line(
                [
                  [xx, 0.05],
                  [xx + 0.2, ridgeY(xx) * 0.7],
                ],
                "#8A9578",
                0.02,
                0.5,
              );
            }
          }}
        />
      </Pop>
      <WallRun />
      {/* the watchtower by the road, and a stretch of wall running off from it */}
      <Pop at={[x - 0.9, z + 0.1]} pivotZ={-0.55} delay={0.08}>
        <BoxFold
          k="nio-tower"
          w={1.3}
          d={1.1}
          h={1.45}
          wall="#C9BFAE"
          roof="#B3A895"
          facade={(p) => {
            for (let i = 0; i < 6; i++)
              p.rect(-0.65 + i * 0.24, 1.45, 0.13, 0.12, "#A99E8B", 0, {
                lift: 0.3,
              });
            for (let y = 0.15; y < 1.45; y += 0.18)
              p.line(
                [
                  [-0.65, y],
                  [0.65, y],
                ],
                "#B3A895",
                0.01,
                0.8,
              );
            for (const dx of [-0.3, 0.3]) {
              p.layer(
                (c) => {
                  c.moveTo(p.X(dx - 0.1), p.Y(0.7));
                  c.lineTo(p.X(dx - 0.1), p.Y(1.0));
                  c.arc(p.X(dx), p.Y(1.0), 0.1 * p.k, Math.PI, 0);
                  c.lineTo(p.X(dx + 0.1), p.Y(0.7));
                  c.closePath();
                },
                "#5E5348",
                { lift: 0.4 },
              );
            }
            p.layer(
              (c) => {
                c.moveTo(p.X(-0.16), p.Y(0));
                c.lineTo(p.X(-0.16), p.Y(0.35));
                c.arc(p.X(0), p.Y(0.35), 0.16 * p.k, Math.PI, 0);
                c.lineTo(p.X(0.16), p.Y(0));
                c.closePath();
              },
              "#4A4038",
              { lift: 0.4 },
            );
          }}
          seed={21}
        />
      </Pop>
      <Pop at={[x + 1.35, z - 0.1]} rotY={-0.25} delay={0.12}>
        <Card
          k="nio-wall-run"
          outline={[
            [-1.0, 0],
            [1.0, 0],
            [1.0, 0.55],
            ...Array.from({ length: 16 }, (_, i) => {
              const xx = 1.0 - (i / 15) * 2.0;
              return [xx, 0.55 + (i % 2 ? 0.1 : 0)] as Pt;
            }),
            [-1.0, 0.55],
          ]}
          base="#C9BFAE"
          px={512}
          print={(p) => {
            for (let y = 0.1; y < 0.55; y += 0.13)
              p.line(
                [
                  [-1, y],
                  [1, y],
                ],
                "#B3A895",
                0.01,
                0.8,
              );
          }}
        />
      </Pop>
      {/* three banners: ABOVE ran across three NIO brands */}
      {[N.red, N.gold, N.cream].map((col, i) => (
        <Pop
          key={i}
          at={[x - 2.6 + i * 0.45, z + 0.9 + (i % 2) * 0.2]}
          delay={0.16 + i * 0.04}
        >
          <Card
            k={`nio-banner-${i}`}
            outline={[
              [-0.02, 0],
              [0.02, 0],
              [0.02, 1.05],
              [0.36, 1.18],
              [0.02, 1.4],
              [0.02, 1.5],
              [-0.02, 1.5],
            ]}
            base="#5B4636"
            px={256}
            backPrint
            print={(p) =>
              p.poly(
                [
                  [0.02, 1.07],
                  [0.36, 1.2],
                  [0.02, 1.38],
                ],
                col,
                { lift: 0.4 },
              )
            }
          />
        </Pop>
      ))}
      <Flat
        at={[x + 1.6, z + 1.75]}
        spec={signSpec(
          "nio-above",
          ["ABOVE", "brand-compliance scoring", "across three NIO brands"],
          {
            w: 2.1,
            h: 0.78,
            board: N.cream,
            inkColor: N.deep,
            post: N.deep,
            size: 0.22,
          },
        )}
        rotY={-0.1}
        delay={0.2}
      />
    </Hotspot>
  );
}

function courtyard(k: string, label: string) {
  return (
    <BoxFold
      k={k}
      w={1.7}
      d={1.2}
      h={0.95}
      gable={0.38}
      wall="#B9B3A8"
      roof={N.tile}
      facade={(p) => {
        for (let y = 0.1; y < 0.95; y += 0.1)
          p.line(
            [
              [-0.85, y],
              [0.85, y],
            ],
            "#A49E93",
            0.008,
            0.8,
          );
        p.rect(-0.2, 0, 0.4, 0.66, N.red, 0.02, { lift: 0.5 });
        p.line(
          [
            [0, 0],
            [0, 0.66],
          ],
          N.deep,
          0.012,
        );
        for (const dx of [-0.08, 0.08]) p.circle(dx, 0.33, 0.02, N.gold);
        p.rect(-0.3, 0.7, 0.6, 0.14, "#3E3A35", 0.01, { lift: 0.4 });
        p.text(label, 0, 0.77, 0.08, N.cream, { weight: 700 });
        for (const dx of [-0.62, 0.62])
          p.rect(dx - 0.12, 0.42, 0.24, 0.2, "#8E8579", 0.01, { lift: 0.3 });
      }}
      seed={31}
    />
  );
}

/** 3 · Coordination: a hutong lane. The brand courtyard and the engineering courtyard, three lanterns strung between. */
function Hutong() {
  const { x, z } = L[2];
  const lanterns = ["Blockers", "Estimates", "Delivery dates"];
  return (
    <Hotspot id="m2">
      <Pop at={[x - 2.25, z]} pivotZ={-0.6} rotY={0.18} delay={0.04}>
        {courtyard("nio-court-brand", "BRAND")}
      </Pop>
      <Pop at={[x + 2.25, z]} pivotZ={-0.6} rotY={-0.18} delay={0.08}>
        {courtyard("nio-court-eng", "ENGINEERING")}
      </Pop>
      <Pop at={[x, z + 0.5]} delay={0.14}>
        <Bar
          k="nio-post"
          a={[-1.15, 0]}
          b={[-1.15, 1.75]}
          w={0.07}
          color="#5B4636"
        />
        <Bar
          k="nio-post"
          a={[1.15, 0]}
          b={[1.15, 1.75]}
          w={0.07}
          color="#5B4636"
        />
        <Bar
          k="nio-string"
          a={[-1.15, 1.68]}
          b={[1.15, 1.68]}
          w={0.025}
          color="#3E3A35"
        />
        {lanterns.map((t, i) => (
          <group key={t} position={[-0.72 + i * 0.72, 1.2, 0.02]}>
            <Card {...lanternSpec(`nio-lantern-${i}`, 0.62, t)} backPrint />
          </group>
        ))}
      </Pop>
      <Flat
        at={[x, z + 2.0]}
        spec={signSpec(
          "nio-coord",
          ["Coordination", "brand and engineering teams"],
          {
            w: 2.0,
            h: 0.6,
            board: N.cream,
            inkColor: N.deep,
            post: N.deep,
            size: 0.2,
          },
        )}
        delay={0.2}
      />
    </Hotspot>
  );
}

/** 4 · Testing: a garden pavilion on the lotus pond, fourteen lanterns around it for the fourteen brand experts. */
function Pavilion() {
  const { x, z } = L[3];
  const roof: Pt[] = [
    [-1.08, 0.14],
    [-0.92, 0],
    [0.92, 0],
    [1.08, 0.14],
    [0.62, 0.2],
    [0.32, 0.4],
    [0.12, 0.64],
    [0.03, 0.84],
    [-0.03, 0.84],
    [-0.12, 0.64],
    [-0.32, 0.4],
    [-0.62, 0.2],
  ];
  const ring = Array.from({ length: 14 }, (_, i) => {
    const a = Math.PI * 0.02 + (i / 13) * Math.PI * 0.96;
    return [x + Math.cos(a) * 2.45, z + 0.1 + Math.sin(a) * 1.05] as [
      number,
      number,
    ];
  });
  return (
    <Hotspot id="m3">
      <Pop at={[x, z]} delay={0.05}>
        {[
          [-0.55, -0.45],
          [0.55, -0.45],
          [-0.55, 0.45],
          [0.55, 0.45],
        ].map(([px, pz], i) => (
          <group key={i} position={[0, 0, pz]}>
            <Bar
              k="nio-pav-post"
              a={[px, 0]}
              b={[px, 1.25]}
              w={0.08}
              color={N.red}
            />
          </group>
        ))}
        <group position={[0, 0.16, 0.45]}>
          <Card
            k="nio-pav-rail"
            outline={[
              [-0.6, 0],
              [0.6, 0],
              [0.6, 0.28],
              [-0.6, 0.28],
            ]}
            base={N.red}
            px={256}
            print={(p) => {
              for (let i = 0; i < 6; i++)
                p.rect(-0.55 + i * 0.19, 0.05, 0.13, 0.18, N.cream, 0.01, {
                  lift: 0.3,
                });
            }}
          />
        </group>
        <group position={[0, 1.22, 0]}>
          <Cross
            spec={{
              k: "nio-pav-roof",
              outline: roof,
              base: N.tile,
              px: 512,
              print: (p) => {
                p.rect(-1, 0, 2, 0.05, N.gold, 0, { lift: 0.3 });
                for (let xx = -0.9; xx < 0.9; xx += 0.09)
                  p.line(
                    [
                      [xx, 0.04],
                      [xx * 0.15, 0.78],
                    ],
                    shade(N.tile, -0.2),
                    0.01,
                    0.6,
                  );
                p.circle(0, 0.86, 0.06, N.gold, { lift: 0.4 });
              },
            }}
            rotY={0}
          />
        </group>
      </Pop>
      {ring.map((at, i) => (
        <Pop key={i} at={at} delay={0.12 + i * 0.02}>
          <Bar
            k="nio-ring-post"
            a={[0, 0]}
            b={[0, 0.62]}
            w={0.035}
            color="#5B4636"
          />
          <group position={[0, 0.5, 0.02]}>
            <Card {...lanternSpec("nio-ring-lantern", 0.2)} backPrint />
          </group>
        </Pop>
      ))}
      <Flat
        at={[x - 1.9, z + 2.35]}
        spec={signSpec(
          "nio-test",
          ["Pre-launch testing", "with 14 brand experts"],
          {
            w: 2.0,
            h: 0.62,
            board: N.cream,
            inkColor: N.deep,
            post: N.deep,
            size: 0.2,
          },
        )}
        rotY={0.1}
        delay={0.22}
      />
      <Flat
        at={[x + 1.05, z + 2.4]}
        spec={signSpec(
          "nio-tested",
          ["Invitations", "score submission · result records"],
          {
            w: 2.0,
            h: 0.56,
            board: "#F1E3D3",
            inkColor: N.ink,
            post: N.deep,
            size: 0.17,
          },
        )}
        rotY={-0.1}
        delay={0.26}
      />
    </Hotspot>
  );
}

function pagodaOutline(): Pt[] {
  const right: Pt[] = [
    [0.8, 0],
    [0.8, 0.16],
  ];
  let y = 0.16;
  for (let i = 0; i < 5; i++) {
    const bw = 1.0 - i * 0.15,
      ew = bw + 0.52;
    right.push(
      [bw / 2, y],
      [bw / 2, y + 0.42],
      [ew / 2 - 0.06, y + 0.42],
      [ew / 2 + 0.05, y + 0.56],
      [Math.max(bw / 2 - 0.08, 0.12), y + 0.6],
    );
    y += 0.6;
  }
  right.push([0.05, y], [0.02, y + 0.6], [0, y + 0.66]);
  const left = right
    .slice()
    .reverse()
    .map(([a, b]) => [-a, b] as Pt);
  return [...right, ...left.slice(1)];
}

function cabinet(k: string, label: string) {
  return (
    <BoxFold
      k={k}
      w={0.9}
      d={0.6}
      h={0.95}
      gable={0}
      wall="#7A3B2E"
      roof="#6A3228"
      facade={(p) => {
        p.rect(-0.38, 0.72, 0.76, 0.17, N.cream, 0.02, { lift: 0.4 });
        p.text(label, 0, 0.8, 0.09, N.deep, { weight: 700 });
        for (let r = 0; r < 3; r++)
          for (let c = 0; c < 3; c++) {
            p.rect(
              -0.38 + c * 0.26,
              0.08 + r * 0.21,
              0.22,
              0.17,
              shade("#7A3B2E", 0.12),
              0.01,
              { lift: 0.3 },
            );
            p.circle(-0.27 + c * 0.26, 0.165 + r * 0.21, 0.018, N.gold);
          }
      }}
      seed={41}
    />
  );
}

/** 5 · Information architecture: the pagoda archive, and cabinets for images, logos and guidelines. */
function PagodaArchive() {
  const { x, z } = L[4];
  return (
    <Hotspot id="m4">
      <Pop at={[x - 0.4, z - 0.4]} delay={0.04}>
        <Cross
          spec={{
            k: "nio-pagoda",
            outline: pagodaOutline(),
            base: N.red,
            px: 768,
            print: (p) => {
              p.rect(-0.8, 0, 1.6, 0.16, N.stone, 0, { lift: 0.3 });
              let y = 0.16;
              for (let i = 0; i < 5; i++) {
                const bw = 1.0 - i * 0.15,
                  ew = bw + 0.52;
                p.layer(
                  (c) => {
                    c.moveTo(p.X(-bw / 2), p.Y(y + 0.42));
                    c.lineTo(p.X(-ew / 2 + 0.06), p.Y(y + 0.42));
                    c.lineTo(p.X(-ew / 2 - 0.05), p.Y(y + 0.56));
                    c.lineTo(p.X(-bw / 2 + 0.08), p.Y(y + 0.6));
                    c.lineTo(p.X(bw / 2 - 0.08), p.Y(y + 0.6));
                    c.lineTo(p.X(ew / 2 + 0.05), p.Y(y + 0.56));
                    c.lineTo(p.X(ew / 2 - 0.06), p.Y(y + 0.42));
                    c.lineTo(p.X(bw / 2), p.Y(y + 0.42));
                    c.closePath();
                  },
                  N.tile,
                  { lift: 0.4 },
                );
                p.rect(-ew / 2, y + 0.42, ew, 0.03, N.gold, 0, { lift: 0.3 });
                p.rect(-0.08, y + 0.08, 0.16, 0.24, N.gold, 0.06, {
                  lift: 0.3,
                });
                y += 0.6;
              }
              p.rect(-0.04, y, 0.08, 0.6, N.gold, 0.02, { lift: 0.3 });
            },
          }}
          rotY={0.3}
        />
      </Pop>
      {[
        ["Images", -2.4, 0.3],
        ["Logos", 1.6, 0.15],
        ["Guidelines", 2.7, 0.45],
      ].map(([t, dx, dz], i) => (
        <Pop
          key={t as string}
          at={[x + (dx as number), z + (dz as number)]}
          pivotZ={-0.3}
          rotY={(i - 1) * -0.15}
          delay={0.12 + i * 0.05}
        >
          {cabinet(`nio-cab-${i}`, t as string)}
        </Pop>
      ))}
      <Flat
        at={[x - 1.2, z + 2.2]}
        spec={signSpec(
          "nio-ia",
          ["Brand Protocol", "information architecture"],
          {
            w: 2.0,
            h: 0.6,
            board: N.cream,
            inkColor: N.deep,
            post: N.deep,
            size: 0.2,
          },
        )}
        rotY={0.08}
        delay={0.24}
      />
    </Hotspot>
  );
}

/** A paper globe: three discs slotted together, so it reads round from any side. */
export function globe(k: string, r: number) {
  const spec: CardSpec = {
    k,
    outline: Array.from({ length: 36 }, (_, i) => [Math.cos((i / 36) * Math.PI * 2) * r, r + Math.sin((i / 36) * Math.PI * 2) * r] as Pt),
    base: "#C9575A",
    px: 384,
    backPrint: true,
    print: (p) => {
      p.circle(-r * 0.32, r * 1.35, r * 0.34, "#DE8A86", { lift: 0.35 });
      p.circle(-r * 0.42, r * 1.48, r * 0.12, "#F2C2BA", { lift: 0.3 });
      p.rect(-r, r - 0.018, r * 2, 0.036, "#E8D9C4", 0, { lift: 0.3 });
    },
  };
  return (
    <>
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((a, i) => (
        <Card key={i} {...spec} rotation={[0, a, 0]} />
      ))}
    </>
  );
}

function MaybeSpin({ on, children }: { on: boolean; children: ReactNode }) {
  return on ? <Spin speed={0.25}>{children}</Spin> : <>{children}</>;
}

/** The Oriental Pearl Tower: three slanted legs, three columns, and its pink spheres strung up the shaft. */
export function PearlTower({ spin = false }: { spin?: boolean }) {
  const legs: Pt[] = [[-0.62, 0], [-0.5, 0], [-0.07, 1.25], [0.07, 1.25], [0.5, 0], [0.62, 0], [0.12, 1.6], [0.07, 4.3], [0.025, 5.25], [-0.025, 5.25], [-0.07, 4.3], [-0.12, 1.6]];
  const shaft: CardSpec = {
    k: "nio-pearl-shaft",
    outline: legs,
    base: "#E6DCC8",
    px: 512,
    backPrint: true,
    print: (p) => {
      p.line([[-0.05, 1.6], [-0.04, 4.3]], "#C9BDA6", 0.02, 0.8);
      p.line([[0.05, 1.6], [0.04, 4.3]], "#C9BDA6", 0.02, 0.8);
      for (const y of [0.45, 0.85]) p.line([[-0.56 + y * 0.35, y], [0.56 - y * 0.35, y]], "#B9AE9C", 0.03);
    },
  };
  return (
    <group>
      <Cross spec={shaft} rotY={0} />
      <Cross spec={shaft} rotY={Math.PI / 3} />
      <group position={[0, 1.55, 0]}><MaybeSpin on={spin}>{globe("nio-pearl-a", 0.52)}</MaybeSpin></group>
      <group position={[0, 3.32, 0]}><MaybeSpin on={spin}>{globe("nio-pearl-b", 0.34)}</MaybeSpin></group>
      <group position={[0, 4.35, 0]}><MaybeSpin on={spin}>{globe("nio-pearl-c", 0.14)}</MaybeSpin></group>
      {[2.55, 2.9].map((y) => (
        <group key={y} position={[0, y, 0]}>{globe(`nio-pearl-bead-${y}`, 0.09)}</group>
      ))}
    </group>
  );
}

export function bund(k: string, w: number, h: number, kind: number) {
  return (
    <BoxFold
      k={k}
      w={w}
      d={0.8}
      h={h}
      gable={kind === 1 ? 0.5 : 0}
      wall={kind === 2 ? "#D9CDB6" : "#E6DCC8"}
      roof={kind === 1 ? "#5E8A7A" : "#B3A895"}
      facade={(p) => {
        p.rect(-w / 2, 0, w, 0.18, "#B9AE9C", 0, { lift: 0.3 });
        for (let c = 0; c < Math.floor(w / 0.22); c++)
          for (let r = 0; r < Math.floor((h - 0.3) / 0.28); r++)
            p.rect(
              -w / 2 + 0.1 + c * 0.22,
              0.3 + r * 0.28,
              0.1,
              0.16,
              "#8E8579",
              0.01,
              { lift: 0.3 },
            );
        if (kind === 0) {
          p.circle(0, h - 0.05, 0.12, N.cream, { lift: 0.4 });
          p.line(
            [
              [0, h - 0.05],
              [0, h + 0.03],
            ],
            N.ink,
            0.012,
          );
        }
      }}
      seed={51 + kind}
    />
  );
}

/** 6 · Outcome: Shanghai. The Bund on this bank, the Oriental Pearl Tower across the river, the work under NDA. */
function Shanghai() {
  const { x, z } = L[5];
  return (
    <Hotspot id="m5">
      <Pop at={[x + 0.5, -4.1]} delay={0.04}>
        <PearlTower />
      </Pop>
      {[
        [-3.5, 1.0, 1.3, 0],
        [-2.4, 0.9, 1.0, 2],
        [3.55, 0.85, 1.05, 1],
      ].map(([dx, w, h, kind], i) => (
        <Pop
          key={i}
          at={[x + dx, z - 0.3]}
          pivotZ={-0.4}
          delay={0.08 + i * 0.04}
        >
          {bund(`nio-bund-${i}`, w, h, kind)}
        </Pop>
      ))}
      <Pop at={[x + 1.85, z + 0.55]} rotY={-0.15} delay={0.14}>
        <ImageBoard
          k="nio-nda"
          src="/images/nio/nda-3.webp"
          w={2.0}
          h={1.25}
          frame={N.deep}
          legs={0.4}
        />
      </Pop>
      <Flat
        at={[x - 1.6, z + 2.05]}
        spec={signSpec("nio-end", ["Under NDA", "a case study will follow"], {
          w: 1.9,
          h: 0.6,
          board: N.cream,
          inkColor: N.deep,
          post: N.deep,
          size: 0.2,
        })}
        rotY={-0.1}
        delay={0.2}
      />
    </Hotspot>
  );
}

function Landmarks() {
  return (
    <>
      <Tiananmen />
      <GreatWall />
      <Hutong />
      <Pavilion />
      <PagodaArchive />
      <Shanghai />
    </>
  );
}

/* ------------------------------------------------------------------ backdrop ------------------------------------------ */

/** Pieces placed in a band, never across the gutter or a fold-out crease. */
export function spanPieces(
  end: number,
  step: number,
  width: number,
  inset = 0.15,
) {
  const segs: [number, number][] = [
    [-9, 0],
    [0, 9],
  ];
  for (let a = 9; a < end; a += 9) segs.push([a, a + 9]);
  const out: { x: number; w: number }[] = [];
  segs.forEach(([a, b]) => {
    const n = Math.max(1, Math.round((b - a) / step));
    const w = Math.min(width, (b - a - inset * 2) / Math.max(1, n * 0.75));
    for (let i = 0; i < n; i++) {
      const xx = a + ((i + 0.5) / n) * (b - a);
      const half = Math.min(w / 2, xx - a - inset, b - inset - xx);
      out.push({ x: xx, w: half * 2 });
    }
  });
  return out;
}

export const SKY = ["#B8C0BC", "#A3AEAA", "#8E9C99"];

function Backdrop() {
  const back = spanPieces(36, 3.0, 3.6);
  const mid = spanPieces(36, 4.5, 4.2).map((p, i) => ({
    ...p,
    // shifted for rhythm, then kept on its own panel (never across the gutter or a crease)
    x: onPanel(p.x + (i % 2 ? 0.4 : -0.4), p.w / 2),
  }));
  // Pudong across the river: a few slim towers, no particular building
  const towers = [
    [36.8, 1.6],
    [37.5, 2.3],
    [38.3, 1.9],
    [39.2, 2.8],
    [42.8, 2.1],
    [43.5, 2.9],
    [44.3, 1.7],
  ];
  return (
    <>
      {back.map((p, i) => (
        <Flat
          key={`b${i}`}
          at={[p.x, -5.75]}
          spec={peaksSpec(100 + i, p.w, 2.3 + (i % 3) * 0.3, SKY[0])}
        />
      ))}
      {mid.map((p, i) => (
        <Flat
          key={`m${i}`}
          at={[p.x, -5.3]}
          spec={peaksSpec(140 + i, p.w, 1.5 + (i % 2) * 0.3, SKY[1])}
        />
      ))}
      {towers.map(([tx, h], i) => (
        <Pop key={`t${i}`} at={[tx, -5.6]} delay={0.05 * i}>
          <Card
            k={`nio-tower-${i}`}
            outline={[
              [-0.22, 0],
              [0.22, 0],
              [0.22, h - 0.3],
              [0.12, h],
              [-0.12, h],
              [-0.22, h - 0.3],
            ]}
            base={i % 2 ? "#BAC4C4" : "#C9CFCB"}
            px={256}
            print={(p) => {
              for (let y = 0.2; y < h - 0.3; y += 0.14)
                p.line(
                  [
                    [-0.18, y],
                    [0.18, y],
                  ],
                  "#9EAAAA",
                  0.012,
                  0.8,
                );
            }}
          />
        </Pop>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ fill ------------------------------------------- */

function fill(
  x: number,
  z: number,
  i: number,
  at: { front: boolean; near: number },
) {
  // the river and the far bank stay clear; the Great Wall's ridge too
  if (x > 36 && z < -2.6) return null;
  if (x > 0.3 && x < 8.6 && z < -3.2) return null;
  const k = i % 7;
  if (at.front || at.near < 1.1) {
    if (k === 0)
      return (
        <Flat
          key={i}
          at={[x, z]}
          spec={scholarRockSpec(i % 6, 0.6)}
          rotY={(i % 3) * 0.2 - 0.2}
        />
      );
    if (k === 1 || k === 4)
      return (
        <Flat
          key={i}
          at={[x, z]}
          spec={bushSpec(i % 6, JADE, 0.55)}
          rotY={(i % 3) * 0.2 - 0.2}
        />
      );
    if (k === 2)
      return (
        <Flat
          key={i}
          at={[x, z]}
          spec={stoneLantern}
          rotY={(i % 4) * 0.15 - 0.2}
        />
      );
    return null;
  }
  if (k === 0 || k === 3)
    return (
      <CloudPine key={i} at={[x, z]} seed={i} scale={0.85 + (i % 3) * 0.1} />
    );
  if (k === 1)
    return (
      <Flat
        key={i}
        at={[x, z]}
        spec={bambooSpec(i % 5)}
        rotY={(i % 3) * 0.2 - 0.2}
      />
    );
  if (k === 2)
    return (
      <Pop key={i} at={[x, z]}>
        <Cross
          spec={treeSpec(i % 6, BLOSSOM, 0.8)}
          spec2={treeSpec((i + 3) % 6, BLOSSOM, 0.8)}
          rotY={(i * 0.37) % 1.2}
        />
      </Pop>
    );
  if (k === 4)
    return <Flat key={i} at={[x, z]} spec={scholarRockSpec(i % 6)} />;
  return null;
}

/* ------------------------------------------------------------------ config ---------------------------------------- */

function Car({ motion }: CharacterProps) {
  return <ElectricCar motion={motion} />;
}

// Not registered since 2026-12-29: the NIO chapter became a scrolling case study (lib/nio-case.ts). The landmarks above
// are still used by the NIO cover (previews.tsx) and the End of an Era journey; this definition is kept for reference.
export const NIO_JOURNEY: JourneyDef = {
  key: "nio",
  seed: 88,
  paper: N.paper,
  panels: PANELS,
  road: ROAD,
  stops: STOPS,
  Character: Car,
  roadStyle: { color: "#DCCBA8", dash: "rgba(168,50,45,0.5)" },
  signs: {
    post: "#8C6B3F",
    upcoming: N.cream,
    active: N.red,
    done: N.muted,
    ink: N.deep,
    shape: "lantern",
  },
  paint,
  Landmarks,
  Backdrop,
  keep: [
    // nothing tall between a landmark and the road
    ...L.map(({ x, z }) => ({
      path: [
        [x - 3.2, z + 0.6],
        [x + 3.2, z + 0.6],
      ] as Pt[],
      r: 2.3,
    })),
    {
      path: [
        [-8.8, -3.4],
        [-1.2, -3.4],
      ] as Pt[],
      r: 0.6,
    },
  ],
  greens: () => ({
    name: "jade",
    leaf: N.jade,
    dark: N.jadeDark,
    light: "#93AD86",
    accent: N.red,
    trunk: "#6B4F3A",
  }),
  fill,
  fillCount: 150,
  // at the Bund, the camera lifts to take in the Pearl Tower
  lift: (x) => Math.min(1, Math.max(0, (x - 36) / 4)) * 1.1,
};
