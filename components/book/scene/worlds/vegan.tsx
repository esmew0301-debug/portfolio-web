"use client";

// Vegan Kitchen: a little restaurant kitchen with a mouse for a chef. The chef (the focal piece, an original
// character: round grey mouse, tall white toque, sage neckerchief, striped apron) stirs a soup pot on the range on
// the right page, steam curling up; beside it the pass, with order tickets on the rail and a menu board marking
// what is available. The left page is prep: a counter of vegetables and a cutting board, shelves of jars, crates of
// produce and copper pans swaying on the wall rail, all under warm lamps.

import { BoxFold, Card, Cross, Hotspot, Pop, type CardSpec } from "../pieces";
import { shade, type Painter, type Pt } from "../paper";
import { Sway, makeGround, type Ground } from "../kit";
import { Bar } from "../journey/bicycle";
import { OpenSign, type CoverView } from "./previews";
import { Bob, Rock, Slab, box, ellipse, fillPoly, strokeLine, inkRect } from "./craft";

const K = {
  paper: "#F2E8D5",
  tileA: "#E9DCC2",
  tileB: "#D7A383",
  wall: "#F4ECDD",
  wallTile: "#E3EDE6",
  wood: "#B9875A",
  woodDark: "#8C6141",
  sage: "#7F9467",
  sageDark: "#5E7150",
  terracotta: "#C8643B",
  butter: "#F2CF7A",
  copper: "#B8743A",
  steel: "#B8BDBF",
  ink: "#3A2E25",
  mouse: "#A8A3A0",
  mouseDark: "#8D8784",
  mouseLight: "#D9D4CF",
  pink: "#EFA7A4",
  white: "#FBF8F2",
};

export const VEGAN_VIEW: CoverView = {
  target: [0.6, 1.4, -0.9], dist: 24, pitch: 0.46, yaw: 0.02,
  portrait: { target: [4.2, 1.6, -1.2], dist: 20, pitch: 0.42, yaw: -0.04 },
};
export const VEGAN_ANCHORS: Record<string, [number, number, number]> = { open: [2.7, 1.6, 4.2], summary: [4.0, 2.8, -2.0] };

export function paintVegan() {
  return makeGround(1301, K.paper, (g: Ground) => {
    const { ctx, gx, gz, s } = g;
    // a checkered tile floor, warm terracotta and cream
    const t = 0.75;
    for (let x = -9; x < 9; x += t)
      for (let z = -6; z < 6; z += t) {
        ctx.fillStyle = (Math.round((x + 9) / t) + Math.round((z + 6) / t)) % 2 ? K.tileA : shade(K.tileB, 0.25);
        ctx.fillRect(gx(x) + 1, gz(z) + 1, t * s - 2, t * s - 2);
      }
    // a runner rug in front of the counter, and a round mat under the pass
    fillPoly(g, [[-8.2, -1.6], [-1.4, -1.6], [-1.4, -0.4], [-8.2, -0.4]], K.sage, 0.9);
    strokeLine(g, [[-8.0, -1.0], [-1.6, -1.0]], shade(K.sage, 0.3), 0.06, [0.18, 0.12]);
    fillPoly(g, ellipse(2.0, 1.15, 3.6, 1.2), K.butter, 0.55);
    // warm pools of lamplight
    for (const [x, z, r] of [[-5.2, -2.2, 2.6], [4.6, -1.4, 2.8], [3.6, 1.2, 2.2]] as const) {
      const gr = ctx.createRadialGradient(gx(x), gz(z), 0, gx(x), gz(z), r * s);
      gr.addColorStop(0, "rgba(255,214,140,0.35)");
      gr.addColorStop(1, "rgba(255,214,140,0)");
      ctx.fillStyle = gr;
      ctx.fillRect(gx(x - r), gz(z - r), r * 2 * s, r * 2 * s);
    }
  });
}

/* ------------------------------------------------------------------ vegetables ------------------------------------- */

