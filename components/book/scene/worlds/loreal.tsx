"use client";

// L'Oréal Brandstorm: a cosmetics hall in blush, champagne and gold. On the right page, the beauty counter (the
// focal piece): a champagne vitrine under a back bar of skincare shelves, a round lit mirror and testers on top, and
// a turning podium in front presenting a complexion set. The left page is the floor: a lipstick tower, a tiered
// skincare gondola, a vanity station with its chair, a swivelling floor mirror and shopping bags.
// No brand marks are printed: the products are generic, as the project's concept was.

import { BoxFold, Card, Cross, Hotspot, Pop, type CardSpec } from "../pieces";
import { shade, type Painter, type Pt } from "../paper";
import { Sway, makeGround, type Ground } from "../kit";
import { Bar } from "../journey/bicycle";
import { OpenSign, type CoverView } from "./previews";
import { EsmeBrowsing } from "../avatar/roles";
import { Bob, Rock, Slab, box, ellipse, fillPoly, stemmed, strokeLine, inkRect } from "./craft";

const L = {
  paper: "#F6EEE6",
  marble: "#F3ECE4",
  vein: "rgba(176,150,130,0.35)",
  blush: "#F0CFC8",
  rose: "#D99A92",
  deepRose: "#A9705E",
  champagne: "#EAD8B8",
  gold: "#C9A24E",
  goldLight: "#E6CB86",
  cream: "#FBF6EE",
  ink: "#4A3530",
  glass: "#E9EEF0",
};

export const LOREAL_VIEW: CoverView = {
  target: [0.8, 1.5, -1.0], dist: 24, pitch: 0.46, yaw: 0.0,
  portrait: { target: [4.4, 1.7, -1.6], dist: 20, pitch: 0.42, yaw: -0.04 },
};
export const LOREAL_ANCHORS: Record<string, [number, number, number]> = { open: [5.8, 1.6, 3.9], summary: [4.6, 2.6, -2.6] };

