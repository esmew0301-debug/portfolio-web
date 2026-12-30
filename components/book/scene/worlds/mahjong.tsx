"use client";

// Mahjong Together: a warm, Chinese-inspired games room. On the right page, the focal piece: a square table in green
// felt with the four tile walls built, discards in the middle, and four players around it mid-game, each with a
// hand of tiles, reaching in to draw and discard, tea at their elbows. Red lanterns sway over the table, a moon
// window and lattice on the wall. On the left page, the way in for a newcomer (learn, watch, ask, play): a friend
// explaining the tiles over tea, a board of the four steps, a folding screen and a tea cabinet.

import { BoxFold, Card, Cross, Hotspot, Pop, type CardSpec } from "../pieces";
import { shade, type Painter, type Pt } from "../paper";
import { Sway, makeGround, type Ground } from "../kit";
import { Bar } from "../journey/bicycle";
import { OpenSign, type CoverView } from "./previews";
import { EsmeMahjong } from "../avatar/roles";
import { Bob, Rock, Slab, box, ellipse, fillPoly, strokeLine, inkDot, inkRect } from "./craft";

const J = {
  paper: "#EFE3CF",
  floor: "#B88A5E",
  floorDark: "#A57A50",
  felt: "#3E7A5A",
  feltDark: "#2F6047",
  red: "#A8322D",
  redLight: "#C8483E",
  rosewood: "#6B3A2A",
  rosewoodLight: "#8A4E38",
  gold: "#D4A441",
  cream: "#F6EEDC",
  tileBack: "#4E8C6A",
  wall: "#EBDDC4",
  ink: "#2A2220",
  skin: ["#E7BE9A", "#C9926C", "#F0CDB0", "#B98063"],
};

export const MAHJONG_VIEW: CoverView = {
  target: [1.0, 1.4, -1.0], dist: 23, pitch: 0.5, yaw: -0.02,
  portrait: { target: [4.4, 1.4, -1.2], dist: 19, pitch: 0.5, yaw: -0.04 },
};
export const MAHJONG_ANCHORS: Record<string, [number, number, number]> = { open: [6.2, 1.6, 4.2], summary: [4.4, 1.6, -1.2] };

const TABLE: [number, number] = [4.5, -1.5];

export function paintMahjong() {
  return makeGround(1801, J.paper, (g: Ground) => {
    const { ctx, gz, s } = g;
    // warm wooden floorboards
    for (let z = -6; z < 6; z += 0.45) {
      ctx.fillStyle = Math.round(z / 0.45) % 2 ? J.floor : J.floorDark;
      ctx.fillRect(0, gz(z), g.W, 0.45 * s - 1);
    }
    // a red rug with a gold key-pattern border under the table
    const [tx, tz] = TABLE;
    fillPoly(g, [[tx - 3.0, tz - 2.8], [tx + 3.0, tz - 2.8], [tx + 3.0, tz + 2.8], [tx - 3.0, tz + 2.8]], J.red);
    strokeLine(g, [[tx - 2.75, tz - 2.55], [tx + 2.75, tz - 2.55], [tx + 2.75, tz + 2.55], [tx - 2.75, tz + 2.55], [tx - 2.75, tz - 2.55]], J.gold, 0.06, [0.25, 0.1]);
    fillPoly(g, ellipse(1.2, 1.2, tx, tz, 40), J.redLight, 0.6);
    // a round woven mat on the left page, under the tea table
    fillPoly(g, ellipse(2.2, 1.5, -4.8, 0.4, 40), "#D9C29A");
    strokeLine(g, ellipse(2.0, 1.32, -4.8, 0.4, 40).concat([[-2.8, 0.4]]), J.red, 0.04);
  });
}

/* ------------------------------------------------------------------ tiles ------------------------------------------ */

/** A tile face: dots, bamboo sticks or a character, small. */
function tileFace(p: Painter, cx: number, y0: number, w: number, h: number, kind: number) {
  inkRect(p, cx - w / 2, y0, w, h, J.cream);
  const c = y0 + h / 2;
  if (kind % 3 === 0) {
    inkDot(p, cx, c + h * 0.18, w * 0.16, "#2F6A9A");
    inkDot(p, cx, c - h * 0.18, w * 0.16, J.red);
  } else if (kind % 3 === 1) {
    inkRect(p, cx - w * 0.22, c - h * 0.3, w * 0.12, h * 0.6, J.felt);
    inkRect(p, cx + w * 0.1, c - h * 0.3, w * 0.12, h * 0.6, J.felt);
  } else {
    p.text(["中", "发", "东", "南"][kind % 4], cx, c - h * 0.08, h * 0.5, kind % 2 ? J.red : J.felt, { weight: 700 });
  }
}

