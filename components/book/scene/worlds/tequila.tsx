"use client";

// Tequila Website: a small tasting room, warm adobe and wood. On the right page, the bar (the focal piece): a long
// wooden counter with tasting flights of the three expressions (Blanco, Reposado, Añejo), a bartender shaking a
// drink, and behind them a tall back bar crowded with bottles under swaying lamps. The left page is the room: a
// rack of ageing barrels, a lit case presenting the three bottles, a high table set for a tasting, a chalk board and
// potted agaves, on saltillo tiles.

import { BoxFold, Card, Cross, Hotspot, Pop, type CardSpec } from "../pieces";
import { shade, type Painter, type Pt } from "../paper";
import { Sway, makeGround, type Ground } from "../kit";
import { Bar } from "../journey/bicycle";
import { OpenSign, type CoverView } from "./previews";
import { EsmeSipping } from "../avatar/roles";
import { Bob, Rock, Slab, box, ellipse, fillPoly, strokeLine, inkDot, inkRect } from "./craft";

const Q = {
  paper: "#EFE2CC",
  tile: "#C98A62",
  tileDark: "#B5754F",
  adobe: "#EBDCC4",
  adobeDark: "#D9C4A4",
  wood: "#8A5A3A",
  woodLight: "#A8744C",
  woodDark: "#5E3B26",
  brass: "#C9A24E",
  agave: "#7FA39A",
  agaveDark: "#5E827A",
  ink: "#3A2618",
  cream: "#F7EFE1",
  bulb: "#FFE6A3",
};

/** The three expressions: label colour and the colour of the spirit. */
const EXPR = [
  { name: "BLANCO", label: "#3F7FA0", spirit: "#E6EEF0" },
  { name: "REPOSADO", label: "#C98A3E", spirit: "#E2A85A" },
  { name: "AÑEJO", label: "#7A4A2A", spirit: "#B8692E" },
];

export const TEQUILA_VIEW: CoverView = {
  target: [0.9, 1.6, -1.1], dist: 24, pitch: 0.46, yaw: -0.02,
  portrait: { target: [4.4, 1.8, -2.0], dist: 20, pitch: 0.42, yaw: -0.04 },
};
export const TEQUILA_ANCHORS: Record<string, [number, number, number]> = { open: [5.9, 1.6, 3.9], summary: [4.4, 2.6, -2.8] };