export function paintLoreal() {
  return makeGround(1401, L.paper, (g: Ground) => {
    const { ctx, gx, gz, s, rand } = g;
    // polished marble, large square slabs with faint veins
    for (let x = -9; x < 9; x += 1.5)
      for (let z = -6; z < 6; z += 1.5) {
        ctx.fillStyle = (Math.round(x / 1.5) + Math.round(z / 1.5)) % 2 ? L.marble : shade(L.marble, -0.03);
        ctx.fillRect(gx(x) + 1, gz(z) + 1, 1.5 * s - 2, 1.5 * s - 2);
      }
    for (let i = 0; i < 40; i++) {
      const x = -9 + rand() * 18, z = -6 + rand() * 12;
      strokeLine(g, [[x, z], [x + 0.4 + rand() * 0.6, z + (rand() - 0.5) * 0.5], [x + 0.9 + rand(), z + (rand() - 0.5) * 0.9]], L.vein, 0.012);
    }
    // a blush carpet before the counter, edged in gold, and a gold inlaid circle under the podium
    fillPoly(g, [[1.2, -1.4], [8.4, -1.4], [8.4, 0.2], [1.2, 0.2]], L.blush, 0.9);
    strokeLine(g, [[1.2, -1.4], [8.4, -1.4], [8.4, 0.2], [1.2, 0.2], [1.2, -1.4]], L.gold, 0.04);
    fillPoly(g, ellipse(1.15, 1.15, 3.5, 1.6, 40), L.goldLight, 0.55);
    strokeLine(g, ellipse(1.15, 1.15, 3.5, 1.6, 40).concat([[4.65, 1.6]]), L.gold, 0.03);
    // the vanity's round rug on the left page
    fillPoly(g, ellipse(1.6, 1.1, -5.2, 0.6, 40), L.blush, 0.7);
    // a soft spotlight pool
    const gr = ctx.createRadialGradient(gx(3.5), gz(1.6), 0, gx(3.5), gz(1.6), 2.2 * s);
    gr.addColorStop(0, "rgba(255,240,220,0.5)");
    gr.addColorStop(1, "rgba(255,240,220,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(gx(1.3), gz(-0.6), 4.4 * s, 4.4 * s);
  });
}

/* ------------------------------------------------------------------ products ------------------------------------------ */

type Product = "serum" | "cream" | "pump" | "foundation" | "oil" | "perfume" | "compact" | "lipstick";
function productSpec(kind: Product, col: string, sc = 1): CardSpec {
  const S = (pts: Pt[]) => pts.map(([x, y]) => [x * sc, y * sc] as Pt);
  const k = `lo-${kind}-${col}-${sc}`;
  switch (kind) {
    case "serum":
      return { k, outline: S([[-0.06, 0], [0.06, 0], [0.06, 0.2], [0.025, 0.24], [0.025, 0.3], [0.04, 0.32], [0.04, 0.38], [-0.04, 0.38], [-0.04, 0.32], [-0.025, 0.3], [-0.025, 0.24], [-0.06, 0.2]]), base: col, px: 96,
        print: (p) => { p.rect(-0.05 * sc, 0.06 * sc, 0.1 * sc, 0.08 * sc, L.cream); p.rect(-0.04 * sc, 0.32 * sc, 0.08 * sc, 0.06 * sc, L.gold); } };
    case "cream":
      return { k, outline: S([[-0.1, 0], [0.1, 0], [0.1, 0.1], [0.09, 0.14], [-0.09, 0.14], [-0.1, 0.1]]), base: col, px: 96,
        print: (p) => p.rect(-0.1 * sc, 0.09 * sc, 0.2 * sc, 0.05 * sc, L.gold) };
    case "pump":
      return { k, outline: S([[-0.06, 0], [0.06, 0], [0.06, 0.26], [0.02, 0.28], [0.02, 0.34], [0.08, 0.34], [0.08, 0.37], [-0.02, 0.37], [-0.02, 0.28], [-0.06, 0.26]]), base: col, px: 96,
        print: (p) => p.rect(-0.05 * sc, 0.08 * sc, 0.1 * sc, 0.1 * sc, L.cream) };
    case "foundation":
      return { k, outline: S([[-0.08, 0], [0.08, 0], [0.08, 0.2], [0.03, 0.22], [0.03, 0.32], [-0.03, 0.32], [-0.03, 0.22], [-0.08, 0.2]]), base: col, px: 128,
        print: (p) => { p.rect(-0.07 * sc, 0.04 * sc, 0.14 * sc, 0.12 * sc, shade(col, -0.12)); p.rect(-0.03 * sc, 0.22 * sc, 0.06 * sc, 0.1 * sc, "#2F2A28"); } };
    case "oil":
      return { k, outline: S([[-0.07, 0], [0.07, 0], [0.07, 0.26], [0.03, 0.3], [0.03, 0.4], [-0.03, 0.4], [-0.03, 0.3], [-0.07, 0.26]]), base: col, px: 128,
        print: (p) => { p.rect(-0.06 * sc, 0.06 * sc, 0.12 * sc, 0.12 * sc, L.cream); p.rect(-0.03 * sc, 0.3 * sc, 0.06 * sc, 0.1 * sc, "#2F2A28"); } };
    case "perfume":
      return { k, outline: S([[-0.09, 0], [0.09, 0], [0.1, 0.16], [0.03, 0.2], [0.03, 0.24], [0.06, 0.26], [0.06, 0.32], [-0.06, 0.32], [-0.06, 0.26], [-0.03, 0.24], [-0.03, 0.2], [-0.1, 0.16]]), base: col, px: 96,
        print: (p) => p.rect(-0.06 * sc, 0.26 * sc, 0.12 * sc, 0.06 * sc, L.gold) };
    case "compact":
      return { k, outline: ellipse(0.08 * sc, 0.08 * sc, 0, 0.08 * sc, 14), base: col, px: 64, print: (p) => p.circle(0, 0.08 * sc, 0.05 * sc, L.gold) };
    default:
      return { k, outline: S([[-0.03, 0], [0.03, 0], [0.03, 0.12], [0.02, 0.18], [-0.03, 0.15]]), base: col, px: 64, print: (p) => p.rect(-0.03 * sc, 0, 0.06 * sc, 0.08 * sc, L.gold) };
  }
}

const SKIN = ["#F5E6DA", "#E8C9B0", "#D9A98A", "#B98065"];
const PRODUCT_COLS = ["#F4E3DC", "#E9C7C0", "#FBF6EE", "#D99A92", "#EAD8B8", "#C9B6D6"];

/* ------------------------------------------------------------------ the beauty counter (focal) ---------------------- */

function backBarSpec(): CardSpec {
  const w = 7.6, h = 3.3;
  return {
    k: "lo-backbar",
    outline: [[-w / 2, 0], [w / 2, 0], [w / 2, h - 0.3], [w / 2 - 0.3, h], [-w / 2 + 0.3, h], [-w / 2, h - 0.3]],
    base: L.champagne,
    px: 1024,
    print: (p: Painter) => {
      p.rect(-w / 2 + 0.12, 0.1, w - 0.24, h - 0.5, L.cream, 0.06, { lift: 0.5 });
      // arched niches with glowing backs and printed rows of products
      const niches = 5, nw = (w - 0.8) / niches;
      for (let i = 0; i < niches; i++) {
        const cx = -w / 2 + 0.4 + nw * (i + 0.5);
        p.layer([[cx - nw / 2 + 0.08, 0.3], [cx + nw / 2 - 0.08, 0.3], [cx + nw / 2 - 0.08, 2.3], [cx, 2.62], [cx - nw / 2 + 0.08, 2.3]], i === 2 ? L.blush : "#F7E9DE", { lift: 0.4 });
        for (const y of [0.95, 1.55, 2.1]) {
          p.rect(cx - nw / 2 + 0.1, y - 0.04, nw - 0.2, 0.04, L.gold, 0.01, { lift: 0.3 });
          for (let j = 0; j < 4; j++) {
            const x = cx - nw / 2 + 0.24 + j * ((nw - 0.4) / 3.2);
            const c = PRODUCT_COLS[(i + j + Math.round(y * 3)) % PRODUCT_COLS.length];
            const tall = (i + j) % 3;
            inkRect(p, x - 0.06, y, 0.12, 0.22 + tall * 0.06, c);
            inkRect(p, x - 0.04, y + 0.22 + tall * 0.06, 0.08, 0.05, tall === 1 ? L.gold : "#3B302C");
          }
        }
      }
      p.rect(-w / 2 + 0.3, h - 0.42, w - 0.6, 0.18, L.gold, 0.02, { lift: 0.4 });
      p.text("SKINCARE  ·  MAKEUP  ·  FRAGRANCE", 0, h - 0.34, 0.1, L.cream, { weight: 700, spacing: 0.02 });
    },
  };
}

function mirrorSpec(): CardSpec {
  const r = 0.55;
  return {
    k: "lo-mirror",
    outline: stemmed(r, r, 0.45 + r, 0.1),
    base: L.gold,
    px: 384,
    print: (p) => {
      const cy = 0.45 + r;
      p.circle(0, cy, r - 0.06, "#EEE3E0");
      p.ink(ellipse(r - 0.16, r - 0.2, -0.1, cy + 0.08, 20), "rgba(255,255,255,0.55)", 1);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        p.circle(Math.cos(a) * (r - 0.03), cy + Math.sin(a) * (r - 0.03), 0.035, "#FFF5D6", { lift: 0.4 });
      }
      p.rect(-0.22, 0, 0.44, 0.06, shade(L.gold, -0.15), 0.02);
    },
  };
}