type Veg = "carrot" | "tomato" | "eggplant" | "broccoli" | "pepper" | "lettuce" | "onion";
function vegSpec(kind: Veg, sc = 1): CardSpec {
  const S = (pts: Pt[]) => pts.map(([x, y]) => [x * sc, y * sc] as Pt);
  switch (kind) {
    case "carrot":
      return { k: `veg-carrot-${sc}`, outline: S([[0, 0], [0.07, 0.3], [0.14, 0.38], [0.04, 0.5], [-0.04, 0.5], [-0.14, 0.38], [-0.07, 0.3]]), base: "#E8833A", px: 128,
        print: (p) => { p.poly(S([[-0.14, 0.38], [0, 0.3], [0.14, 0.38], [0.04, 0.5], [-0.04, 0.5]]), "#6E9A4E", { lift: 0.3 }); for (const y of [0.1, 0.17, 0.24]) p.line(S([[-0.03, y], [0.02, y + 0.01]]), "#C9692A", 0.008 * sc); } };
    case "tomato":
      return { k: `veg-tomato-${sc}`, outline: ellipse(0.15 * sc, 0.13 * sc, 0, 0.13 * sc, 16), base: "#D9493A", px: 128,
        print: (p) => { p.poly(S([[-0.07, 0.24], [0, 0.21], [0.07, 0.24], [0.03, 0.27], [0, 0.26], [-0.03, 0.27]]), "#5E8A44"); p.circle(-0.05 * sc, 0.17 * sc, 0.03 * sc, "#EE7A6A"); } };
    case "eggplant":
      return { k: `veg-eggplant-${sc}`, outline: S([[0, 0], [0.12, 0.05], [0.14, 0.2], [0.08, 0.34], [0.03, 0.42], [-0.03, 0.42], [-0.08, 0.34], [-0.14, 0.2], [-0.12, 0.05]]), base: "#5B3C6E", px: 128,
        print: (p) => { p.poly(S([[-0.08, 0.34], [0, 0.31], [0.08, 0.34], [0.03, 0.42], [-0.03, 0.42]]), "#5E8A44"); p.circle(-0.05 * sc, 0.16 * sc, 0.03 * sc, "#7D5B92"); } };
    case "broccoli":
      return { k: `veg-broccoli-${sc}`, outline: S([[-0.04, 0], [0.04, 0], [0.05, 0.14], [0.16, 0.2], [0.15, 0.32], [0.05, 0.38], [-0.07, 0.37], [-0.16, 0.3], [-0.15, 0.18], [-0.05, 0.14]]), base: "#5E8A44", px: 128,
        print: (p) => { p.rect(-0.04 * sc, 0, 0.08 * sc, 0.16 * sc, "#9DBA7A"); for (const [x, y] of [[-0.08, 0.25], [0.07, 0.25], [0, 0.31]]) p.circle(x * sc, y * sc, 0.07 * sc, "#4D7A38", { lift: 0.3 }); } };
    case "pepper":
      return { k: `veg-pepper-${sc}`, outline: S([[-0.1, 0.02], [0.1, 0.02], [0.13, 0.2], [0.09, 0.3], [0.02, 0.36], [-0.02, 0.36], [-0.09, 0.3], [-0.13, 0.2]]), base: "#EDB838", px: 128,
        print: (p) => { p.rect(-0.015 * sc, 0.29 * sc, 0.03 * sc, 0.07 * sc, "#5E8A44"); p.line(S([[0, 0.04], [0, 0.26]]), "#D39A22", 0.01 * sc); } };
    case "lettuce":
      return { k: `veg-lettuce-${sc}`, outline: ellipse(0.2 * sc, 0.16 * sc, 0, 0.16 * sc, 18), base: "#9DBF6E", px: 128,
        print: (p) => { for (let i = 0; i < 5; i++) p.layer(ellipse(0.12 * sc, 0.1 * sc, (-0.08 + i * 0.04) * sc, (0.12 + (i % 2) * 0.05) * sc, 12), i % 2 ? "#B5D184" : "#86AD57", { lift: 0.3 }); } };
    default:
      return { k: `veg-onion-${sc}`, outline: S([[0, 0], [0.11, 0.05], [0.13, 0.15], [0.07, 0.24], [0.01, 0.32], [-0.01, 0.32], [-0.07, 0.24], [-0.13, 0.15], [-0.11, 0.05]]), base: "#E8C9A0", px: 128,
        print: (p) => { for (const x of [-0.05, 0, 0.05]) p.line(S([[x * 0.6, 0.03], [x, 0.16], [0, 0.29]]), "#C9A578", 0.008 * sc); } };
  }
}

/* ------------------------------------------------------------------ the chef (focal) -------------------------------- */

function toque(): CardSpec {
  // a tall pleated chef's hat with a puffed crown
  const crown = ellipse(0.42, 0.3, 0, 0.62, 20).filter(([, y]) => y >= 0.42);
  return {
    k: "vegan-mouse-toque",
    outline: [[-0.3, 0], [0.3, 0], [0.3, 0.42], ...crown.sort((a, b) => b[0] - a[0]), [-0.3, 0.42]],
    base: K.white,
    px: 256,
    print: (p) => {
      p.rect(-0.3, 0, 0.6, 0.14, "#EFE9DE", 0.02, { lift: 0.4 });
      for (const x of [-0.18, -0.06, 0.06, 0.18]) p.line([[x, 0.15], [x * 1.25, 0.6]], "#E3DACB", 0.012);
      p.layer(ellipse(0.16, 0.12, -0.18, 0.66, 12), "#FFFFFF", { lift: 0.3 });
      p.layer(ellipse(0.17, 0.13, 0.16, 0.7, 12), "#FFFFFF", { lift: 0.3 });
    },
  };
}