/** A player's hand: a row of upright tiles, faces toward the player (`faceIn`), backs toward the table's centre. */
function handSpec(k: string, n: number, faces: boolean, seed: number): CardSpec {
  const tw = 0.11, th = 0.15;
  return {
    k,
    outline: box(n * tw + 0.02, th),
    base: faces ? J.cream : J.tileBack,
    px: 384,
    print: (p) => {
      for (let i = 0; i < n; i++) {
        const cx = -(n * tw) / 2 + tw / 2 + i * tw;
        if (faces) tileFace(p, cx, 0.01, tw - 0.012, th - 0.02, i + seed);
        else {
          inkRect(p, cx - tw / 2 + 0.006, 0.005, tw - 0.012, th - 0.01, J.tileBack);
          inkRect(p, cx - tw / 2 + 0.006, 0.005, tw - 0.012, 0.035, J.cream);
        }
      }
    },
  };
}

/** A tile wall: a two-high row of face-down tiles. */
function wallRow(k: string, len: number): CardSpec {
  return {
    k,
    outline: box(len, 0.15),
    base: J.tileBack,
    px: 384,
    print: (p) => {
      for (let x = -len / 2; x < len / 2 - 0.01; x += 0.11) {
        inkRect(p, x + 0.005, 0.0, 0.1, 0.07, J.cream);
        inkRect(p, x + 0.005, 0.075, 0.1, 0.07, J.tileBack);
      }
    },
  };
}

/* ------------------------------------------------------------------ players ------------------------------------------ */

/** A seated figure from the waist up (the table hides the rest): head, shoulders, hair; front or back view. */
function personSpec(k: string, shirt: string, hair: string, skin: string, back: boolean, bun = false): CardSpec {
  const r = 0.17, cy = 0.84, neck = 0.07;
  const d = Math.asin(neck / r);
  const arc: Pt[] = Array.from({ length: 21 }, (_, i) => {
    const a = -Math.PI / 2 + d + (i / 20) * (Math.PI * 2 - 2 * d);
    return [Math.cos(a) * r, cy + Math.sin(a) * r] as Pt;
  });
  const top: Pt[] = bun ? [[0.07, cy + r + 0.0], [0.09, cy + r + 0.1], [-0.09, cy + r + 0.1], [-0.07, cy + r]] : [];
  const arcTop = arc.findIndex(([, y]) => y >= cy + r - 0.002);
  const head = bun ? [...arc.slice(0, arcTop), ...top, ...arc.slice(arcTop + 1)] : arc;
  return {
    k,
    outline: [[-0.32, 0], [0.32, 0], [0.34, 0.5], [0.24, 0.62], [neck, 0.66], ...head, [-neck, 0.66], [-0.24, 0.62], [-0.34, 0.5]],
    base: shirt,
    px: 256,
    print: (p) => {
      if (back) {
        p.circle(0, cy, r, hair);
        if (bun) p.circle(0, cy + r + 0.04, 0.07, shade(hair, -0.1));
        p.rect(-0.05, 0.6, 0.1, 0.08, skin);
        p.line([[0, 0.05], [0, 0.6]], shade(shirt, -0.15), 0.015);
      } else {
        p.circle(0, cy, r, skin);
        p.layer([[-r, cy + 0.02], [-r * 0.8, cy + r * 0.85], [0, cy + r], [r * 0.8, cy + r * 0.85], [r, cy + 0.02], [r * 0.6, cy + r * 0.55], [-r * 0.6, cy + r * 0.55]], hair, { lift: 0.3 });
        if (bun) p.circle(0, cy + r + 0.04, 0.07, shade(hair, -0.1));
        for (const x of [-0.06, 0.06]) p.circle(x, cy - 0.01, 0.018, J.ink);
        p.line([[-0.04, cy - 0.08], [0, cy - 0.095], [0.04, cy - 0.08]], "#8C4A3A", 0.012);
        p.ink(ellipse(0.03, 0.018, -0.1, cy - 0.06, 8), "#E8A08A", 0.7);
        p.ink(ellipse(0.03, 0.018, 0.1, cy - 0.06, 8), "#E8A08A", 0.7);
        p.rect(-0.1, 0.48, 0.2, 0.08, shade(shirt, 0.25), 0.03);
      }
    },
  };
}