/** A four-point sparkle that bobs near the mirror. */
const sparkle = (k: string, r: number, col = L.goldLight): CardSpec => ({
  k,
  outline: [[0, -r], [r * 0.22, -r * 0.22], [r, 0], [r * 0.22, r * 0.22], [0, r], [-r * 0.22, r * 0.22], [-r, 0], [-r * 0.22, -r * 0.22]],
  base: col,
  px: 64,
});

function Counter() {
  return (
    <Hotspot id="counter">
      <Pop at={[4.6, -3.2]} name="lo-counter" focal delay={0.06} pivotZ={0.56}>
        {/* the back bar */}
        <group position={[0, 0, -1.6]}>
          <Card {...backBarSpec()} />
          {/* a ledge of real bottles before it */}
          <Slab y={0.9} at={[0, 0.12]} spec={{ k: "lo-ledge", outline: [[-3.6, -0.12], [3.6, -0.12], [3.6, 0.12], [-3.6, 0.12]], base: L.goldLight, px: 256 }} />
          {Array.from({ length: 14 }, (_, i) => {
            const kinds: Product[] = ["serum", "pump", "cream", "perfume", "oil", "serum", "pump"];
            return <Card key={i} {...productSpec(kinds[i % kinds.length], PRODUCT_COLS[i % PRODUCT_COLS.length], 1.3)} position={[-3.3 + i * 0.5, 0.9, 0.16]} />;
          })}
        </group>
        {/* the vitrine counter */}
        <BoxFold k="lo-vitrine" w={5.4} d={1.05} h={1.05} wall={L.champagne} roof={L.cream}
          facade={(p) => {
            p.rect(-2.7, 0, 5.4, 0.12, L.gold);
            p.rect(-2.6, 0.2, 5.2, 0.62, L.glass, 0.03, { lift: 0.4 });
            for (let i = 0; i < 10; i++) {
              const c = SKIN[i % SKIN.length];
              p.rect(-2.35 + i * 0.5, 0.28, 0.16, 0.3, c, 0.03, { lift: 0.3 });
              p.rect(-2.32 + i * 0.5, 0.58, 0.1, 0.08, "#2F2A28", 0.01);
            }
            p.ink([[-2.6, 0.82], [-1.8, 0.2], [-1.6, 0.2], [-2.4, 0.82]], "rgba(255,255,255,0.5)", 1);
            p.rect(-2.7, 0.88, 5.4, 0.06, L.gold);
            p.rect(-2.7, 0.96, 5.4, 0.09, L.cream);
          }}
          sidePrint={(p) => p.rect(-0.5, 0, 1.0, 0.12, L.gold)} seed={91} />
        {/* testers, a tray of compacts and the lit mirror on top */}
        <group position={[0, 1.05, 0]}>
          <group position={[-1.2, 0, 0.1]}>
            <Card {...mirrorSpec()} />
          </group>
          {SKIN.map((c, i) => (
            <Card key={i} {...productSpec("foundation", c, 1.1)} position={[0.4 + i * 0.28, 0, 0.18]} />
          ))}
          <Slab y={0.01} at={[1.9, 0.1]} spec={{ k: "lo-tray", outline: [[-0.4, -0.25], [0.4, -0.25], [0.4, 0.25], [-0.4, 0.25]], base: L.goldLight, px: 128, print: (p) => { for (let i = 0; i < 6; i++) p.circle(-0.27 + (i % 3) * 0.27, i < 3 ? -0.1 : 0.12, 0.09, SKIN[i % 4], { lift: 0.4 }); } }} />
          {/* sparkles bobbing around the mirror */}
          {[[-1.9, 1.3, 0.1], [-0.55, 1.6, 0.12], [-1.5, 1.85, 0.08]].map(([x, y, r], i) => (
            <group key={i} position={[x, y, 0.2]}>
              <Bob amp={0.12} speed={1.4} phase={i * 2}>
                <Card {...sparkle(`lo-sparkle-${i}`, r)} thickness={0.01} />
              </Bob>
            </group>
          ))}
        </group>
      </Pop>
    </Hotspot>
  );
}

