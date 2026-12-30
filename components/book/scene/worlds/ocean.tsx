"use client";

// Ocean Dive: the sea in cross-section, like a diorama. Across the back, a sky panel and in front of it the water
// column, its wavy surface line splitting the two: above it a fishing boat rocks on the swell, a fisher's rod and
// line dropping into the water. In front, the sea floor: coral, kelp and sea fans, schools of pixel-art fish
// swimming past, and the submarine (the focal piece) diving with its propeller turning, as in the game, where
// every right answer takes the submarine deeper.

import { Card, Cross, Hotspot, Pop, type CardSpec } from "../pieces";
import { shade, type Painter, type Pt } from "../paper";
import { Birds, Sway, Swell, makeGround, type Ground } from "../kit";
import { Bar } from "../journey/bicycle";
import { OpenSign, type CoverView } from "./previews";
import { EsmeDiving } from "../avatar/roles";
import { Bob, Rock, Slab, Travel, box, ellipse, fillPoly, strokeLine, inkDot, inkRect } from "./craft";

const O = {
  paper: "#DCEAE6",
  sand: "#E9DDC0",
  sandDark: "#D8C8A4",
  sky: "#CFE6F0",
  skyHigh: "#E8F3F6",
  surface: "#7FC3D3",
  mid: "#3E8FB0",
  deep: "#245E80",
  foam: "#F4FBFC",
  coral: "#E8806A",
  coralPink: "#F0A3A0",
  coralGold: "#EDB45C",
  purple: "#9C7BB8",
  kelp: "#5E9A6E",
  kelpDark: "#477A56",
  sub: "#F2C14E",
  subDark: "#D49A2C",
  boat: "#C5533F",
  ink: "#23303A",
};

export const OCEAN_VIEW: CoverView = {
  target: [0.8, 1.6, -1.0], dist: 24, pitch: 0.44, yaw: 0.0,
  portrait: { target: [4.0, 1.8, -1.4], dist: 20, pitch: 0.4, yaw: -0.04 },
};
export const OCEAN_ANCHORS: Record<string, [number, number, number]> = { open: [6.0, 1.6, 4.0], summary: [3.6, 1.8, -1.0] };

const WATER = 2.65;