/** An arm reaching to the table, rocking as the player draws and discards; a tile in hand. */
function Arm({ col, skin, side, phase }: { col: string; skin: string; side: 1 | -1; phase: number }) {
  return (
    <group position={[side * 0.26, 0.5, 0.08]}>
      <Rock amp={0.18} speed={1.4} phase={phase} axis="x">
        <Card k={`mj-arm-${col}-${side}`} outline={[[-0.05, 0], [0.05, 0], [0.06, 0.04], [0.05, 0.42], [-0.05, 0.42]]} base={col} px={64} rotation={[1.25, 0, side * -0.25]} />
        <group rotation={[1.25, 0, side * -0.25]}>
          <Card k={`mj-hand-${skin}`} outline={ellipse(0.055, 0.05, 0, 0.45, 10)} base={skin} px={32} position={[0, 0, 0.01]} />
        </group>
      </Rock>
    </group>
  );
}

const CHAIR: CardSpec = {
  k: "mj-chair-back",
  outline: [[-0.3, 0], [-0.25, 0], [-0.25, 0.45], [0.25, 0.45], [0.25, 0], [0.3, 0], [0.3, 1.1], [0.22, 1.18], [-0.22, 1.18], [-0.3, 1.1]],
  base: J.rosewood,
  px: 192,
  print: (p) => { p.layer([[-0.18, 0.55], [0.18, 0.55], [0.18, 1.02], [-0.18, 1.02]], J.rosewoodLight, { lift: 0.3 }); p.circle(0, 0.86, 0.08, J.gold); },
};

type Seat = { rot: number; shirt: string; hair: string; skin: string; bun?: boolean };
const SEATS: Seat[] = [
  { rot: 0, shirt: "#C8483E", hair: "#2A2220", skin: J.skin[2], bun: true }, // far side, facing the reader
  { rot: Math.PI / 2, shirt: "#3E6E8E", hair: "#3A2A22", skin: J.skin[1] }, // left, turned a little toward the reader
  { rot: Math.PI, shirt: "#D4A441", hair: "#4A3428", skin: J.skin[0] }, // near side, back to the reader
  { rot: -Math.PI / 2, shirt: "#6E8A5A", hair: "#2A2220", skin: J.skin[3], bun: true }, // right, turned a little toward the reader
];

/** One player, their chair, their hand of tiles and their tea, placed on a side of the table (rotation about it). */
function Player({ seat, i }: { seat: Seat; i: number }) {
  const R = 1.55;
  return (
    <group rotation={[0, seat.rot, 0]}>
      {/* chair: seat and back, behind the player */}
      <group position={[0, 0, -R - 0.05]}>
        <BoxFold k="mj-chair-seat" w={0.62} d={0.55} h={0.45} wall={J.rosewood} roof={J.rosewoodLight} seed={221} />
        <Card {...CHAIR} position={[0, 0, -0.3]} />
      </group>
      {/* the far seat is Esme's: seated square to the table, sorting her tiles */}
      {i === 0 ? (
        <group position={[0, 0, -R - 0.17]}>
          <EsmeMahjong height={1.85} seat={0.45} rack={[0, 0.95, R + 0.17 - 1.07]} />
        </group>
      ) : (
      /* the player, seated, facing the table centre; the side players turn a little toward the reader */
      <group position={[0, 0.45, -R + 0.05]}>
        <Rock amp={0.03} speed={0.9} phase={i * 1.3} axis="z">
          <Card {...personSpec(`mj-player-${i}`, seat.shirt, seat.hair, seat.skin, i === 2, seat.bun)} rotation={[0, i === 2 ? Math.PI : i === 1 ? -0.9 : i === 3 ? 0.9 : 0, 0]} position={[0, 0, i === 2 ? 0.05 : 0]} />
          <Arm col={seat.shirt} skin={seat.skin} side={1} phase={i * 1.7} />
        </Rock>
      </group>
      )}
      {/* their hand: faces toward them, backs toward the middle */}
      <group position={[0, 0.82, -1.0]}>
        <Card {...handSpec(`mj-hand-in-${i}`, 13, false, i)} />
        <Card {...handSpec(`mj-hand-face-${i}`, 13, true, i)} position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]} />
      </group>
      {/* tea at their elbow */}
      <group position={[0.85, 0.82, -1.0]}>
        <Cross spec={{ k: "mj-cup", outline: [[-0.06, 0], [0.06, 0], [0.08, 0.1], [-0.08, 0.1]], base: J.cream, px: 32, print: (p) => p.rect(-0.08, 0.06, 0.16, 0.02, "#2F6A9A") }} rotY={0} />
      </group>
    </group>
  );
}