function head(): CardSpec {
  return {
    k: "vegan-mouse-head",
    outline: ellipse(0.46, 0.4, 0, 0.4, 28),
    base: K.mouse,
    px: 384,
    print: (p: Painter) => {
      p.layer(ellipse(0.26, 0.18, 0, 0.22, 18), K.mouseLight, { lift: 0.3 });
      // eyes: big and shiny
      for (const x of [-0.16, 0.16]) {
        p.circle(x, 0.44, 0.075, "#2B2321");
        p.circle(x + 0.025, 0.47, 0.025, "#FFFFFF");
        p.circle(x - 0.02, 0.42, 0.01, "#FFFFFF");
      }
      // pink nose, smile and blush
      p.layer(ellipse(0.06, 0.045, 0, 0.3, 12), "#E58585", { lift: 0.5 });
      p.line([[-0.06, 0.2], [-0.03, 0.18], [0, 0.2], [0.03, 0.18], [0.06, 0.2]], "#6B4A44", 0.012);
      for (const x of [-0.3, 0.3]) p.ink(ellipse(0.06, 0.035, x, 0.3, 10), "#F2A7A0", 0.75);
      // whiskers
      for (const sg of [-1, 1]) for (const dy of [-0.02, 0.03]) p.line([[sg * 0.12, 0.28 + dy], [sg * 0.42, 0.3 + dy * 2.2]], "#5A504C", 0.008, 0.8);
    },
  };
}

function ear(side: 1 | -1): CardSpec {
  return {
    k: `vegan-mouse-ear-${side}`,
    outline: ellipse(0.26, 0.25, 0, 0.25, 22),
    base: K.mouse,
    px: 192,
    print: (p) => p.layer(ellipse(0.17, 0.16, side * 0.01, 0.24, 18), K.pink, { lift: 0.3 }),
  };
}

function body(): CardSpec {
  // pear-shaped: narrow shoulders, round tummy
  const pts: Pt[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const y = 0.5 + Math.sin(a) * 0.5;
    const w = 0.4 * (1 - 0.35 * ((y - 0.1) / 0.9) ** 2) + 0.04;
    pts.push([Math.cos(a) * w, Math.max(0.06, y)]);
  }
  return {
    k: "vegan-mouse-body",
    outline: pts,
    base: K.mouse,
    px: 384,
    print: (p) => {
      // a striped apron and a sage neckerchief
      p.layer([[-0.26, 0.1], [0.26, 0.1], [0.22, 0.66], [-0.22, 0.66]], K.white, { lift: 0.4 });
      for (let x = -0.2; x <= 0.2; x += 0.08) p.line([[x, 0.12], [x * 0.9, 0.64]], "#C9D5BE", 0.016);
      p.layer([[-0.1, 0.24], [0.1, 0.24], [0.1, 0.36], [-0.1, 0.36]], "#EDE4D2", { lift: 0.3 });
      p.layer([[-0.28, 0.82], [0.28, 0.82], [0.12, 0.7], [0, 0.6], [-0.12, 0.7]], K.sage, { lift: 0.5 });
      p.circle(0, 0.74, 0.05, K.sageDark);
    },
  };
}

const tail: CardSpec = {
  k: "vegan-mouse-tail",
  outline: [[0, 0.12], [0.3, 0.06], [0.58, 0.18], [0.7, 0.46], [0.62, 0.62], [0.58, 0.58], [0.64, 0.46], [0.54, 0.24], [0.3, 0.14], [0.02, 0.2]],
  base: K.pink,
  px: 128,
};

const foot = (k: string): CardSpec => ({ k, outline: ellipse(0.14, 0.07, 0, 0.07, 14), base: K.pink, px: 96 });

/** The stirring arm, from the shoulder, with a wooden spoon. */
const arm: CardSpec = {
  k: "vegan-mouse-arm",
  outline: [[-0.06, -0.04], [0.06, 0.04], [0.5, -0.08], [0.56, -0.02], [0.62, -0.12], [0.5, -0.2], [0.44, -0.16]],
  base: K.mouse,
  px: 192,
  print: (p) => p.circle(0.54, -0.12, 0.07, K.pink),
};
const spoon: CardSpec = {
  k: "vegan-mouse-spoon",
  outline: [[-0.02, 0], [0.02, 0], [0.02, -0.62], [0.06, -0.7], [0.04, -0.8], [-0.04, -0.8], [-0.06, -0.7], [-0.02, -0.62]],
  base: "#C89562",
  px: 128,
};

/** Steam: three soft puffs rising and swelling over the pot. */
function Steam({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 0]}>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[(i - 1) * 0.16, i * 0.08, 0.02 * i]}>
          <Bob amp={0.22} speed={1.2} phase={i * 2.1}>
            <Card k={`vegan-steam-${i}`} outline={ellipse(0.12 + i * 0.03, 0.1 + i * 0.02, 0, 0.12, 14)} base="#FFFFFF" px={96} thickness={0.01} />
          </Bob>
        </group>
      ))}
    </group>
  );
}