/** The podium before the counter: a champagne drum whose top turns, presenting the complexion set. */
/** What she looks over on the turning podium, in her own frame: a product, the tester she lifts from the edge, another. */
const LO_SHELF: [number, number, number][] = [[-0.077, 1.05, 1.339], [0.014, 0.78, 0.538], [0.296, 1.05, 1.092]];

function Podium() {
  return (
    <Hotspot id="podium">
      <Pop at={[3.5, 1.6]} name="lo-podium" delay={0.12}>
        <Cross spec={{ k: "lo-drum", outline: box(1.1, 0.7), base: L.champagne, px: 192, print: (p) => { p.rect(-0.55, 0, 1.1, 0.07, L.gold); p.rect(-0.55, 0.62, 1.1, 0.08, L.gold); } }} rotY={Math.PI / 4} />
        <group position={[0, 0.7, 0]}>
          <Rock amp={0} speed={0.45} axis="y">
            <Slab y={0.005} spec={{ k: "lo-disc", outline: ellipse(0.66, 0.66, 0, 0, 32), base: L.cream, px: 192, print: (p) => p.ink(ellipse(0.6, 0.6), "rgba(201,162,78,0.25)", 1) }} />
            <Card {...productSpec("foundation", SKIN[1], 2.2)} position={[-0.22, 0, 0]} />
            <Card {...productSpec("oil", "#E8D39A", 2.0)} position={[0.24, 0, 0]} />
            <Card {...productSpec("foundation", SKIN[1], 2.2)} position={[0.22, 0, 0]} rotation={[0, Math.PI, 0]} />
            <Card {...productSpec("oil", "#E8D39A", 2.0)} position={[-0.24, 0, 0]} rotation={[0, Math.PI, 0]} />
          </Rock>
        </group>
        {/* a small card label on a gold stand */}
        <Bar k="lo-label-post" a={[0.75, 0.02]} b={[0.75, 0.5]} w={0.03} color={L.gold} />
        <Card k="lo-label" outline={[[0.5, 0.48], [1.0, 0.48], [1.0, 0.78], [0.5, 0.78]]} base={L.cream} px={192}
          print={(p) => { p.text("NEW", 0.75, 0.7, 0.06, L.deepRose, { weight: 800 }); p.text("complexion set", 0.75, 0.6, 0.045, L.ink, { weight: 600 }); }} />
        {/* Esme at the podium's back corner, turned to it and the reader: she leans in, looks the products over as they
            turn, lifts a tester from the edge and reads it */}
        <group position={[1.0, 0, -0.6]} rotation={[0, -1.05, 0]}>
          <EsmeBrowsing height={1.6} shelf={LO_SHELF} toward={1} />
        </group>
      </Pop>
    </Hotspot>
  );
}