function MahjongTable() {
  return (
    <Hotspot id="table">
      <Pop at={TABLE} name="mj-table" focal delay={0.08} pivotZ={2.3}>
        {/* the table: rosewood legs and apron, green felt top with a raised rim */}
        <BoxFold k="mj-table" w={2.3} d={2.3} h={0.8} wall={J.rosewood} roof={J.felt}
          facade={(p) => { p.rect(-1.15, 0.62, 2.3, 0.14, J.rosewoodLight); p.rect(-0.95, 0, 0.16, 0.62, J.rosewoodLight); p.rect(0.79, 0, 0.16, 0.62, J.rosewoodLight); }}
          sidePrint={(p) => { p.rect(-1.15, 0.62, 2.3, 0.14, J.rosewoodLight); }} seed={231} />
        <Slab y={0.805} spec={{ k: "mj-felt", outline: [[-1.08, -1.08], [1.08, -1.08], [1.08, 1.08], [-1.08, 1.08]], base: J.felt, px: 512,
          print: (p) => {
            p.line([[-1.0, -1.0], [1.0, -1.0], [1.0, 1.0], [-1.0, 1.0], [-1.0, -1.0]], J.feltDark, 0.02);
            // discards in the middle, face up
            for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) if ((r * 6 + c) % 5 !== 4) tileFace(p, -0.33 + c * 0.13, -0.38 + r * 0.19, 0.11, 0.15, r * 6 + c);
          } }} />
        {/* the four tile walls, two high */}
        {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((r, i) => (
          <group key={i} rotation={[0, r, 0]}>
            <group position={[0, 0.81, -0.62]}>
              <Card {...wallRow("mj-wall", 1.32)} />
            </group>
          </group>
        ))}
        {SEATS.map((s, i) => (
          <Player key={i} seat={s} i={i} />
        ))}
        {/* a tile hopping in the middle: someone has just discarded */}
        <group position={[0.15, 0.82, 0.25]}>
          <Bob amp={0.12} speed={2.2}>
            <Card k="mj-hop" outline={box(0.11, 0.15)} base={J.cream} px={64} print={(p) => tileFace(p, 0, 0.01, 0.1, 0.13, 2)} />
          </Bob>
        </group>
        {/* two red lanterns over the table */}
        {[-0.7, 0.7].map((x, i) => (
          <group key={x} position={[x, 0, -1.95]}>
            <Bar k="mj-lantern-post" a={[0, 0.03]} b={[0, 2.95]} w={0.05} color={J.rosewood} />
            <Bar k="mj-lantern-arm" a={[0, 2.92]} b={[-x * 0.9, 2.92]} w={0.04} color={J.rosewood} />
            <group position={[-x * 0.9, 2.9, 0.02]}>
              <Sway amp={0.08} speed={0.9} phase={i * 2}>
                <Bar k="mj-lantern-cord" a={[0, -0.3]} b={[0, 0]} w={0.012} color={J.gold} t={0.008} />
                <Card k="mj-lantern" outline={[...ellipse(0.24, 0.3, 0, -0.62, 24)]} base={J.red} px={128}
                  print={(p) => { for (const x of [-0.12, 0, 0.12]) p.line([[x * 0.9, -0.36], [x, -0.62], [x * 0.9, -0.88]], J.redLight, 0.012); p.rect(-0.1, -0.36, 0.2, 0.05, J.gold); p.rect(-0.1, -0.93, 0.2, 0.05, J.gold); }} />
                <Bar k="mj-tassel" a={[0, -1.15]} b={[0, -0.92]} w={0.03} color={J.gold} t={0.01} />
              </Sway>
            </group>
          </group>
        ))}
      </Pop>
    </Hotspot>
  );
}

/* ------------------------------------------------------------------ the room ---------------------------------------------- */