function Chef() {
  return (
    <Hotspot id="chef">
      <Pop at={[3.5, -2.3]} name="vegan-chef" focal delay={0.1} pivotZ={-0.8}>
        <group scale={1.4}>
        {/* the range: oven door, knobs, two burners; the soup pot on the front one */}
        <group position={[1.25, 0, 0]}>
          <BoxFold k="vegan-range" w={1.7} d={1.1} h={0.95} wall="#D9DDDC" roof="#3C3F41"
            facade={(p) => {
              p.rect(-0.7, 0.12, 1.4, 0.55, "#C9CECD", 0.04, { lift: 0.4 });
              p.rect(-0.5, 0.28, 1.0, 0.3, "#5B4A3E", 0.03, { lift: 0.3 });
              p.rect(-0.5, 0.62, 1.0, 0.04, "#9AA1A3", 0.02);
              for (let i = 0; i < 4; i++) p.circle(-0.54 + i * 0.36, 0.83, 0.05, "#2F3335", { lift: 0.4 });
              p.ink(ellipse(0.42, 0.12, 0, 0.42), "rgba(242,150,60,0.55)", 0.6);
            }} seed={31} />
          {/* the pot (a copper stockpot) and its steam */}
          <group position={[-0.25, 0.95, 0.12]}>
            <Cross spec={{ k: "vegan-pot", outline: [[-0.36, 0], [0.36, 0], [0.38, 0.46], [0.44, 0.48], [0.44, 0.52], [-0.44, 0.52], [-0.44, 0.48], [-0.38, 0.46]], base: K.copper, px: 192, print: (p) => { p.rect(-0.36, 0.38, 0.72, 0.05, "#D7955A"); p.rect(-0.36, 0.06, 0.72, 0.04, "#9A5E2C"); } }} rotY={0} />
            <Slab y={0.44} spec={{ k: "vegan-soup", outline: ellipse(0.34, 0.34, 0, 0, 20), base: "#D8963F", px: 128, print: (p) => { for (const [x, y] of [[-0.12, 0.05], [0.1, -0.08], [0.04, 0.14]]) p.circle(x, y, 0.05, "#E8833A"); p.circle(-0.05, -0.12, 0.04, "#6E9A4E"); } }} />
            <Steam x={0} y={0.6} />
          </group>
          {/* a small saucepan at the back */}
          <group position={[0.42, 0.95, -0.25]}>
            <Cross spec={{ k: "vegan-saucepan", outline: [[-0.2, 0], [0.2, 0], [0.2, 0.22], [0.62, 0.26], [0.62, 0.3], [-0.2, 0.28]], base: "#9AA1A3", px: 128 }} rotY={0.3} />
          </group>
          {/* the hood above */}
          <Bar k="vegan-hood-post" a={[0.78, 0.96]} b={[0.78, 2.75]} w={0.06} color="#9AA1A3" z={-0.5} />
          <group position={[0, 2.35, -0.3]}>
            <Card k="vegan-hood" outline={[[-0.8, 0], [0.8, 0], [0.45, 0.42], [-0.45, 0.42]]} base="#C9CECD" px={256} print={(p) => { p.rect(-0.8, 0, 1.6, 0.06, "#9AA1A3"); p.text("VEGAN KITCHEN", 0, 0.2, 0.08, "#5E7150", { weight: 700 }); }} />
          </group>
        </group>
        {/* a step stool, so the chef reaches the pot */}
        <BoxFold k="vegan-stool" w={0.8} d={0.6} h={0.6} wall={K.wood} roof={shade(K.wood, 0.1)} facade={(p) => p.rect(-0.3, 0.1, 0.6, 0.06, K.woodDark)} seed={32} />
        {/* the chef, standing on the stool, rocking gently as they stir */}
        <group position={[0, 0.6, -0.2]}>
          <Rock amp={0.035} speed={1.6} axis="z">
            <Card {...tail} position={[0.1, 0.02, -0.12]} />
            <Card {...foot("vegan-mouse-foot")} position={[-0.17, 0, 0.12]} />
            <Card {...foot("vegan-mouse-foot")} position={[0.17, 0, 0.12]} />
            <Card {...body()} position={[0, 0.04, 0]} />
            <Card {...ear(-1)} position={[-0.36, 1.32, -0.04]} />
            <Card {...ear(1)} position={[0.36, 1.32, -0.04]} />
            <Card {...head()} position={[0, 0.86, 0.05]} />
            <Card {...toque()} position={[0, 1.5, 0.02]} />
            {/* the stirring arm turns at the shoulder; the spoon dips into the pot */}
            <group position={[0.2, 0.72, 0.1]} rotation={[0, 0, 0.55]}>
              <Rock amp={0.2} speed={2.4} axis="z">
                <Card {...arm} />
                <group position={[0.53, -0.12, 0.02]}>
                  <Rock amp={0.25} speed={2.4} phase={1.2} axis="z">
                    <Card {...spoon} position={[0, 0.25, 0]} />
                  </Rock>
                </group>
              </Rock>
            </group>
            {/* the other arm, on the hip */}
            <Card k="vegan-mouse-arm-l" outline={[[-0.18, 0.66], [-0.36, 0.5], [-0.3, 0.42], [-0.2, 0.5]]} base={K.mouseDark} px={96} position={[0, 0.04, 0.06]} />
          </Rock>
        </group>
        </group>
      </Pop>
    </Hotspot>
  );
}