/** Velvet stools along the counter. */
function Stool({ at }: { at: [number, number] }) {
  return (
    <Pop at={at} name={`lo-stool-${at[0]}`} delay={0.14}>
      <Cross spec={{ k: "lo-stool-leg", outline: [[-0.04, 0], [0.04, 0], [0.04, 0.6], [-0.04, 0.6]], base: L.gold, px: 64 }} />
      <Slab y={0.02} spec={{ k: "lo-stool-foot", outline: ellipse(0.22, 0.22, 0, 0, 16), base: L.gold, px: 64 }} />
      <Cross spec={{ k: "lo-stool-seat", outline: [[-0.28, 0.58], [0.28, 0.58], [0.3, 0.7], [0.2, 0.78], [-0.2, 0.78], [-0.3, 0.7]], base: L.rose, px: 96 }} rotY={0.4} />
    </Pop>
  );
}

/* ------------------------------------------------------------------ the floor (left page) ---------------------------- */

/** A stepped lipstick tower: tiers of lipsticks in every shade. */
function LipstickTower() {
  const tiers = [1.3, 1.05, 0.8, 0.55];
  const shades = ["#B2343F", "#D6576A", "#C77A72", "#9A3A4C", "#E28A8A", "#8C2F3A", "#D4706B"];
  return (
    <Pop at={[-7.0, -3.4]} name="lo-lipstick-tower" delay={0.06}>
      {tiers.map((w, i) => (
        <group key={i} position={[0, i * 0.42, 0]}>
          <BoxFold k={`lo-tier-${i}`} w={w} d={w * 0.8} h={0.42} wall={i % 2 ? L.blush : L.cream} roof={L.goldLight}
            facade={(p) => p.rect(-w / 2, 0.36, w, 0.06, L.gold)} seed={100 + i} />
          {Array.from({ length: Math.round(w / 0.16) }, (_, j) => (
            <Card key={j} {...productSpec("lipstick", shades[(i * 3 + j) % shades.length], 1.4)} position={[-w / 2 + 0.1 + j * 0.16, 0.42, w * 0.4 - 0.12]} />
          ))}
        </group>
      ))}
      <group position={[0, 1.68, 0]}>
        <Card k="lo-tower-crown" outline={[[-0.3, 0], [0.3, 0], [0.3, 0.3], [0, 0.42], [-0.3, 0.3]]} base={L.gold} px={128} print={(p) => p.text("LIPS", 0, 0.16, 0.08, L.cream, { weight: 800 })} />
      </group>
    </Pop>
  );
}