function wallSpec(k: string, w: number, right: boolean): CardSpec {
  const h = 3.4;
  return {
    k,
    outline: box(w, h),
    base: J.wall,
    px: 1024,
    print: (p) => {
      p.rect(-w / 2, 0, w, 0.9, J.rosewood);
      for (let x = -w / 2 + 0.2; x < w / 2 - 0.2; x += 0.7) p.rect(x, 0.12, 0.6, 0.66, J.rosewoodLight, 0.02, { lift: 0.3 });
      p.rect(-w / 2, 3.15, w, 0.25, J.rosewood);
      if (right) {
        // a moon window with lattice
        p.circle(-1.6, 2.15, 0.82, J.rosewood, { lift: 0.4 });
        p.circle(-1.6, 2.15, 0.72, "#CFE1D9");
        for (let i = -3; i <= 3; i++) {
          p.line([[-1.6 + i * 0.2, 1.48], [-1.6 + i * 0.2, 2.82]], J.rosewood, 0.03);
          p.line([[-2.3, 2.15 + i * 0.2], [-0.9, 2.15 + i * 0.2]], J.rosewood, 0.03);
        }
        p.ink(ellipse(0.25, 0.4, -1.45, 2.05, 12), "rgba(255,255,255,0.3)", 1);
        // a hanging scroll: "together"
        p.rect(1.4, 1.2, 0.7, 1.75, J.cream, 0.02, { lift: 0.4 });
        p.rect(1.35, 2.92, 0.8, 0.06, J.rosewood);
        p.rect(1.35, 1.16, 0.8, 0.06, J.rosewood);
        p.text("一", 1.75, 2.5, 0.32, J.ink, { weight: 700 });
        p.text("起", 1.75, 1.9, 0.32, J.ink, { weight: 700 });
        p.circle(1.95, 1.4, 0.05, J.red);
      } else {
        // lattice windows and a shelf of tile cases
        for (const cx of [-2.4, 2.4]) {
          p.rect(cx - 0.7, 1.4, 1.4, 1.4, J.rosewood, 0.02, { lift: 0.4 });
          p.rect(cx - 0.62, 1.48, 1.24, 1.24, "#CFE1D9");
          for (let i = 1; i < 4; i++) {
            p.line([[cx - 0.62 + i * 0.31, 1.48], [cx - 0.62 + i * 0.31, 2.72]], J.rosewood, 0.03);
            p.line([[cx - 0.62, 1.48 + i * 0.31], [cx + 0.62, 1.48 + i * 0.31]], J.rosewood, 0.03);
          }
        }
        p.rect(-0.9, 1.6, 1.8, 0.05, J.rosewood, 0.01);
        for (let i = 0; i < 4; i++) p.rect(-0.8 + i * 0.42, 1.65, 0.36, 0.24, i % 2 ? J.red : J.felt, 0.03, { lift: 0.3 });
      }
    },
  };
}