/* ------------------------------------------------------------------ back walls ------------------------------------- */

function wallSpec(k: string, w: number, h: number, left: boolean): CardSpec {
  return {
    k,
    outline: box(w, h),
    base: K.wall,
    px: 1024,
    print: (p) => {
      // subway-tile backsplash up to the shelf line
      for (let y = 0; y < 1.5; y += 0.16)
        for (let x = -w / 2 + ((y / 0.16) % 2 ? 0.17 : 0); x < w / 2; x += 0.34) inkRect(p, x + 0.01, y + 0.01, 0.32, 0.14, K.wallTile);
      p.rect(-w / 2, 1.5, w, 0.06, K.sageDark);
      if (left) {
        // a window onto a herb garden
        p.rect(-1.0, 1.72, 2.0, 1.0, "#CFE3D9", 0.04, { lift: 0.5 });
        for (let i = 0; i < 6; i++) p.layer(ellipse(0.22, 0.18, -0.8 + i * 0.32, 1.84, 10), i % 2 ? "#86AD57" : "#6E9A4E", { lift: 0.2 });
        p.line([[0, 1.72], [0, 2.72]], K.white, 0.05);
        p.line([[-1.0, 2.22], [1.0, 2.22]], K.white, 0.05);
        p.rect(-1.08, 1.66, 2.16, 0.08, K.white, 0.02, { lift: 0.4 });
        // open shelves of jars either side
        for (const sx of [-1, 1]) {
          const cx = sx * 2.6;
          for (const y of [1.78, 2.38]) {
            p.rect(cx - 1.1, y, 2.2, 0.05, K.woodDark, 0.01, { lift: 0.4 });
            for (let i = 0; i < 5; i++) {
              const c = ["#E8833A", "#C8643B", "#F2CF7A", "#7F9467", "#B98A5A"][(i + (y > 2 ? 2 : 0)) % 5];
              inkRect(p, cx - 0.95 + i * 0.42, y + 0.05, 0.26, 0.34, "rgba(255,255,255,0.65)");
              inkRect(p, cx - 0.93 + i * 0.42, y + 0.06, 0.22, 0.2, c);
              inkRect(p, cx - 0.97 + i * 0.42, y + 0.36, 0.3, 0.05, K.woodDark);
            }
          }
        }
      } else {
        // the pass: a chalk menu board marking what is available today
        p.rect(-3.6, 1.7, 2.2, 1.1, "#3D4A3F", 0.04, { lift: 0.5 });
        p.rect(-3.55, 1.75, 2.1, 1.0, "#33403A", 0.03);
        p.text("TODAY", -2.5, 2.6, 0.13, "#F4EEDC", { weight: 700 });
        const menu: [string, boolean][] = [["garden bowl", true], ["herb soup", true], ["lentil stew", false]];
        menu.forEach(([d, ok], i) => {
          p.text(d, -2.7, 2.36 - i * 0.2, 0.1, ok ? "#F4EEDC" : "#9AA59C", { weight: 500 });
          if (ok) p.text("✓", -1.75, 2.36 - i * 0.2, 0.11, "#B5D184", { weight: 700 });
          else p.line([[-3.15, 2.37 - i * 0.2], [-2.25, 2.37 - i * 0.2]], "#E58585", 0.012);
        });
        // a round kitchen clock
        p.circle(2.6, 2.3, 0.32, K.white, { lift: 0.5 });
        p.circle(2.6, 2.3, 0.27, "#FFFDF6");
        p.line([[2.6, 2.3], [2.6, 2.5]], K.ink, 0.02);
        p.line([[2.6, 2.3], [2.74, 2.24]], K.ink, 0.02);
      }
    },
  };
}

/** A rail of hanging pans and utensils on the wall, each on its own hook, swaying. */
function UtensilRail({ x0, n, kinds }: { x0: number; n: number; kinds: ("pan" | "ladle" | "whisk" | "spatula")[] }) {
  const spec = (kind: string): CardSpec => {
    if (kind === "pan") return { k: "vegan-pan", outline: [[-0.03, 0], [0.03, 0], [0.03, -0.3], [0.2, -0.36], [0.22, -0.56], [0, -0.66], [-0.22, -0.56], [-0.2, -0.36], [-0.03, -0.3]], base: K.copper, px: 128, print: (p) => p.layer(ellipse(0.14, 0.1, 0, -0.5, 12), "#D7955A", { lift: 0.3 }) };
    if (kind === "ladle") return { k: "vegan-ladle", outline: [[-0.02, 0], [0.02, 0], [0.02, -0.42], [0.1, -0.46], [0.08, -0.58], [-0.08, -0.58], [-0.1, -0.46], [-0.02, -0.42]], base: K.steel, px: 96 };
    if (kind === "whisk") return { k: "vegan-whisk", outline: [[-0.02, 0], [0.02, 0], [0.02, -0.2], [0.08, -0.36], [0.05, -0.5], [-0.05, -0.5], [-0.08, -0.36], [-0.02, -0.2]], base: K.steel, px: 96, print: (p) => { for (const x of [-0.04, 0, 0.04]) p.line([[0, -0.2], [x, -0.48]], "#8E9496", 0.008); } };
    return { k: "vegan-spatula", outline: [[-0.02, 0], [0.02, 0], [0.02, -0.34], [0.07, -0.36], [0.07, -0.52], [-0.07, -0.52], [-0.07, -0.36], [-0.02, -0.34]], base: K.woodDark, px: 96 };
  };
  return (
    <>
      <Bar k="vegan-rail" a={[x0 - 0.15, 0]} b={[x0 + n * 0.42 - 0.25, 0]} w={0.04} color="#5A4A3E" />
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[x0 + i * 0.42, -0.02, 0.04]}>
          <Sway amp={0.06} speed={0.9 + (i % 3) * 0.2} phase={i * 1.3}>
            <Card {...spec(kinds[i % kinds.length])} />
          </Sway>
        </group>
      ))}
    </>
  );
}