export function paintOcean() {
  return makeGround(1701, O.paper, (g: Ground) => {
    const { ctx, gx, gz, s, rand } = g;
    // the sea floor: sand, deepening to blue-green toward the back where the water column stands
    const gr = ctx.createLinearGradient(0, gz(-6), 0, gz(6));
    gr.addColorStop(0, "#9CC8CF");
    gr.addColorStop(0.45, "#CFE0D6");
    gr.addColorStop(1, O.sand);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, g.W, g.H);
    // ripples in the sand
    for (let i = 0; i < 26; i++) {
      const x = -9 + rand() * 18, z = -2 + rand() * 8;
      strokeLine(g, [[x, z], [x + 0.4, z - 0.08], [x + 0.8, z], [x + 1.2, z - 0.08]], "rgba(150,130,90,0.3)", 0.03);
    }
    // caustic light shimmering on the floor
    for (let i = 0; i < 60; i++) {
      const x = -9 + rand() * 18, z = -5 + rand() * 10;
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.lineWidth = s * 0.025;
      ctx.beginPath();
      ctx.ellipse(gx(x), gz(z), s * (0.15 + rand() * 0.2), s * (0.08 + rand() * 0.1), rand() * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    // a few shells and pebbles
    for (let i = 0; i < 18; i++) fillPoly(g, ellipse(0.06 + rand() * 0.06, 0.05, -8.5 + rand() * 17, 1 + rand() * 4.8, 8), rand() > 0.5 ? "#F4E6D8" : "#C9B89A");
  });
}

/* ------------------------------------------------------------------ sky and water column ------------------------------ */

function skySpec(k: string, w: number, sun: boolean): CardSpec {
  const h = 4.6;
  return {
    k,
    outline: box(w, h),
    base: O.sky,
    px: 768,
    print: (p) => {
      p.rect(-w / 2, h * 0.6, w, h * 0.4, O.skyHigh);
      if (sun) {
        p.circle(2.6, 4.0, 0.42, "#FFE4A0", { lift: 0.4 });
        p.circle(2.6, 4.0, 0.3, "#FFD57A");
      }
      for (const [x, y, r] of (sun ? [[-2.6, 3.9, 0.3], [-0.6, 4.2, 0.22]] : [[-2.2, 4.0, 0.32], [1.4, 4.25, 0.24], [3.2, 3.7, 0.2]]) as [number, number, number][]) {
        p.layer([...ellipse(r * 1.6, r * 0.6, x, y, 12)], "#FFFFFF", { lift: 0.3 });
        p.layer([...ellipse(r, r * 0.7, x + r * 0.4, y + r * 0.3, 12)], "#FFFFFF", { lift: 0.3 });
      }
      // a far horizon line where sea meets sky
      p.rect(-w / 2, WATER - 0.1, w, 0.18, "#9CC9D6");
    },
  };
}

/** The water column: a wavy surface along the top, light falling into blue, pixel fish far off, depth marks. */
function waterSpec(k: string, w: number, seed: number, gauge: boolean): CardSpec {
  const top: Pt[] = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const x = w / 2 - (i / n) * w;
    top.push([x, WATER + Math.sin(i * 0.9 + seed) * 0.07 + Math.sin(i * 0.37 + seed * 2) * 0.05]);
  }
  return {
    k,
    outline: [[-w / 2, 0], [w / 2, 0], ...top],
    base: O.mid,
    px: 1024,
    print: (p: Painter) => {
      // bands of depth: bright at the surface, deep at the floor
      p.rect(-w / 2, WATER * 0.62, w, WATER * 0.42, O.surface);
      p.rect(-w / 2, 0, w, WATER * 0.32, O.deep);
      // shafts of light
      for (let i = 0; i < 5; i++) {
        const x = -w / 2 + 0.8 + i * (w / 5);
        p.ink([[x, WATER], [x + 0.35, WATER], [x + 0.9, 0.3], [x + 0.55, 0.3]], "rgba(255,255,255,0.12)", 1);
      }
      // a foam line along the surface
      p.line(top.slice().reverse(), O.foam, 0.05, 0.9);
      // far-off pixel fish and rising bubbles
      for (let i = 0; i < 6; i++) {
        const fx = -w / 2 + 0.6 + ((i * 1.37 + seed) % (w - 1.2)), fy = 0.6 + ((i * 0.71 + seed) % 1.6);
        const u = 0.05;
        for (const [cx, cy] of [[0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 1], [4, 0], [4, 2]]) inkRect(p, fx + cx * u, fy + cy * u, u, u, "rgba(220,240,245,0.55)");
      }
      for (let i = 0; i < 14; i++) inkDot(p, -w / 2 + ((i * 0.83 + seed) % w), 0.3 + ((i * 0.47) % 2.1), 0.03 + (i % 3) * 0.015, "rgba(255,255,255,0.5)");
      if (gauge) {
        // the dive gauge: how deep the submarine has gone
        const gx0 = w / 2 - 0.55;
        p.rect(gx0, 0.25, 0.08, WATER - 0.5, "rgba(255,255,255,0.6)", 0.02);
        ["10 m", "20 m", "30 m", "40 m"].forEach((t, i) => {
          const y = WATER - 0.5 - i * 0.5;
          p.rect(gx0 - 0.12, y, 0.2, 0.03, "#FFFFFF");
          p.text(t, gx0 - 0.3, y + 0.02, 0.08, "#FFFFFF", { weight: 700, align: "right" });
        });
        // the teams' submarines at their depths
        [[1.6, 0.95], [1.0, 1.65], [0.4, 1.25]].forEach(([y, x]) => {
          p.layer(ellipse(0.16, 0.07, gx0 - x, y, 12), O.sub, { lift: 0.3 });
          p.rect(gx0 - x - 0.02, y + 0.06, 0.05, 0.06, O.subDark);
        });
      }
    },
  };
}

/** A strip of foam-crested swell along the surface, in front of the boat's hull. */
function swellSpec(k: string, w: number, seed: number): CardSpec {
  const pts: Pt[] = [[-w / 2, 0], [w / 2, 0]];
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const x = w / 2 - (i / n) * w;
    pts.push([x, 0.22 + Math.sin(i * 1.1 + seed) * 0.08]);
  }
  return { k, outline: pts, base: O.surface, px: 512, print: (p) => { for (let i = 0; i < n; i += 2) inkDot(p, w / 2 - (i / n) * w, 0.26 + Math.sin(i * 1.1 + seed) * 0.08, 0.05, O.foam); } };
}

/* ------------------------------------------------------------------ the boat and the fisher ----------------------------- */