/** The newcomer's corner: a low tea table, a friend explaining a tile to a newcomer, a board of the four steps. */
function TeaCorner() {
  const pts: [string, string, string, number][] = [["#7E5FA8", "#2A2220", J.skin[1], 0.0], ["#E8805A", "#4A3428", J.skin[2], Math.PI]];
  return (
    <Hotspot id="learn">
      <Pop at={[-4.8, 0.4]} name="mj-tea-corner" delay={0.1}>
        <BoxFold k="mj-tea-table" w={1.5} d={0.9} h={0.42} wall={J.rosewood} roof={J.rosewoodLight} facade={(p) => p.rect(-0.7, 0.3, 1.4, 0.06, J.gold)} seed={241} />
        <group position={[0, 0.42, 0]}>
          {/* a teapot and cups */}
          <group position={[-0.45, 0, 0]}>
            <Cross spec={{ k: "mj-teapot", outline: [[-0.14, 0], [0.14, 0], [0.18, 0.12], [0.3, 0.18], [0.28, 0.22], [0.14, 0.2], [0.08, 0.26], [0.03, 0.3], [-0.03, 0.3], [-0.08, 0.26], [-0.18, 0.12]], base: "#2F6A9A", px: 64, print: (p) => p.rect(-0.16, 0.08, 0.32, 0.03, J.cream) }} rotY={0.4} />
            <group position={[0.05, 0.32, 0]}>
              <Bob amp={0.12} speed={1.3}>
                <Card k="mj-steam" outline={ellipse(0.06, 0.08, 0, 0.08, 10)} base="#FFFFFF" px={32} thickness={0.01} />
              </Bob>
            </group>
          </group>
          {[0.1, 0.35].map((x) => (
            <group key={x} position={[x, 0, 0.2]}>
              <Cross spec={{ k: "mj-cup", outline: [[-0.06, 0], [0.06, 0], [0.08, 0.1], [-0.08, 0.1]], base: J.cream, px: 32, print: (p) => p.rect(-0.08, 0.06, 0.16, 0.02, "#2F6A9A") }} rotY={0} />
            </group>
          ))}
          {/* three tiles laid out, being explained */}
          <Slab y={0.005} at={[0.3, -0.15]} spec={{ k: "mj-lesson", outline: [[-0.22, -0.09], [0.22, -0.09], [0.22, 0.09], [-0.22, 0.09]], base: J.cream, px: 128, print: (p) => { for (let i = 0; i < 3; i++) tileFace(p, -0.14 + i * 0.14, -0.08, 0.12, 0.16, i * 3 + 1); } }} />
        </group>
        {/* the two of them on cushions, either side */}
        {pts.map(([shirt, hair, skin, rot], i) => (
          <group key={i} rotation={[0, rot, 0]}>
            <group position={[0, 0, -0.9]}>
              <BoxFold k="mj-cushion" w={0.6} d={0.5} h={0.14} wall={i ? J.gold : J.red} roof={shade(i ? J.gold : J.red, 0.15)} seed={242 + i} />
              <group position={[0, 0.05, 0]}>
                <Card {...personSpec(`mj-learner-${i}`, shirt, hair, skin, i === 1)} rotation={[0, i === 1 ? Math.PI : 0, 0]} />
                {i === 0 && (
                  <group position={[0.26, 0.48, 0.08]}>
                    <Rock amp={0.25} speed={1.8} axis="x">
                      <Card k="mj-point" outline={[[-0.05, 0], [0.05, 0], [0.05, 0.4], [-0.05, 0.4]]} base={shirt} px={32} rotation={[1.0, 0, -0.3]} />
                    </Rock>
                  </group>
                )}
              </group>
            </group>
          </group>
        ))}
      </Pop>
    </Hotspot>
  );
}

/** The four steps on an easel board. */
const stepsBoard: CardSpec = {
  k: "mj-steps",
  outline: [[-0.7, 0], [-0.6, 0], [-0.48, 0.7], [0.48, 0.7], [0.6, 0], [0.7, 0], [0.62, 0.7], [0.7, 0.7], [0.7, 2.1], [-0.7, 2.1], [-0.7, 0.7], [-0.62, 0.7]],
  base: J.rosewood,
  px: 512,
  print: (p) => {
    p.rect(-0.64, 0.76, 1.28, 1.28, J.cream, 0.03, { lift: 0.4 });
    p.text("NEW TO MAHJONG?", 0, 1.9, 0.09, J.red, { weight: 800 });
    ["learn", "watch", "ask", "play"].forEach((t, i) => {
      const y = 1.68 - i * 0.24;
      p.circle(-0.4, y + 0.02, 0.08, [J.felt, "#2F6A9A", J.gold, J.red][i], { lift: 0.3 });
      p.text(String(i + 1), -0.4, y, 0.08, J.cream, { weight: 800 });
      p.text(t, 0.05, y, 0.11, J.ink, { weight: 600 });
    });
  },
};

/** A four-leaf folding screen painted with mountains. */
function FoldingScreen() {
  const leaf = (i: number): CardSpec => ({
    k: `mj-screen-${i}`,
    outline: box(0.7, 2.0),
    base: J.rosewood,
    px: 256,
    print: (p) => {
      p.rect(-0.3, 0.2, 0.6, 1.65, "#EFE6D2", 0.01, { lift: 0.3 });
      p.layer([[-0.3, 0.6], [-0.1, 1.1 + (i % 2) * 0.2], [0.1, 0.8], [0.3, 1.25 - (i % 2) * 0.2], [0.3, 0.2], [-0.3, 0.2]], "#9DB5A4");
      p.layer([[-0.3, 0.3], [0.0, 0.7], [0.3, 0.45], [0.3, 0.2], [-0.3, 0.2]], "#6E8F7A");
      if (i === 1) p.circle(0.12, 1.55, 0.09, J.red);
    },
  });
  return (
    <Pop at={[-7.3, -3.6]} name="mj-screen" delay={0.06}>
      {[0, 1, 2, 3].map((i) => {
        const a = i % 2 ? -0.45 : 0.45;
        const x = -1.0 + i * 0.66;
        return (
          <group key={i} position={[x, 0, i % 2 ? 0.12 : 0]} rotation={[0, a, 0]}>
            <Card {...leaf(i)} />
          </group>
        );
      })}
    </Pop>
  );
}