/** A warm pendant lamp hung in front of the wall, swaying a little. */
function Lamp({ x }: { x: number }) {
  return (
    <group position={[x, 2.98, 0.14]}>
      <Sway amp={0.05} speed={0.8} phase={x}>
        <Bar k="vegan-cord" a={[0, -0.46]} b={[0, 0]} w={0.015} color="#3A2E25" t={0.01} />
        <Card k="vegan-shade" outline={[[-0.24, -0.66], [0.24, -0.66], [0.08, -0.44], [-0.08, -0.44]]} base={K.sage} px={128} print={(p) => p.ink(ellipse(0.2, 0.04, 0, -0.66), K.butter, 1)} />
        <Card k="vegan-bulb" outline={ellipse(0.07, 0.07, 0, -0.7, 12)} base="#FFE7A6" px={64} position={[0, 0, 0.04]} />
      </Sway>
    </group>
  );
}

function Walls() {
  return (
    <>
      <Pop at={[-4.6, -5.55]} name="vegan-wall-l" delay={0.02}>
        <Card {...wallSpec("vegan-wall-l", 8.4, 3.0, true)} />
        <Lamp x={-2.6} />
        <Lamp x={2.6} />
      </Pop>
      <Pop at={[4.6, -5.55]} name="vegan-wall-r" delay={0.04}>
        <Card {...wallSpec("vegan-wall-r", 8.4, 3.0, false)} />
        <group position={[-0.9, 2.7, 0.06]}>
          <UtensilRail x0={0} n={6} kinds={["pan", "ladle", "whisk", "pan", "spatula", "ladle"]} />
        </group>
      </Pop>
    </>
  );
}

/* ------------------------------------------------------------------ prep counter (left page) ------------------------- */

function Counter() {
  return (
    <Hotspot id="prep">
      <Pop at={[-4.6, -3.4]} name="vegan-counter" delay={0.08} pivotZ={-0.6}>
        <BoxFold k="vegan-counter" w={6.2} d={1.2} h={1.0} wall="#E7DCC7" roof="#E2D6BF"
          facade={(p) => {
            for (let i = 0; i < 6; i++) {
              p.rect(-2.95 + i * 1.0, 0.12, 0.9, 0.72, "#DCCDB2", 0.03, { lift: 0.4 });
              p.rect(-2.6 + i * 1.0, 0.7, 0.2, 0.04, K.woodDark, 0.02);
            }
            p.rect(-3.1, 0.9, 6.2, 0.1, K.wood, 0.01);
          }} seed={41} />
        {/* butcher-block top, a cutting board with a chopped carrot, a knife, a mixing bowl, vegetables */}
        <Slab y={1.005} spec={{ k: "vegan-countertop", outline: [[-3.1, -0.6], [3.1, -0.6], [3.1, 0.6], [-3.1, 0.6]], base: K.wood, px: 512, print: (p) => { for (let x = -3; x < 3.1; x += 0.3) p.line([[x, -0.6], [x, 0.6]], K.woodDark, 0.01, 0.5); } }} />
        <Slab y={1.04} at={[-0.6, 0.1]} spec={{ k: "vegan-board", outline: [[-0.55, -0.3], [0.55, -0.3], [0.55, 0.3], [-0.55, 0.3]], base: "#D9AE7C", px: 256, print: (p) => { for (const [x, y] of [[-0.3, 0.05], [-0.18, -0.08], [-0.06, 0.08]]) p.circle(x, y, 0.06, "#E8833A", { lift: 0.3 }); p.rect(0.05, -0.04, 0.42, 0.06, "#B8BDBF", 0.02, { lift: 0.4 }); p.rect(0.36, -0.05, 0.16, 0.08, K.woodDark, 0.02); } }} />
        <group position={[1.0, 1.0, 0.05]}>
          <Cross spec={{ k: "vegan-bowl", outline: [[-0.18, 0], [0.18, 0], [0.32, 0.22], [-0.32, 0.22]], base: K.terracotta, px: 128, print: (p) => p.rect(-0.3, 0.16, 0.6, 0.03, "#E99A72") }} rotY={0} />
          <Card {...vegSpec("lettuce", 0.9)} position={[0, 0.16, 0]} />
        </group>
        {(
          [
            ["carrot", -2.6, 0.12], ["carrot", -2.45, 0.02], ["tomato", -2.1, 0.15], ["eggplant", -1.75, 0.05], ["onion", -1.45, 0.18],
            ["pepper", 1.6, 0.1], ["broccoli", 1.95, 0.02], ["tomato", 2.3, 0.18], ["pepper", 2.6, -0.02],
          ] as [Veg, number, number][]
        ).map(([v, x, z], i) => (
          <Card key={i} {...vegSpec(v, 1.25)} position={[x, 1.0, z]} rotation={[0, (i % 3 - 1) * 0.25, 0]} />
        ))}
        {/* a garlic string hanging from a peg at the end */}
        <Bar k="vegan-peg" a={[2.95, 1.0]} b={[2.95, 2.1]} w={0.05} color={K.woodDark} z={-0.45} />
        <group position={[2.95, 2.08, -0.4]}>
          <Sway amp={0.06} speed={1.1}>
            {[0, 1, 2, 3].map((i) => (
              <Card key={i} k="vegan-garlic" outline={[[0, -0.06 - i * 0.18], [0.08, -0.12 - i * 0.18], [0.07, -0.2 - i * 0.18], [0, -0.24 - i * 0.18], [-0.07, -0.2 - i * 0.18], [-0.08, -0.12 - i * 0.18]]} base="#F4EBDD" px={64} />
            ))}
          </Sway>
        </group>
      </Pop>
    </Hotspot>
  );
}