/** A tiered skincare gondola. */
function Gondola() {
  return (
    <Pop at={[-3.7, -3.6]} name="lo-gondola" delay={0.08} pivotZ={-0.4}>
      <Card k="lo-gondola-back" outline={[[-1.5, 0], [1.5, 0], [1.5, 1.9], [1.2, 2.2], [-1.2, 2.2], [-1.5, 1.9]]} base={L.blush} px={512} position={[0, 0, -0.42]}
        print={(p) => { p.rect(-1.3, 1.8, 2.6, 0.24, L.gold, 0.03, { lift: 0.4 }); p.text("SKINCARE", 0, 1.88, 0.11, L.cream, { weight: 800, spacing: 0.02 }); }} />
      {[0.25, 0.75, 1.25].map((y, i) => (
        <group key={y}>
          <Slab y={y} at={[0, -0.2 + i * 0.0]} spec={{ k: "lo-gondola-shelf", outline: [[-1.45, -0.22], [1.45, -0.22], [1.45, 0.22], [-1.45, 0.22]], base: L.cream, px: 256, print: (p) => p.rect(-1.45, -0.22, 2.9, 0.04, L.gold) }} />
          {Array.from({ length: 9 }, (_, j) => {
            const kinds: Product[] = ["cream", "serum", "pump"];
            return <Card key={j} {...productSpec(kinds[(i + j) % 3], PRODUCT_COLS[(i * 2 + j) % PRODUCT_COLS.length], 1.4)} position={[-1.3 + j * 0.32, y, -0.24]} />;
          })}
        </group>
      ))}
      <BoxFold k="lo-gondola-base" w={3.0} d={0.5} h={0.22} wall={L.champagne} roof={L.cream} facade={(p) => p.rect(-1.5, 0.16, 3.0, 0.06, L.gold)} seed={111} />
    </Pop>
  );
}