const hull: CardSpec = {
  k: "oc-hull",
  outline: [[-1.0, 0.0], [0.9, 0.0], [1.3, 0.45], [-1.25, 0.45]],
  base: O.boat,
  px: 256,
  print: (p) => {
    p.rect(-1.25, 0.36, 2.55, 0.09, "#F4F1EA");
    p.rect(-1.1, 0.04, 2.1, 0.06, shade(O.boat, -0.25));
    p.text("DIVE", -0.3, 0.2, 0.11, "#F4F1EA", { weight: 800, spacing: 0.01 });
  },
};
const cabin: CardSpec = {
  k: "oc-cabin",
  outline: [[-0.4, 0], [0.4, 0], [0.4, 0.5], [0.1, 0.62], [-0.4, 0.62]],
  base: "#F4F1EA",
  px: 128,
  print: (p) => { p.rect(-0.3, 0.22, 0.24, 0.22, "#9CC9D6", 0.02); p.rect(0.02, 0.22, 0.24, 0.22, "#9CC9D6", 0.02); },
};
const fisher: CardSpec = {
  k: "oc-fisher",
  outline: [[-0.18, 0], [0.18, 0], [0.2, 0.5], [0.12, 0.58], [0.12, 0.66], [0.18, 0.7], [0.18, 0.76], [0.1, 0.78], [0.08, 0.9], [-0.08, 0.9], [-0.1, 0.78], [-0.18, 0.76], [-0.18, 0.7], [-0.12, 0.66], [-0.12, 0.58], [-0.2, 0.5]],
  base: "#E1B54F",
  px: 192,
  print: (p) => {
    p.circle(0, 0.67, 0.1, "#D9A27E", { lift: 0.3 });
    p.rect(-0.18, 0.72, 0.36, 0.06, "#2F6A4E");
    p.rect(-0.1, 0.78, 0.2, 0.12, "#2F6A4E", 0.04);
    p.rect(-0.16, 0.04, 0.32, 0.18, "#3E5C76");
  },
};

function pixelFish(k: string, col: string, stripe: string, dir: 1 | -1, u = 0.07): CardSpec {
  const px: Pt[] = [[2, 0], [6, 0], [6, 1], [7, 1], [7, 0], [9, 0], [9, 1], [8, 1], [8, 3], [9, 3], [9, 4], [7, 4], [7, 3], [6, 3], [6, 4], [2, 4], [2, 3], [1, 3], [1, 1], [2, 1]];
  const outline = px.map(([x, y]) => [(x - 5) * u * dir, y * u] as Pt);
  return {
    k,
    outline: dir === 1 ? outline : outline.reverse(),
    base: col,
    px: 64,
    print: (p) => {
      p.rect(((dir === 1 ? 4 : 5) - 5) * u * dir - (dir === -1 ? u : 0), 0, u, 4 * u, stripe);
      const ex = (2.2 - 5) * u * dir;
      p.rect(ex - u * 0.4, 2.2 * u, u * 0.8, u * 0.8, "#1E2A30");
    },
  };
}

function Boat() {
  return (
    <group position={[1.4, WATER - 0.22, 0.25]}>
      <Bob amp={0.06} speed={1.3}>
        <Rock amp={0.05} speed={1.1} axis="z">
          <Card {...hull} />
          <group position={[-0.55, 0.45, -0.05]}>
            <Card {...cabin} />
          </group>
          {/* the fisher, rod out over the stern, the line dropping into the sea */}
          <group position={[0.55, 0.45, 0.04]}>
            <Card {...fisher} />
            <Bar k="oc-rod" a={[0.12, 0.5]} b={[1.25, 1.35]} w={0.025} color="#5A4130" />
            <group position={[1.25, 1.35, 0.4]}>
              <Bar k="oc-line" a={[0, -2.6]} b={[0, 0]} w={0.008} color="#F4F1EA" t={0.006} />
              <group position={[0, -2.6, 0]}>
                <Bob amp={0.1} speed={2.2}>
                  <Card k="oc-float" outline={ellipse(0.05, 0.06, 0, 0.0, 10)} base="#E8553F" px={32} thickness={0.02} />
                  <group position={[0.06, -0.12, 0]}>
                    <Card {...pixelFish("oc-nibbler", O.coralGold, "#F4F1EA", -1, 0.05)} thickness={0.02} />
                  </group>
                </Bob>
              </group>
            </group>
          </group>
        </Rock>
      </Bob>
    </group>
  );
}