/** A tea cabinet with tile cases and jars. */
function Cabinet() {
  return (
    <Pop at={[-2.2, -4.4]} name="mj-cabinet" delay={0.06} pivotZ={-0.3}>
      <BoxFold k="mj-cabinet" w={1.8} d={0.6} h={1.7} wall={J.rosewood} roof={J.rosewoodLight}
        facade={(p) => {
          p.rect(-0.82, 0.1, 0.78, 0.7, J.rosewoodLight, 0.02, { lift: 0.3 });
          p.rect(0.04, 0.1, 0.78, 0.7, J.rosewoodLight, 0.02, { lift: 0.3 });
          p.circle(-0.1, 0.45, 0.03, J.gold);
          p.circle(0.1, 0.45, 0.03, J.gold);
          for (const y of [0.92, 1.3]) {
            p.rect(-0.85, y - 0.04, 1.7, 0.04, shade(J.rosewood, -0.2));
            for (let i = 0; i < 4; i++) p.rect(-0.75 + i * 0.4, y, 0.3, 0.26, [J.red, J.felt, J.gold, "#2F6A9A"][(i + (y > 1 ? 1 : 0)) % 4], 0.03, { lift: 0.3 });
          }
        }} seed={251} />
    </Pop>
  );
}

/** A potted bamboo in a blue-and-white pot. */
function Bamboo({ at }: { at: [number, number] }) {
  const stalk = (k: string, h: number): CardSpec => ({
    k,
    outline: [[-0.04, 0], [0.04, 0], [0.04, h], [0.2, h + 0.18], [0.12, h + 0.24], [0, h + 0.1], [-0.16, h + 0.26], [-0.22, h + 0.2], [-0.04, h]],
    base: "#7FA35E",
    px: 96,
    print: (p) => { for (let y = 0.25; y < h; y += 0.3) p.rect(-0.045, y, 0.09, 0.025, "#5E8248"); },
  });
  return (
    <Pop at={at} name={`mj-bamboo-${at[0]}`} delay={0.14}>
      <Cross spec={{ k: "mj-pot", outline: [[-0.2, 0], [0.2, 0], [0.26, 0.36], [-0.26, 0.36]], base: J.cream, px: 64, print: (p) => { p.rect(-0.24, 0.24, 0.48, 0.05, "#2F6A9A"); p.circle(0, 0.14, 0.06, "#2F6A9A"); } }} rotY={0.3} />
      <group position={[0, 0.34, 0]}>
        <Sway amp={0.04} speed={0.7}>
          <Card {...stalk("mj-stalk-a", 1.4)} position={[-0.08, 0, 0]} />
          <Card {...stalk("mj-stalk-b", 1.1)} position={[0.08, 0, 0.03]} rotation={[0, 0.5, 0]} />
        </Sway>
      </group>
    </Pop>
  );
}

export function MahjongCoverWorld() {
  return (
    <>
      <Pop at={[-4.6, -5.6]} name="mj-wall-l" delay={0.02}>
        <Card {...wallSpec("mj-wall-l", 8.4, false)} />
      </Pop>
      <Pop at={[4.6, -5.6]} name="mj-wall-r" delay={0.02}>
        <Card {...wallSpec("mj-wall-r", 8.4, true)} />
      </Pop>
      <MahjongTable />
      <TeaCorner />
      <Pop at={[-1.8, 2.2]} name="mj-steps" rotY={-0.3}>
        <Card {...stepsBoard} />
      </Pop>
      <FoldingScreen />
      <Cabinet />
      <Bamboo at={[8.2, -4.4]} />
      <Bamboo at={[1.2, 2.9]} />
      <Bamboo at={[-8.2, 2.4]} />
      <OpenSign at={[6.2, 4.2]} k="mj-cv-open" board={J.cream} ink={J.red} post={J.rosewood} />
    </>
  );
}