/** A wooden crate of produce on the floor. */
function Crate({ at, veg, seed }: { at: [number, number]; veg: Veg[]; seed: number }) {
  return (
    <Pop at={at} name={`vegan-crate-${seed}`} delay={0.14}>
      {veg.map((v, i) => (
        <Card key={i} {...vegSpec(v, 1.5)} position={[-0.32 + i * 0.22, 0.22, -0.05 + (i % 2) * 0.08]} rotation={[0, (i - 1) * 0.2, 0]} />
      ))}
      <BoxFold k="vegan-crate" w={1.0} d={0.6} h={0.4} wall="#C99A62" roof="#8C6141"
        facade={(p) => {
          for (const y of [0.05, 0.2]) p.rect(-0.48, y, 0.96, 0.11, "#D9AE7C", 0.01, { lift: 0.3 });
          p.text("FRESH", 0, 0.24, 0.06, K.woodDark, { weight: 700 });
        }} seed={seed} />
    </Pop>
  );
}

/** The pass on the right page: a steel shelf with an order-ticket rail, plates going out and a bell. */
function Pass() {
  return (
    <Hotspot id="pass">
      <Pop at={[3.6, 1.1]} name="vegan-pass" delay={0.12}>
        <BoxFold k="vegan-island" w={2.6} d={1.0} h={0.9} wall="#D9DDDC" roof="#C9CECD"
          facade={(p) => {
            p.rect(-1.2, 0.1, 2.4, 0.66, "#C9CECD", 0.03, { lift: 0.3 });
            p.text("ORDER UP", 0, 0.45, 0.13, K.sageDark, { weight: 800 });
          }} seed={51} />
        {/* the ticket rail */}
        <Bar k="vegan-rail-post" a={[-1.15, 0.92]} b={[-1.15, 1.72]} w={0.04} color="#8E9496" z={-0.3} />
        <Bar k="vegan-rail-post" a={[1.15, 0.92]} b={[1.15, 1.72]} w={0.04} color="#8E9496" z={-0.3} />
        <Bar k="vegan-rail-bar" a={[-1.2, 1.7]} b={[1.2, 1.7]} w={0.05} color="#8E9496" z={-0.3} />
        {[-0.8, -0.35, 0.1, 0.55].map((x, i) => (
          <group key={x} position={[x, 1.68, -0.28]}>
            <Sway amp={0.05} speed={1.3} phase={i}>
              <Card k={`vegan-ticket-${i}`} outline={[[-0.15, -0.5], [0.15, -0.5], [0.15, 0], [-0.15, 0]]} base="#FFFDF6" px={128}
                print={(p) => {
                  p.text(`#${12 + i}`, 0, -0.1, 0.07, K.ink, { weight: 700 });
                  for (let j = 0; j < 3; j++) p.line([[-0.1, -0.2 - j * 0.08], [0.06 - (j % 2) * 0.05, -0.2 - j * 0.08]], "#9B8F80", 0.012);
                }} />
            </Sway>
          </group>
        ))}
        {/* plates going out: a bowl of greens and a plate of roast vegetables */}
        <Slab y={0.905} at={[-0.6, 0.15]} spec={{ k: "vegan-plate-a", outline: ellipse(0.28, 0.28, 0, 0, 18), base: K.white, px: 128, print: (p) => { for (const [x, y, c] of [[-0.08, 0.05, "#86AD57"], [0.08, -0.04, "#E8833A"], [0.02, 0.1, "#D9493A"]] as const) p.circle(x, y, 0.08, c, { lift: 0.3 }); } }} />
        <Slab y={0.905} at={[0.2, 0.2]} spec={{ k: "vegan-plate-b", outline: ellipse(0.28, 0.28, 0, 0, 18), base: K.white, px: 128, print: (p) => { for (const [x, y, c] of [[-0.06, -0.04, "#5B3C6E"], [0.08, 0.06, "#EDB838"], [0.0, 0.1, "#6E9A4E"]] as const) p.circle(x, y, 0.08, c, { lift: 0.3 }); } }} />
        <group position={[0.9, 0.9, 0.15]}>
          <Cross spec={{ k: "vegan-bell", outline: [[-0.12, 0], [0.12, 0], [0.1, 0.06], [0.04, 0.14], [0.02, 0.2], [-0.02, 0.2], [-0.04, 0.14], [-0.1, 0.06]], base: "#D8B45A", px: 64 }} rotY={0} />
        </group>
      </Pop>
    </Hotspot>
  );
}