export function paintTequila() {
  return makeGround(1501, Q.paper, (g: Ground) => {
    const { ctx, gx, gz, s, rand } = g;
    // saltillo tiles, each a slightly different terracotta
    const t = 0.9;
    for (let x = -9; x < 9; x += t)
      for (let z = -6; z < 6; z += t) {
        ctx.fillStyle = shade(rand() > 0.5 ? Q.tile : Q.tileDark, (rand() - 0.5) * 0.12);
        ctx.fillRect(gx(x) + 2, gz(z) + 2, t * s - 4, t * s - 4);
      }
    // a woven rug under the tasting table, and a runner along the bar
    fillPoly(g, [[-6.4, 0.2], [-2.4, 0.2], [-2.4, 3.0], [-6.4, 3.0]], Q.cream, 0.9);
    for (let i = 0; i < 6; i++) strokeLine(g, [[-6.2, 0.5 + i * 0.45], [-2.6, 0.5 + i * 0.45]], i % 2 ? Q.agave : "#C5533F", 0.08, [0.3, 0.15]);
    fillPoly(g, [[1.2, -1.5], [8.2, -1.5], [8.2, -0.6], [1.2, -0.6]], "#6E4630", 0.55);
    // warm light spilling from the bar
    const gr = ctx.createRadialGradient(gx(4.4), gz(-2.5), 0, gx(4.4), gz(-2.5), 4 * s);
    gr.addColorStop(0, "rgba(255,200,120,0.4)");
    gr.addColorStop(1, "rgba(255,200,120,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(gx(0.4), gz(-6.5), 8 * s, 8 * s);
  });
}

/* ------------------------------------------------------------------ bottles and glasses ------------------------------ */

/** A tall tequila bottle with a printed label; `e` picks the expression, or -1 for an unlabelled house bottle. */
function bottleSpec(e: number, sc = 1, house = "#6E8A5A"): CardSpec {
  const S = (pts: Pt[]) => pts.map(([x, y]) => [x * sc, y * sc] as Pt);
  const ex = EXPR[e];
  return {
    k: `tq-bottle-${e}-${sc}-${house}`,
    outline: S([[-0.09, 0], [0.09, 0], [0.09, 0.32], [0.05, 0.38], [0.03, 0.44], [0.03, 0.52], [-0.03, 0.52], [-0.03, 0.44], [-0.05, 0.38], [-0.09, 0.32]]),
    base: ex ? ex.spirit : house,
    px: 128,
    print: (p) => {
      if (ex) {
        p.rect(-0.075 * sc, 0.08 * sc, 0.15 * sc, 0.16 * sc, Q.cream, 0.01 * sc, { lift: 0.3 });
        p.rect(-0.075 * sc, 0.08 * sc, 0.15 * sc, 0.05 * sc, ex.label);
        p.rect(-0.03 * sc, 0.46 * sc, 0.06 * sc, 0.06 * sc, Q.brass);
      } else {
        p.rect(-0.07 * sc, 0.1 * sc, 0.14 * sc, 0.1 * sc, shade(house, 0.5), 0.01 * sc);
        p.rect(-0.03 * sc, 0.46 * sc, 0.06 * sc, 0.06 * sc, Q.woodDark);
      }
      p.ink(S([[-0.07, 0.02], [-0.05, 0.02], [-0.05, 0.3], [-0.07, 0.3]]), "rgba(255,255,255,0.45)", 1);
    },
  };
}

const HOUSE = ["#6E8A5A", "#8E5A3A", "#A8B8A8", "#C9A24E", "#5E7A8A", "#B5633C", "#D8C9A0"];

/** A small copita glass of the spirit. */
const copita = (e: number): CardSpec => ({
  k: `tq-copita-${e}`,
  outline: [[-0.03, 0], [0.03, 0], [0.01, 0.04], [0.01, 0.07], [0.05, 0.1], [0.06, 0.18], [-0.06, 0.18], [-0.05, 0.1], [-0.01, 0.07], [-0.01, 0.04]],
  base: "#E9EEF0",
  px: 64,
  print: (p) => p.poly([[-0.05, 0.1], [0.05, 0.1], [0.055, 0.14], [-0.055, 0.14]], EXPR[e].spirit),
});

/** A tasting flight: a long board with three copitas, a lime wedge and salt. */
function Flight({ at, rot = 0 }: { at: [number, number, number]; rot?: number }) {
  return (
    <group position={at} rotation={[0, rot, 0]}>
      <Slab y={0.005} spec={{ k: "tq-flight-board", outline: [[-0.42, -0.1], [0.42, -0.1], [0.42, 0.1], [-0.42, 0.1]], base: Q.woodLight, px: 128, print: (p) => { p.circle(0.34, 0, 0.05, "#9DBF6E"); p.circle(-0.35, 0, 0.04, "#FFFFFF"); } }} />
      {[0, 1, 2].map((e) => (
        <Card key={e} {...copita(e)} position={[-0.2 + e * 0.2, 0.01, 0]} thickness={0.015} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ the bar (focal) ------------------------------------ */

function backBarSpec(): CardSpec {
  const w = 6.6, h = 3.3;
  return {
    k: "tq-backbar",
    outline: [[-w / 2, 0], [w / 2, 0], [w / 2, h - 0.5], [w / 2 - 0.5, h], [-w / 2 + 0.5, h], [-w / 2, h - 0.5]],
    base: Q.wood,
    px: 1024,
    print: (p: Painter) => {
      // an arched mirror at the centre, shelves either side crowded with bottles
      p.layer([[-1.0, 1.2], [1.0, 1.2], [1.0, 2.5], [0, 3.0], [-1.0, 2.5]], "#D9C9B0", { lift: 0.5 });
      p.ink([[-0.7, 1.4], [-0.3, 2.7], [-0.1, 2.7], [-0.5, 1.4]], "rgba(255,255,255,0.35)", 1);
      p.text("TASTING ROOM", 0, 2.25, 0.16, Q.woodDark, { weight: 800, spacing: 0.02 });
      p.text("est. 1875", 0, 1.95, 0.09, Q.woodDark, { weight: 500 });
      for (const sx of [-1, 1]) {
        const x0 = sx === -1 ? -w / 2 + 0.2 : 1.2;
        for (const y of [1.2, 1.8, 2.4]) {
          p.rect(x0, y - 0.05, 1.9, 0.06, Q.woodDark, 0.01, { lift: 0.4 });
          for (let i = 0; i < 9; i++) {
            const c = HOUSE[(i + Math.round(y * 5) + (sx === 1 ? 3 : 0)) % HOUSE.length];
            const tall = 0.32 + ((i * 7 + y * 10) % 3) * 0.05;
            inkRect(p, x0 + 0.06 + i * 0.2, y, 0.12, tall, c);
            inkRect(p, x0 + 0.09 + i * 0.2, y + tall, 0.06, 0.1, c);
            inkRect(p, x0 + 0.07 + i * 0.2, y + 0.08, 0.1, 0.08, Q.cream);
          }
        }
      }
      // a lower cabinet with drawers
      p.rect(-w / 2 + 0.1, 0, w - 0.2, 1.0, Q.woodDark, 0.02, { lift: 0.4 });
      for (let i = 0; i < 6; i++) p.rect(-w / 2 + 0.25 + i * 1.04, 0.15, 0.94, 0.7, Q.wood, 0.03, { lift: 0.3 });
    },
  };
}

/** Pendant lamps over the bar, swaying. */
function Pendant({ x, z, y = 3.4 }: { x: number; z: number; y?: number }) {
  return (
    <group position={[x, y, z]}>
      <Sway amp={0.06} speed={0.7} phase={x * 1.7}>
        <Bar k="tq-cord" a={[0, -0.7]} b={[0, 0]} w={0.015} color={Q.ink} t={0.01} />
        <Cross spec={{ k: "tq-shade", outline: [[-0.26, -0.98], [0.26, -0.98], [0.1, -0.7], [-0.1, -0.7]], base: Q.brass, px: 128, print: (p) => p.ink(ellipse(0.22, 0.04, 0, -0.98), Q.bulb, 1) }} rotY={0.3} />
      </Sway>
    </group>
  );
}

/** The bartender: a paper figure shaking a cocktail shaker. */
export function Bartender() {
  return (
    <group>
      <Card k="tq-bartender" outline={[[-0.3, 0], [0.3, 0], [0.32, 0.9], [0.2, 1.05], [0.12, 1.1], [0.16, 1.32], [0.08, 1.46], [-0.08, 1.46], [-0.16, 1.32], [-0.12, 1.1], [-0.2, 1.05], [-0.32, 0.9]]} base="#2F2A28" px={256}
        print={(p) => {
          p.layer([[-0.22, 0.2], [0.22, 0.2], [0.18, 0.95], [-0.18, 0.95]], Q.cream, { lift: 0.3 });
          p.layer([[-0.2, 0.2], [0.2, 0.2], [0.18, 0.7], [-0.18, 0.7]], "#7A4A2A", { lift: 0.3 });
          p.circle(0, 1.28, 0.15, "#C68E6A", { lift: 0.3 });
          p.layer([[-0.16, 1.32], [0.16, 1.32], [0.14, 1.46], [-0.14, 1.46]], "#2F2A28");
          p.rect(-0.05, 0.98, 0.1, 0.06, "#C5533F");
        }} />
      <group position={[0.24, 0.98, 0.05]}>
        <Rock amp={0.35} speed={7} axis="z">
          <Card k="tq-arm" outline={[[0, -0.04], [0.32, 0.12], [0.32, 0.2], [0, 0.04]]} base={Q.cream} px={64} />
          <Card k="tq-shaker" outline={[[0.26, 0.1], [0.38, 0.1], [0.4, 0.36], [0.34, 0.44], [0.3, 0.44], [0.24, 0.36]]} base="#C9CED0" px={64} position={[0, 0, 0.02]} />
        </Rock>
      </group>
    </group>
  );
}

function BarCounter() {
  return (
    <Hotspot id="bar">
      <Pop at={[4.5, -3.0]} name="tq-bar" focal delay={0.06} pivotZ={0.56}>
        <group position={[0, 0, -1.8]}>
          <Card {...backBarSpec()} />
          {/* real bottles on the counter of the back bar, the three expressions at the centre */}
          <Slab y={1.0} at={[0, 0.18]} spec={{ k: "tq-backbar-top", outline: [[-3.2, -0.2], [3.2, -0.2], [3.2, 0.2], [-3.2, 0.2]], base: Q.woodLight, px: 256 }} />
          {Array.from({ length: 13 }, (_, i) => {
            const centre = i >= 5 && i <= 7;
            return <Card key={i} {...(centre ? bottleSpec(i - 5, 1.9) : bottleSpec(-1, 1.6, HOUSE[i % HOUSE.length]))} position={[-3.0 + i * 0.5, 1.0, 0.2]} />;
          })}
          <Pendant x={-1.9} z={1.2} />
          <Pendant x={0} z={1.2} y={3.6} />
          <Pendant x={1.9} z={1.2} />
        </group>
        {/* the bartender between the back bar and the counter */}
        <group position={[-1.2, 0, -0.6]} scale={1.3}>
          <Bartender />
        </group>
        {/* the bar itself: a long counter, panelled, with a brass foot rail */}
        <BoxFold k="tq-counter" w={6.0} d={0.9} h={1.1} wall={Q.wood} roof={Q.woodLight}
          facade={(p) => {
            for (let i = 0; i < 8; i++) p.rect(-2.85 + i * 0.72, 0.14, 0.62, 0.78, Q.woodLight, 0.03, { lift: 0.4 });
            p.rect(-3.0, 0.98, 6.0, 0.12, Q.woodDark);
            p.rect(-3.0, 0.1, 6.0, 0.04, Q.brass);
          }}
          sidePrint={(p) => p.rect(-0.4, 0.14, 0.8, 0.78, Q.woodLight, 0.03)} seed={141} />
        <group position={[0, 1.1, 0.05]}>
          <Flight at={[-2.2, 0, 0.08]} />
          <Flight at={[-0.6, 0, 0.12]} rot={0.15} />
          <Flight at={[1.2, 0, 0.05]} rot={-0.1} />
          {/* a candle, flickering */}
          <group position={[0.3, 0, 0.0]}>
            <Card k="tq-candle" outline={box(0.08, 0.16)} base={Q.cream} px={64} />
            <group position={[0, 0.16, 0.01]}>
              <Bob amp={0.02} speed={9}>
                <Card k="tq-flame" outline={[[0, 0], [0.03, 0.04], [0, 0.1], [-0.03, 0.04]]} base="#F2B84A" px={32} thickness={0.01} />
              </Bob>
            </group>
          </group>
          {[2.2, 2.6].map((x, i) => (
            <Card key={x} {...bottleSpec(i + 1, 1.7)} position={[x, 0, 0.05]} />
          ))}
        </group>
      </Pop>
    </Hotspot>
  );
}

/** A bar stool with a leather seat. */
function Stool({ at }: { at: [number, number] }) {
  return (
    <Pop at={at} name={`tq-stool-${at[0]}`} delay={0.12}>
      <Cross spec={{ k: "tq-stool", outline: [[-0.24, 0], [-0.2, 0], [0, 0.6], [0.2, 0], [0.24, 0], [0.05, 0.7], [0.05, 0.74], [-0.05, 0.74], [-0.05, 0.7]], base: Q.woodDark, px: 96 }} rotY={0.5} />
      <Slab y={0.76} spec={{ k: "tq-seat", outline: ellipse(0.24, 0.24, 0, 0, 16), base: "#7A3E2A", px: 64 }} />
      <Cross spec={{ k: "tq-seat-rim", outline: [[-0.24, 0.66], [0.24, 0.66], [0.24, 0.76], [-0.24, 0.76]], base: "#7A3E2A", px: 64 }} rotY={0.5} />
    </Pop>
  );
}

/* ------------------------------------------------------------------ the room (left page) ------------------------------- */

/** A rack of ageing barrels, three wide and two high, ends towards the room. */
function Barrels() {
  const barrel = (k: string): CardSpec => ({
    k,
    outline: ellipse(0.42, 0.42, 0, 0.42, 28),
    base: Q.woodLight,
    px: 256,
    print: (p) => {
      p.circle(0, 0.42, 0.36, Q.wood, { lift: 0.3 });
      for (let i = -2; i <= 2; i++) p.line([[i * 0.13, 0.1], [i * 0.13, 0.74]], Q.woodDark, 0.01, 0.6);
      p.line(ellipse(0.4, 0.4, 0, 0.42, 28).concat([[0.4, 0.42]]), "#4A3A30", 0.035);
      p.text("AÑEJO", 0, 0.42, 0.07, Q.cream, { weight: 700 });
    },
  });
  return (
    <Hotspot id="barrels">
      <Pop at={[-6.6, -4.2]} name="tq-barrels" delay={0.04} pivotZ={-0.6}>
        <Card k="tq-rack" outline={[[-1.6, 0], [1.6, 0], [1.6, 1.9], [-1.6, 1.9]]} base={Q.woodDark} px={256} position={[0, 0, -0.55]}
          print={(p) => { for (const y of [0.05, 0.92]) p.rect(-1.6, y, 3.2, 0.1, Q.wood); }} />
        {[0, 1].map((row) =>
          [-1, 0, 1].map((c) => (
            <group key={`${row}${c}`} position={[c * 0.95, row * 0.9 + 0.08, 0.0]}>
              <Card {...barrel(`tq-barrel-${row}${c}`)} />
              <Card k="tq-barrel-side" outline={[[-0.42, 0], [0.42, 0], [0.42, 0.84], [-0.42, 0.84]]} base={Q.wood} px={64} position={[0, 0, -0.28]} />
            </group>
          )),
        )}
        <group position={[0, 1.95, 0]}>
          <Card k="tq-barrel-sign" outline={[[-0.9, 0], [0.9, 0], [0.9, 0.34], [-0.9, 0.34]]} base={Q.cream} px={256} print={(p) => p.text("AGED IN BOURBON BARRELS", 0, 0.16, 0.07, Q.woodDark, { weight: 700 })} />
        </group>
      </Pop>
    </Hotspot>
  );
}

/** A lit glass case presenting the three expressions on pedestals. */
function ShowCase() {
  return (
    <Hotspot id="case">
      <Pop at={[-2.9, -3.9]} name="tq-case" delay={0.06} pivotZ={-0.4}>
        <Card k="tq-case-back" outline={[[-1.3, 0], [1.3, 0], [1.3, 2.4], [0, 2.75], [-1.3, 2.4]]} base={Q.adobe} px={512} position={[0, 0, -0.42]}
          print={(p) => {
            p.layer([[-1.15, 0.9], [1.15, 0.9], [1.15, 2.3], [0, 2.6], [-1.15, 2.3]], "#F6E7C8", { lift: 0.4 });
            p.text("THREE EXPRESSIONS", 0, 2.2, 0.1, Q.woodDark, { weight: 800, spacing: 0.01 });
          }} />
        <BoxFold k="tq-case-base" w={2.4} d={0.8} h={0.9} wall={Q.woodDark} roof={Q.wood}
          facade={(p) => EXPR.forEach((e, i) => { p.rect(-0.95 + i * 0.7, 0.3, 0.5, 0.3, Q.cream, 0.02, { lift: 0.3 }); p.text(e.name, -0.7 + i * 0.7, 0.45, 0.06, e.label, { weight: 800 }); })} seed={151} />
        {EXPR.map((_, i) => (
          <group key={i} position={[-0.7 + i * 0.7, 0.9, 0]}>
            <BoxFold k="tq-pedestal" w={0.36} d={0.36} h={0.14 + i * 0.12} wall={Q.adobe} roof={Q.cream} seed={152} />
            <group position={[0, 0.14 + i * 0.12, 0]}>
              <Card {...bottleSpec(i, 2.4)} />
            </group>
          </group>
        ))}
      </Pop>
    </Hotspot>
  );
}

/** A high round table set for a tasting, with two stools. */
function TastingTable() {
  return (
    <Pop at={[-4.4, 1.6]} name="tq-table" delay={0.1}>
      <Cross spec={{ k: "tq-table-leg", outline: [[-0.36, 0], [0.36, 0], [0.06, 0.1], [0.06, 1.0], [-0.06, 1.0], [-0.06, 0.1]], base: Q.woodDark, px: 96 }} />
      <Slab y={1.0} spec={{ k: "tq-table-top", outline: ellipse(0.75, 0.75, 0, 0, 28), base: Q.woodLight, px: 192, print: (p) => p.line(ellipse(0.7, 0.7, 0, 0, 28).concat([[0.7, 0]]), Q.wood, 0.02) }} />
      <Flight at={[-0.15, 1.0, 0.1]} rot={0.2} />
      <group position={[0.35, 1.0, -0.25]}>
        <Card {...bottleSpec(1, 1.7)} />
      </group>
      {[-1.1, 1.1].map((x) => (
        <group key={x} position={[x, 0, 0.1]}>
          <Cross spec={{ k: "tq-stool", outline: [[-0.24, 0], [-0.2, 0], [0, 0.6], [0.2, 0], [0.24, 0], [0.05, 0.7], [0.05, 0.74], [-0.05, 0.74], [-0.05, 0.7]], base: Q.woodDark, px: 96 }} rotY={0.5} />
          <Slab y={0.76} spec={{ k: "tq-seat", outline: ellipse(0.24, 0.24, 0, 0, 16), base: "#7A3E2A", px: 64 }} />
        </group>
      ))}
      {/* Esme on the right-hand stool, facing out and turned a little to the table, sipping a caballito */}
      <group position={[1.1, 0, 0.1]} rotation={[0, -0.35, 0]}>
        <EsmeSipping height={1.75} seat={0.765} />
      </group>
    </Pop>
  );
}

/** An agave in a terracotta pot: blue-green blades fanning out. */
function Agave({ at, sc = 1 }: { at: [number, number]; sc?: number }) {
  const blades: Pt[] = [];
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (0.08 + (0.84 * i) / n);
    const r = (i % 2 ? 0.55 : 0.85) * sc;
    blades.push([Math.cos(a) * r, 0.42 * sc + Math.sin(a) * r]);
    if (i < n) {
      const b = Math.PI * (0.08 + (0.84 * (i + 0.5)) / n);
      blades.push([Math.cos(b) * 0.18 * sc, 0.42 * sc + Math.sin(b) * 0.18 * sc]);
    }
  }
  const spec: CardSpec = {
    k: `tq-agave-${sc}`,
    outline: [[-0.22 * sc, 0], [0.22 * sc, 0], [0.28 * sc, 0.44 * sc], ...blades, [-0.28 * sc, 0.44 * sc]],
    base: Q.agave,
    px: 192,
    print: (p) => {
      p.layer([[-0.22 * sc, 0], [0.22 * sc, 0], [0.28 * sc, 0.44 * sc], [-0.28 * sc, 0.44 * sc]], "#B5633C", { lift: 0.4 });
      p.rect(-0.29 * sc, 0.36 * sc, 0.58 * sc, 0.08 * sc, "#C97A50");
    },
  };
  return (
    <Pop at={at} name={`tq-agave-${at[0]}`} delay={0.14}>
      <Cross spec={spec} rotY={0.4} />
    </Pop>
  );
}

/** The chalk board on an easel: tonight's flight. */
const chalkSpec: CardSpec = {
  k: "tq-chalk",
  outline: [[-0.5, 0], [-0.42, 0], [-0.34, 0.5], [0.34, 0.5], [0.42, 0], [0.5, 0], [0.44, 0.5], [0.5, 0.5], [0.5, 1.5], [-0.5, 1.5], [-0.5, 0.5], [-0.44, 0.5]],
  base: Q.woodDark,
  px: 384,
  print: (p) => {
    p.rect(-0.46, 0.54, 0.92, 0.92, "#33403A", 0.02, { lift: 0.3 });
    p.text("TONIGHT'S", 0, 1.32, 0.08, "#F4EEDC", { weight: 700 });
    p.text("FLIGHT", 0, 1.2, 0.1, "#F2CF7A", { weight: 800 });
    EXPR.forEach((e, i) => p.text(e.name.toLowerCase(), 0, 1.02 - i * 0.14, 0.07, "#F4EEDC", { weight: 500 }));
  },
};

/** String lights across the room, on two posts, each bulb bobbing a little. */
function StringLights() {
  const n = 9;
  return (
    <Pop at={[-4.5, -1.3]} name="tq-lights" delay={0.18}>
      <Bar k="tq-light-post" a={[-3.6, 0.03]} b={[-3.6, 2.9]} w={0.06} color={Q.woodDark} />
      <Bar k="tq-light-post" a={[3.6, 0.03]} b={[3.6, 2.9]} w={0.06} color={Q.woodDark} />
      {Array.from({ length: n }, (_, i) => {
        const t0 = i / n, t1 = (i + 1) / n;
        const y = (t: number) => 2.85 - Math.sin(t * Math.PI) * 0.45;
        return <Bar key={i} k="tq-wire" a={[-3.6 + t0 * 7.2, y(t0)]} b={[-3.6 + t1 * 7.2, y(t1)]} w={0.012} color={Q.ink} t={0.008} />;
      })}
      {Array.from({ length: n - 1 }, (_, i) => {
        const t = (i + 1) / n;
        return (
          <group key={i} position={[-3.6 + t * 7.2, 2.85 - Math.sin(t * Math.PI) * 0.45 - 0.02, 0.02]}>
            <Sway amp={0.12} speed={1.1} phase={i}>
              <Card k="tq-bulb" outline={ellipse(0.06, 0.08, 0, -0.1, 12)} base={Q.bulb} px={32} thickness={0.02} />
            </Sway>
          </group>
        );
      })}
    </Pop>
  );
}

/** The room's back walls: adobe with an arched window and niches. */
function wallSpec(k: string, w: number, right: boolean): CardSpec {
  const h = 3.4;
  return {
    k,
    outline: box(w, h),
    base: Q.adobe,
    px: 1024,
    print: (p) => {
      p.rect(-w / 2, 0, w, 0.3, Q.adobeDark);
      if (right) {
        for (const x of [-3.6, 3.6]) p.layer([[x - 0.3, 1.2], [x + 0.3, 1.2], [x + 0.3, 2.3], [x, 2.6], [x - 0.3, 2.3]], Q.adobeDark, { lift: 0.4 });
      } else {
        p.layer([[0.6, 1.2], [2.2, 1.2], [2.2, 2.4], [1.4, 2.95], [0.6, 2.4]], "#9EC2D4", { lift: 0.5 });
        p.ink([[0.6, 1.2], [2.2, 1.2], [2.2, 1.6], [0.6, 1.6]], Q.agave, 0.8);
        p.line([[1.4, 1.2], [1.4, 2.95]], Q.woodDark, 0.04);
      }
      // a painted tile frieze
      for (let x = -w / 2; x < w / 2; x += 0.3) {
        inkRect(p, x + 0.02, 3.0, 0.26, 0.26, "#F4EEDC");
        inkDot(p, x + 0.15, 3.13, 0.07, Math.round(x / 0.3) % 2 ? "#3F7FA0" : "#C5533F");
      }
    },
  };
}

export function TequilaCoverWorld() {
  return (
    <>
      <Pop at={[-4.6, -5.6]} name="tq-wall-l" delay={0.02}>
        <Card {...wallSpec("tq-wall-l", 8.4, false)} />
      </Pop>
      <Pop at={[4.6, -5.6]} name="tq-wall-r" delay={0.02}>
        <Card {...wallSpec("tq-wall-r", 8.4, true)} />
      </Pop>
      <BarCounter />
      {[1.9, 3.2, 4.5, 5.8, 7.1].map((x) => (
        <Stool key={x} at={[x, -1.05]} />
      ))}
      <Barrels />
      <ShowCase />
      <TastingTable />
      <StringLights />
      <Pop at={[-1.6, 0.9]} name="tq-chalk" rotY={-0.25}>
        <Card {...chalkSpec} />
      </Pop>
      <Agave at={[-7.9, -2.6]} sc={0.95} />
      <Agave at={[8.1, 0.6]} sc={0.8} />
      <Agave at={[2.0, 2.4]} sc={0.8} />
      <Agave at={[-8.0, 3.6]} sc={0.9} />
      <OpenSign at={[5.9, 3.9]} k="tq-cv-open" board={Q.cream} ink={Q.woodDark} post={Q.woodDark} />
    </>
  );
}