/** The vanity station: a dressing table with a lit mirror and a velvet chair. */
function Vanity() {
  return (
    <Hotspot id="vanity">
      <Pop at={[-5.2, 0.2]} name="lo-vanity" delay={0.1} pivotZ={-0.3}>
        <BoxFold k="lo-vanity-table" w={1.9} d={0.6} h={0.8} wall={L.cream} roof={L.champagne}
          facade={(p) => { p.rect(-0.9, 0.5, 0.86, 0.24, L.blush, 0.03, { lift: 0.3 }); p.rect(0.04, 0.5, 0.86, 0.24, L.blush, 0.03, { lift: 0.3 }); p.circle(-0.47, 0.62, 0.03, L.gold); p.circle(0.47, 0.62, 0.03, L.gold); }} seed={121} />
        <group position={[0, 0.8, -0.2]}>
          <Card k="lo-vanity-mirror" outline={[[-0.8, 0], [0.8, 0], [0.8, 1.0], [0.6, 1.25], [0, 1.38], [-0.6, 1.25], [-0.8, 1.0]]} base={L.gold} px={384}
            print={(p) => {
              p.layer([[-0.68, 0.08], [0.68, 0.08], [0.68, 0.98], [0.5, 1.18], [0, 1.28], [-0.5, 1.18], [-0.68, 0.98]], "#EEE3E0", { lift: 0.3 });
              p.ink([[-0.5, 0.3], [-0.2, 1.1], [-0.05, 1.1], [-0.35, 0.3]], "rgba(255,255,255,0.5)", 1);
              for (let i = 0; i < 7; i++) p.circle(-0.72 + i * 0.24, 1.12 + Math.sin((i / 6) * Math.PI) * 0.18, 0.035, "#FFF5D6", { lift: 0.4 });
            }} />
        </group>
        {[["compact", L.rose, -0.6], ["perfume", "#E9C7C0", -0.3], ["serum", L.champagne, 0.5], ["cream", L.cream, 0.75]].map(([k, c, x], i) => (
          <Card key={i} {...productSpec(k as Product, c as string, 1.4)} position={[x as number, 0.8, 0.1]} />
        ))}
        {/* the chair */}
        <group position={[0.1, 0, 0.95]}>
          <Card k="lo-chair-back" outline={[[-0.32, 0], [-0.26, 0], [-0.26, 0.42], [0.26, 0.42], [0.26, 0], [0.32, 0], [0.34, 0.9], [0.2, 1.05], [-0.2, 1.05], [-0.34, 0.9]]} base={L.gold} px={192}
            print={(p) => p.layer([[-0.26, 0.48], [0.26, 0.48], [0.28, 0.88], [0.16, 0.98], [-0.16, 0.98], [-0.28, 0.88]], L.rose, { lift: 0.4 })} position={[0, 0, 0.28]} rotation={[0, Math.PI, 0]} />
          <Slab y={0.44} spec={{ k: "lo-chair-seat", outline: [[-0.32, -0.28], [0.32, -0.28], [0.32, 0.28], [-0.32, 0.28]], base: L.rose, px: 96 }} />
          {[[-0.28, -0.24], [0.28, -0.24]].map(([x, z]) => (
            <Bar key={x} k="lo-chair-leg" a={[x, 0.02]} b={[x, 0.44]} w={0.04} color={L.gold} z={z} />
          ))}
        </group>
      </Pop>
    </Hotspot>
  );
}

/** A tall oval floor mirror that turns slowly on its stand. */
function FloorMirror() {
  return (
    <Pop at={[-1.9, -1.0]} name="lo-floor-mirror" delay={0.12}>
      <Slab y={0.02} spec={{ k: "lo-fm-foot", outline: ellipse(0.32, 0.32, 0, 0, 16), base: L.gold, px: 64 }} />
      <Rock amp={0.5} speed={0.35} axis="y">
        <Card k="lo-fm" outline={stemmed(0.42, 0.75, 1.12, 0.1)} base={L.gold} px={256} backPrint
          print={(p) => { p.layer(ellipse(0.36, 0.69, 0, 1.12, 28), "#EEE3E0", { lift: 0.3 }); p.ink([[-0.2, 0.7], [0.02, 1.6], [0.12, 1.6], [-0.1, 0.7]], "rgba(255,255,255,0.5)", 1); }} />
      </Rock>
    </Pop>
  );
}

/** Shopping bags with ribbon handles. */
function bagSpec(k: string, col: string, w: number, h: number): CardSpec {
  return {
    k,
    outline: [[-w / 2, 0], [w / 2, 0], [w / 2, h], [w * 0.22, h], [w * 0.22, h + 0.18], [w * 0.12, h + 0.24], [-w * 0.12, h + 0.24], [-w * 0.22, h + 0.18], [-w * 0.22, h], [-w / 2, h]],
    base: col,
    px: 192,
    print: (p) => {
      p.ink([[-w * 0.14, h], [-w * 0.14, h + 0.16], [w * 0.14, h + 0.16], [w * 0.14, h]], L.paper, 1);
      p.rect(-w / 2, h - 0.08, w, 0.04, L.gold);
      p.text("BEAUTY", 0, h * 0.5, 0.07, col === L.cream ? L.deepRose : L.cream, { weight: 700, spacing: 0.01 });
    },
  };
}