function SeaBackdrop() {
  return (
    <>
      <Pop at={[-4.55, -5.7]} name="oc-sky-l" delay={0.0}>
        <Card {...skySpec("oc-sky-l", 8.6, false)} />
      </Pop>
      <Pop at={[4.55, -5.7]} name="oc-sky-r" delay={0.0}>
        <Card {...skySpec("oc-sky-r", 8.6, true)} />
      </Pop>
      <Pop at={[-4.55, -4.8]} name="oc-water-l" delay={0.04}>
        <Card {...waterSpec("oc-water-l", 8.6, 1, false)} />
        <group position={[0, WATER - 0.2, 0.45]}>
          <Swell amp={0.18} drift={0.08} speed={1.1}>
            <Card {...swellSpec("oc-swell-l", 8.5, 1)} />
          </Swell>
        </group>
      </Pop>
      <Hotspot id="boat">
        <Pop at={[4.55, -4.8]} name="oc-water-r" delay={0.04}>
          <Card {...waterSpec("oc-water-r", 8.6, 2, true)} />
          <Boat />
          <group position={[0, WATER - 0.2, 0.45]}>
            <Swell amp={0.18} drift={0.08} speed={1.1} phase={1.3}>
              <Card {...swellSpec("oc-swell-r", 8.5, 2)} />
            </Swell>
          </group>
        </Pop>
      </Hotspot>
    </>
  );
}

/* ------------------------------------------------------------------ the submarine (focal) ---------------------------- */

const subBody: CardSpec = {
  k: "oc-sub",
  outline: [...ellipse(1.15, 0.48, 0, 0.5, 32).filter(([x]) => x > -1.15)],
  base: O.sub,
  px: 512,
  print: (p) => {
    p.rect(-1.15, 0.36, 2.3, 0.08, O.subDark);
    for (const x of [-0.55, 0, 0.55]) {
      p.circle(x, 0.6, 0.17, "#8E949A", { lift: 0.4 });
      p.circle(x, 0.6, 0.13, "#9CD3E2");
      p.circle(x - 0.04, 0.64, 0.04, "#FFFFFF");
    }
    for (let i = 0; i < 9; i++) p.circle(-0.9 + i * 0.22, 0.2, 0.025, O.subDark);
  },
};
const tower: CardSpec = {
  k: "oc-sub-tower",
  outline: [[-0.35, 0], [0.35, 0], [0.3, 0.42], [0.06, 0.42], [0.06, 0.72], [0.28, 0.72], [0.28, 0.8], [-0.02, 0.8], [-0.02, 0.42], [-0.3, 0.42]],
  base: O.sub,
  px: 128,
  print: (p) => p.rect(-0.3, 0.3, 0.6, 0.06, O.subDark),
};

function Submarine() {
  return (
    <Hotspot id="submarine">
      <Pop at={[3.4, -1.3]} name="oc-submarine" focal float delay={0.1}>
        <group position={[0, 0.7, 0]}>
        <Bob amp={0.18} speed={0.8}>
          <Rock amp={0.04} speed={0.6} axis="z">
            <Card {...subBody} />
            <group position={[0.1, 0.92, -0.02]}>
              <Card {...tower} />
            </group>
            {/* fins and the turning propeller at the stern */}
            <Card k="oc-sub-fin" outline={[[-1.0, 0.5], [-1.4, 0.98], [-1.5, 0.98], [-1.3, 0.5], [-1.5, 0.02], [-1.4, 0.02]]} base={O.subDark} px={64} position={[0, 0, -0.02]} />
            <group position={[-1.45, 0.5, 0.06]}>
              <Rock amp={0} speed={6} axis="x">
                <Card k="oc-prop" outline={[[-0.03, -0.3], [0.03, -0.3], [0.03, 0.3], [-0.03, 0.3]]} base="#8E949A" px={32} rotation={[0, Math.PI / 2, 0]} thickness={0.02} />
                <Card k="oc-prop" outline={[[-0.03, -0.3], [0.03, -0.3], [0.03, 0.3], [-0.03, 0.3]]} base="#8E949A" px={32} rotation={[Math.PI / 2, Math.PI / 2, 0]} thickness={0.02} />
              </Rock>
            </group>
            {/* a headlamp beam ahead */}
            <Card k="oc-beam" outline={[[1.1, 0.48], [2.0, 0.85], [2.0, 0.15]]} base="#FFF3C4" px={32} thickness={0.005} position={[0, 0, 0.02]} />
            {/* bubbles from the stern */}
            {[0, 1, 2].map((i) => (
              <group key={i} position={[-1.3 - i * 0.12, 0.9 + i * 0.25, 0.05]}>
                <Bob amp={0.3} speed={1.5} phase={i * 1.8}>
                  <Card k={`oc-bubble-${i}`} outline={ellipse(0.06 + i * 0.02, 0.06 + i * 0.02, 0, 0, 12)} base="#EAF7FA" px={32} thickness={0.01} />
                </Bob>
              </group>
            ))}
          </Rock>
        </Bob>
        </group>
      </Pop>
    </Hotspot>
  );
}