/** A tall pantry fridge in the corner. */
function Fridge() {
  return (
    <Pop at={[7.9, -3.6]} name="vegan-fridge" delay={0.06} pivotZ={-0.5}>
      <BoxFold k="vegan-fridge" w={1.2} d={1.0} h={2.3} wall="#E9EDEB" roof="#D9DDDC"
        facade={(p) => {
          p.rect(-0.56, 0.08, 1.12, 1.4, "#DDE3E1", 0.04, { lift: 0.4 });
          p.rect(-0.56, 1.54, 1.12, 0.7, "#DDE3E1", 0.04, { lift: 0.4 });
          p.rect(0.4, 0.8, 0.05, 0.5, "#9AA1A3", 0.02);
          p.rect(0.4, 1.66, 0.05, 0.35, "#9AA1A3", 0.02);
          // a carrot magnet holding a shopping list
          p.rect(-0.38, 1.0, 0.4, 0.36, "#FFFDF6", 0.01, { lift: 0.3 });
          p.circle(-0.18, 1.33, 0.04, "#E8833A");
        }} seed={61} />
    </Pop>
  );
}

/** A sack of flour and a basket of onions by the counter. */
const sack: CardSpec = {
  k: "vegan-sack",
  outline: [[-0.32, 0], [0.32, 0], [0.36, 0.4], [0.24, 0.62], [0.3, 0.72], [-0.3, 0.72], [-0.24, 0.62], [-0.36, 0.4]],
  base: "#EFE5D1",
  px: 192,
  print: (p) => {
    p.text("FLOUR", 0, 0.32, 0.09, "#8C6141", { weight: 700 });
    p.line([[-0.24, 0.62], [0.24, 0.62]], "#B9875A", 0.02);
  },
};

export function VeganCoverWorld() {
  return (
    <>
      <Walls />
      <Counter />
      <Chef />
      <Fridge />
      <Pass />
      <Crate at={[-7.4, 0.9]} veg={["lettuce", "carrot", "broccoli", "pepper"]} seed={71} />
      <Crate at={[-5.8, 1.6]} veg={["tomato", "eggplant", "onion", "tomato"]} seed={72} />
      <Pop at={[-2.6, -1.2]} name="vegan-sack"><Card {...sack} /></Pop>
      {/* a little mouse-sized herb pot on the floor by the fridge */}
      <Pop at={[7.2, -1.8]} name="vegan-herbs">
        <Card k="vegan-herb-pot" outline={[[-0.18, 0], [0.18, 0], [0.22, 0.26], [-0.22, 0.26]]} base={K.terracotta} px={96} />
        <Card k="vegan-herb" outline={[[-0.2, 0.24], [0.2, 0.24], [0.26, 0.5], [0.12, 0.7], [0, 0.6], [-0.14, 0.72], [-0.26, 0.48]]} base={K.sage} px={96} position={[0, 0, -0.04]} />
      </Pop>
      {/* a planter of herbs and tomato vines by the door */}
      <Pop at={[6.2, 3.7]} name="vegan-planter" delay={0.16}>
        {[-1.0, -0.5, 0, 0.5, 1.0].map((x, i) => (
          <Card key={i} {...(i % 2 ? vegSpec("lettuce", 1.4) : vegSpec("tomato", 1.2))} position={[x, 0.45, -0.05]} />
        ))}
        <BoxFold k="vegan-planter" w={2.6} d={0.6} h={0.5} wall={K.terracotta} roof="#6B4A35"
          facade={(p) => p.text("HERBS · GREENS", 0, 0.24, 0.1, "#F4E3D3", { weight: 700 })} seed={81} />
      </Pop>
      <OpenSign at={[2.7, 4.2]} k="vegan-cv-open" board={K.white} ink={K.sageDark} post={K.woodDark} rotY={-0.06} />
    </>
  );
}