/** A hanging sign, swinging on two chains over the floor. */
function HangingSign() {
  return (
    <Pop at={[-3.3, 1.6]} name="lo-hanging" delay={0.16}>
      <Bar k="lo-hang-post" a={[-1.15, 0.02]} b={[-1.15, 2.6]} w={0.05} color={L.gold} />
      <Bar k="lo-hang-post" a={[1.15, 0.02]} b={[1.15, 2.6]} w={0.05} color={L.gold} />
      <Bar k="lo-hang-bar" a={[-1.2, 2.58]} b={[1.2, 2.58]} w={0.05} color={L.gold} />
      <group position={[0, 2.56, 0]}>
        <Sway amp={0.05} speed={0.9} axis="x">
          <Bar k="lo-chain" a={[-0.6, -0.4]} b={[-0.6, 0]} w={0.015} color={L.gold} t={0.01} />
          <Bar k="lo-chain" a={[0.6, -0.4]} b={[0.6, 0]} w={0.015} color={L.gold} t={0.01} />
          <Card k="lo-hang-sign" outline={[[-0.85, -0.9], [0.85, -0.9], [0.85, -0.38], [-0.85, -0.38]]} base={L.blush} px={384}
            print={(p) => { p.rect(-0.8, -0.85, 1.6, 0.42, L.cream, 0.04, { lift: 0.4 }); p.text("BEAUTY HALL", 0, -0.62, 0.12, L.deepRose, { weight: 800, spacing: 0.02 }); p.text("try · compare · choose", 0, -0.76, 0.06, L.ink, { weight: 500 }); }} />
        </Sway>
      </group>
    </Pop>
  );
}

export function LorealCoverWorld() {
  return (
    <>
      <Counter />
      <Podium />
      {[1.9, 3.0, 6.0, 7.1].map((x) => (
        <Stool key={x} at={[x, -1.75]} />
      ))}
      {/* a second display at the right edge: a column of fragrances */}
      <Pop at={[8.0, 0.9]} name="lo-fragrance" delay={0.1}>
        <BoxFold k="lo-frag-column" w={0.8} d={0.8} h={1.3} wall={L.cream} roof={L.goldLight}
          facade={(p) => { p.rect(-0.4, 1.2, 0.8, 0.1, L.gold); p.text("FRAGRANCE", 0, 0.7, 0.07, L.deepRose, { weight: 800 }); }} seed={131} />
        {[-0.22, 0.02, 0.24].map((x, i) => (
          <Card key={i} {...productSpec("perfume", ["#E9C7C0", "#C9B6D6", "#EAD8B8"][i], 1.8)} position={[x, 1.3, 0.1]} />
        ))}
      </Pop>
      <LipstickTower />
      <Gondola />
      <Vanity />
      <FloorMirror />
      <HangingSign />
      {[["lo-bag-a", L.deepRose, -7.3, 2.3, 0.6, 0.6], ["lo-bag-b", L.cream, -6.4, 2.6, 0.5, 0.5], ["lo-bag-c", L.blush, -7.9, 3.1, 0.45, 0.45]].map(([k, c, x, z, w, h], i) => (
        <Pop key={k as string} at={[x as number, z as number]} name={k as string} rotY={(i - 1) * 0.3}>
          <Card {...bagSpec(k as string, c as string, w as number, h as number)} />
        </Pop>
      ))}
      <OpenSign at={[5.8, 3.9]} k="lo-cv-open" board={L.cream} ink={L.deepRose} post={L.gold} />
    </>
  );
}