/* ------------------------------------------------------------------ the reef ------------------------------------------ */

function branchCoral(k: string, col: string, sc = 1): CardSpec {
  const S = (pts: Pt[]) => pts.map(([x, y]) => [x * sc, y * sc] as Pt);
  return {
    k,
    outline: S([[-0.08, 0], [0.08, 0], [0.08, 0.3], [0.34, 0.52], [0.38, 0.86], [0.3, 0.88], [0.26, 0.6], [0.1, 0.48], [0.08, 0.95], [0, 1.0], [-0.08, 0.95], [-0.08, 0.5], [-0.24, 0.66], [-0.26, 0.82], [-0.34, 0.8], [-0.32, 0.6], [-0.08, 0.32]]),
    base: col,
    px: 192,
    print: (p) => { for (const [x, y] of [[0.34, 0.86], [0, 0.98], [-0.3, 0.8]]) p.circle(x * sc, y * sc, 0.05 * sc, shade(col, 0.3)); },
  };
}

function fanSpec(k: string, col: string, sc = 1): CardSpec {
  const pts: Pt[] = [[-0.05 * sc, 0], [0.05 * sc, 0]];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (0.15 + (0.7 * i) / 12);
    pts.push([Math.cos(a) * 0.7 * sc, 0.2 * sc + Math.sin(a) * 0.7 * sc]);
  }
  return {
    k,
    outline: pts,
    base: col,
    px: 256,
    print: (p) => {
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI * (0.18 + (0.64 * i) / 8);
        p.line([[0, 0.05 * sc], [Math.cos(a) * 0.65 * sc, 0.2 * sc + Math.sin(a) * 0.65 * sc]], shade(col, -0.2), 0.015 * sc);
      }
    },
  };
}

function brainSpec(k: string, col: string, w: number): CardSpec {
  return {
    k,
    outline: ellipse(w / 2, w * 0.32, 0, 0, 24).filter(([, y]) => y >= 0).concat([[-w / 2, 0]]),
    base: col,
    px: 192,
    print: (p) => { for (let i = 1; i < 5; i++) p.line(ellipse((w / 2) * (i / 5), w * 0.3 * (i / 5), 0, 0, 16).filter(([, y]) => y >= 0), shade(col, -0.18), 0.02); },
  };
}

function kelpSpec(k: string, h: number, seed: number): CardSpec {
  const L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const y = (i / 10) * h;
    const x = Math.sin(i * 0.9 + seed) * 0.1;
    const w = 0.1 * (1 - i / 14);
    R.push([x + w, y]);
    L.push([x - w, y]);
  }
  return { k, outline: [...R, ...L.reverse()], base: seed % 2 ? O.kelp : O.kelpDark, px: 128, print: (p) => p.line(R.map(([x, y]) => [x - 0.08, y] as Pt), "rgba(255,255,255,0.25)", 0.02) };
}

function Reef({ at, seed, items }: { at: [number, number]; seed: number; items: ("branch" | "fan" | "brain" | "kelp")[] }) {
  const cols = [O.coral, O.coralPink, O.coralGold, O.purple];
  return (
    <Pop at={at} name={`oc-reef-${seed}`} delay={0.12 + (seed % 5) * 0.02}>
      {items.map((it, i) => {
        const x = (i - (items.length - 1) / 2) * 0.55;
        const z = ((i * 37 + seed) % 5) * 0.08 - 0.16;
        const col = cols[(i + seed) % cols.length];
        if (it === "branch") return <group key={i} position={[x, 0, z]}><Cross spec={branchCoral(`oc-branch-${(i + seed) % 4}`, col, 1.0 + (i % 2) * 0.3)} rotY={0.4 + i} /></group>;
        if (it === "fan") return <group key={i} position={[x, 0, z]} rotation={[0, (i % 2 ? 0.3 : -0.3), 0]}><Sway amp={0.05} speed={0.8} phase={i}><Card {...fanSpec(`oc-fan-${(i + seed) % 3}`, col, 1.0)} /></Sway></group>;
        if (it === "brain") return <group key={i} position={[x, 0, z]}><Cross spec={brainSpec(`oc-brain-${(i + seed) % 3}`, col, 0.7)} rotY={0.6} /></group>;
        return (
          <group key={i} position={[x, 0, z]}>
            <Sway amp={0.12} speed={0.7 + (i % 3) * 0.2} phase={i + seed}>
              <Card {...kelpSpec(`oc-kelp-${(i + seed) % 3}`, 1.6 + ((i + seed) % 3) * 0.4, i + seed)} />
            </Sway>
          </group>
        );
      })}
    </Pop>
  );
}

const STARFISH: CardSpec = {
  k: "oc-star",
  outline: Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? 0.08 : 0.2;
    return [Math.cos(a) * r, Math.sin(a) * r] as Pt;
  }),
  base: "#E8806A",
  px: 64,
};

const FISH_COLS: [string, string][] = [["#F2A33A", "#FFFFFF"], ["#5BB2D9", "#F2C14E"], ["#E8806A", "#F4F1EA"], ["#9C7BB8", "#F2C14E"], ["#F2C14E", "#3E8FB0"]];

export function OceanCoverWorld() {
  return (
    <>
      <SeaBackdrop />
      <Submarine />
      <Reef at={[-7.2, -3.0]} seed={1} items={["kelp", "branch", "fan", "kelp"]} />
      <Reef at={[-4.2, -2.6]} seed={2} items={["brain", "branch", "kelp"]} />
      <Reef at={[-1.8, -3.2]} seed={3} items={["fan", "kelp"]} />
      <Reef at={[-6.4, 0.6]} seed={4} items={["branch", "brain", "fan", "branch"]} />
      <Reef at={[-2.8, 1.4]} seed={5} items={["kelp", "brain", "branch"]} />
      <Reef at={[6.9, -2.4]} seed={6} items={["kelp", "fan", "kelp"]} />
      <Reef at={[1.7, -3.3]} seed={7} items={["branch", "kelp"]} />
      <Reef at={[7.6, 1.0]} seed={8} items={["brain", "branch", "fan"]} />
      <Reef at={[2.0, 1.7]} seed={9} items={["fan", "brain"]} />
      {[[-5.2, 3.6], [3.6, 3.4], [-1.2, 4.6]].map(([x, z], i) => (
        <Pop key={i} at={[x, z]} name={`oc-star-${i}`}>
          <Slab y={0.01} spec={{ ...STARFISH, k: `oc-star-${i}` }} />
        </Pop>
      ))}
      {/* schools of pixel fish, both ways, at different depths */}
      {(
        [
          [-4.6, -1.4, 1.7, 1, 0.5, 0],
          [-4.6, -1.0, 1.3, 1, 0.5, 0.33],
          [-4.6, 2.7, 0.9, -1, 0.45, 0.1],
          [4.6, 0.4, 1.5, -1, 0.55, 0.6],
          [4.6, 0.7, 2.1, -1, 0.5, 0.2],
          [4.6, 3.0, 1.0, 1, 0.4, 0.5],
          [-4.6, 0.0, 2.2, -1, 0.35, 0.75],
        ] as [number, number, number, 1 | -1, number, number][]
      ).map(([x, z, y, dir, sp, ph], i) => (
        <Travel key={i} at={[x, z]} y={y} name={`oc-fish-${i}`} axis="x" from={dir === 1 ? -3.8 : 3.8} to={dir === 1 ? 3.8 : -3.8} speed={sp} phase={ph}>
          {[0, 1, 2].map((j) => (
            <group key={j} position={[-dir * j * 0.5, (j % 2) * 0.22, j * 0.12]}>
              <Bob amp={0.08} speed={2 + j} phase={j + i}>
                <Card {...pixelFish(`oc-fish-${i % FISH_COLS.length}-${dir}`, FISH_COLS[i % FISH_COLS.length][0], FISH_COLS[i % FISH_COLS.length][1], dir)} thickness={0.02} />
              </Bob>
            </group>
          ))}
        </Travel>
      ))}
      {/* Esme in dive gear, swimming laps across the right page between the submarine and the fish */}
      <group position={[0, 1.0, -0.1]}>
        <EsmeDiving height={1.4} from={2.4} to={7.0} T={18} name="oc-esme" />
      </group>
      <Birds count={3} seed={21} color="#F4F1EA" center={[3, -5]} />
      <OpenSign at={[6.0, 4.0]} k="oc-cv-open" board="#F4FBFC" ink={O.deep} post="#5A4130" />
    </>
  );
}
