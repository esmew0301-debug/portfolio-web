"use client";

// Chapter covers: the first spread a visitor sees for each project. One recognisable pop-up landmark and a few
// supporting pieces, uncluttered, with a paper sign inviting them to open the chapter. Clicking any piece (or the
// sign, or the bookmark in the HTML layer) opens the full journey: the page turns and the panorama unfolds.

import { BoxFold, Card, Cross, Hotspot, Pop, type CardSpec } from "../pieces";
import { type Pt } from "../paper";
import { Birds, Flat, Sway, bushSpec, makeGround, paperPath, signSpec, torn, type Ground } from "../kit";
import { EsmeCycling, EsmeScooting, Roam, scootSpeed } from "../avatar/roles";
import { Bar } from "../journey/bicycle";
import { BLOSSOM, CloudPine, JADE, N, PearlTower, SKY, Tiananmen, WallRun, bund, cloud, lanternSpec, peaksSpec, scholarRockSpec } from "./nio-journey";
import { BOUGAINVILLEA, LA, LETTERS, Palm, Theater, agaveSpec, cypressSpec, hillsSpec } from "./eoe-journey";

/** Where the camera rests on a chapter cover (landscape screens; portrait screens keep the book's default view). */
type View = { target: [number, number, number]; dist: number; pitch: number; yaw: number };
/** How a chapter cover is framed; `portrait` (phones) centres on the landmark itself. */
export type CoverView = View & { portrait?: View };

/** The paper sign standing on every cover: it opens the chapter. */
export function OpenSign({ at, k, board, ink, post, rotY = -0.12 }: { at: [number, number]; k: string; board: string; ink: string; post: string; rotY?: number }) {
  return (
    <Hotspot id="open">
      <Flat
        at={at}
        rotY={rotY}
        delay={0.3}
        spec={signSpec(k, ["OPEN THIS CHAPTER →", "click anywhere on the scene"], { w: 3.5, h: 0.8, board, inkColor: ink, post, size: 0.24 })}
      />
    </Hotspot>
  );
}

/* ================================================================== NIO · China ===================================== */

export const NIO_COVER_VIEW: CoverView = {
  target: [0.6, 1.5, -0.6], dist: 25, pitch: 0.5, yaw: -0.05,
  portrait: { target: [3.2, 2.6, -0.6], dist: 21, pitch: 0.42, yaw: -0.08 },
};
// `summary`: where the camera closes in when the case study opens (the Pearl Tower), as on every other chapter.
export const NIO_COVER_ANCHORS: Record<string, [number, number, number]> = { open: [6.2, 1.6, 2.9], summary: [4.2, 3.0, -1.6] };

export function paintNioCover() {
  return makeGround(811, N.paper, (g: Ground) => {
    // the palace square before the gate
    torn(g, [[-8.7, -3.3], [-1.3, -3.3], [-1.2, 1.3], [-8.8, 1.4]], "#E6DCC8", { jitter: 0.05 });
    g.ctx.fillStyle = "rgba(150,130,100,0.25)";
    for (let x = -8.4; x < -1.4; x += 0.7) g.ctx.fillRect(g.gx(x), g.gz(-3.2), 1.5, g.s * 4.4);
    // the Huangpu, at the tower's feet
    torn(g, [[0.4, -0.35], [9.4, -0.75], [9.4, 0.55], [0.35, 0.95]], N.water, { jitter: 0.04 });
    for (let x = 0.8; x < 9; x += 0.9) cloud(g, x, 0.15, 0.1, "rgba(255,255,255,0.45)");
    // an imperial stone road across the spread
    paperPath(g, [[-9.6, 2.8], [-6, 2.2], [-2.5, 2.55], [0.6, 2.1], [3.6, 1.7], [6.6, 2.1], [9.6, 1.8]], 0.7, "#DCCFB6", "rgba(168,50,45,0.85)");
    // printed cloud scrolls
    for (const [x, z, r] of [[-7.2, 4.3, 0.32], [-3.4, 4.9, 0.26], [1.6, 4.4, 0.3], [5.8, 4.9, 0.26], [8.1, 3.7, 0.2]] as const)
      cloud(g, x, z, r, "rgba(168,50,45,0.3)");
  });
}

const NIO_WALL_L: [number, number, number][] = [
  [-8.6, -4.5, 0.55], [-7.2, -5.1, 0.95], [-5.7, -4.55, 0.75], [-4.1, -5.15, 1.15], [-2.5, -4.6, 0.8], [-0.8, -5.1, 0.5],
];
const NIO_WALL_R: [number, number, number][] = [
  [0.8, -4.0, 0.45], [2.2, -4.85, 0.9], [3.7, -4.25, 1.3], [5.3, -5.05, 1.6], [6.8, -4.35, 1.15], [8.6, -4.95, 0.8],
];

/** Her ride: along the stone road's centre line, from the left page's edge to just short of the sign. */
const NIO_RIDE: [number, number][] = [[-8.6, 2.63], [-6, 2.2], [-2.5, 2.55], [0.6, 2.1], [3.6, 1.7], [4.6, 1.83]];

export function NioCoverWorld() {
  return (
    <>
      {/* ink-wash peaks behind everything */}
      {[[-6.6, 4.2, 2.6], [-2.4, 3.8, 2.2], [2.4, 3.8, 2.4], [6.6, 4.2, 2.8]].map(([x, w, h], i) => (
        <Flat key={`p${i}`} at={[x, -5.75]} spec={peaksSpec(700 + i, w, h, SKY[i % 2])} />
      ))}
      {/* the Great Wall winds across the back of both pages */}
      <Hotspot id="wall">
        <WallRun path={NIO_WALL_L} k="nio-cv-wall-l" />
        <WallRun path={NIO_WALL_R} k="nio-cv-wall-r" />
      </Hotspot>
      {/* Tiananmen Gate on the left page */}
      <Tiananmen />
      {/* the Oriental Pearl Tower, the cover's focal point, on the Pudong bank */}
      <Hotspot id="tower">
        <Pop at={[4.4, -1.35]} delay={0.1}>
          <group scale={1.12}>
            <PearlTower spin />
          </group>
        </Pop>
        <Pop at={[2.3, -1.6]} pivotZ={-0.4} delay={0.16}>
          {bund("nio-cv-bund-a", 0.9, 1.15, 0)}
        </Pop>
        <Pop at={[6.9, -1.75]} pivotZ={-0.4} delay={0.18}>
          {bund("nio-cv-bund-b", 0.8, 1.0, 1)}
        </Pop>
      </Hotspot>
      {/* hanging lanterns that rock in the breeze */}
      {[[-0.9, 1.4], [1.0, 3.3], [8.3, 0.9]].map(([x, z], i) => (
        <Pop key={`l${i}`} at={[x, z]} delay={0.22 + i * 0.04}>
          <Bar k="nio-cv-lantern-post" a={[0, 0]} b={[0, 1.25]} w={0.035} color={N.deep} />
          <Bar k="nio-cv-lantern-arm" a={[0, 1.25]} b={[0.32, 1.25]} w={0.03} color={N.deep} />
          <group position={[0.3, 1.24, 0]}>
            <Sway amp={0.09} speed={1.1} phase={i * 1.7}>
              <group position={[0, -0.42, 0]}>
                <Card {...lanternSpec(`nio-cv-lantern-${i}`, 0.34)} />
              </group>
            </Sway>
          </group>
        </Pop>
      ))}
      {/* a few garden pieces, kept low and to the edges */}
      <CloudPine at={[-8.3, 2.0]} seed={2} />
      <CloudPine at={[0.9, -2.3]} seed={5} scale={0.85} />
      <Flat at={[-0.9, -2.6]} spec={bushSpec(3, BLOSSOM, 1.1)} />
      {[[-7.4, 3.6], [-4.2, 3.9], [-1.8, 4.1], [2.4, 3.6], [4.3, 4.1], [8.2, 4.4]].map(([x, z], i) => (
        <Flat key={`b${i}`} at={[x, z]} spec={i % 2 ? scholarRockSpec(i, 0.6) : bushSpec(i, JADE, 0.6)} />
      ))}
      <OpenSign at={[6.2, 2.9]} k="nio-cv-open" board={N.cream} ink={N.deep} post={N.deep} />
      {/* Esme cycles the stone road, left to right, and folds away before the sign */}
      <Roam path={NIO_RIDE} speed={0.85} name="nio-cv-esme">
        <EsmeCycling height={1.15} speed={0.85} />
      </Roam>
      <Birds count={3} seed={9} color="#5A4A42" center={[1.5, -1]} />
    </>
  );
}

/* ================================================================== Los Angeles ===================================== */

export const LA_COVER_VIEW: CoverView = {
  target: [0.2, 1.6, -0.9], dist: 25, pitch: 0.46, yaw: 0.04,
  portrait: { target: [0.4, 0.4, 0.2], dist: 44, pitch: 0.44, yaw: 0.02 },
};
// `summary`: the camera closes in on the theatre when the case study opens.
export const LA_COVER_ANCHORS: Record<string, [number, number, number]> = { open: [6.4, 1.6, 3.0], summary: [4.4, 2.6, -2.4] };

const STAR: Pt[] = Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
  const r = i % 2 ? 0.07 : 0.16;
  return [Math.cos(a) * r, Math.sin(a) * r];
});

export function paintLaCover() {
  return makeGround(812, LA.paper, (g: Ground) => {
    const { ctx, gx, gz, s } = g;
    // the theatre forecourt and its red carpet
    torn(g, [[-6.9, -1.4], [-3.1, -1.4], [-3.0, 1.8], [-7.0, 1.8]], "#EBD3C0", { jitter: 0.04 });
    for (let x = -6.8; x < -3.1; x += 0.36)
      for (let z = -1.3; z < 1.7; z += 0.36) if ((Math.round(x / 0.36) + Math.round(z / 0.36)) % 2) {
        ctx.fillStyle = "rgba(224,122,95,0.16)";
        ctx.fillRect(gx(x), gz(z), s * 0.36, s * 0.36);
      }
    torn(g, [[-5.28, -1.3], [-4.72, -1.3], [-4.72, 2.0], [-5.28, 2.0]], "#B3413A", { jitter: 0.01 });
    // the observatory's lawn and a kidney pool
    torn(g, [[1.6, -3.6], [7.6, -3.7], [8.2, -0.4], [1.2, -0.2]], "#C9D2A8", { jitter: 0.08 });
    torn(g, [[6.8, 0.5], [8.4, 0.3], [8.6, 1.0], [7.6, 1.2], [6.9, 1.0]], LA.pool, { jitter: 0.06 });
    // the boulevard, with Walk of Fame stars along the near sidewalk
    paperPath(g, [[-9.6, 2.5], [-5, 2.2], [0, 2.5], [5, 2.15], [9.6, 2.4]], 0.85, "#A79B8B", "rgba(242,196,92,0.95)");
    for (let x = -8.6; x < 8.8; x += 0.95) {
      if (Math.abs(x) < 0.3) continue;
      const z = 3.25;
      ctx.fillStyle = "#3A3530";
      ctx.fillRect(gx(x - 0.22), gz(z - 0.22), s * 0.44, s * 0.44);
      ctx.fillStyle = "#E9A6A0";
      ctx.beginPath();
      STAR.forEach(([px, pz], i) => (i ? ctx.lineTo(gx(x + px), gz(z + pz)) : ctx.moveTo(gx(x + px), gz(z + pz))));
      ctx.fill();
    }
  });
}

/** The sign: HOLLY on the left hillside, WOOD on the right, every letter its own die-cut card on scaffold legs. */
const COVER_SCALE = 1.95;
const GAP = 0.2;
function placeLetters(word: string, start: number) {
  return word.split("").reduce<{ ch: string; at: number; w: number }[]>((out, ch) => {
    const w = Math.max(...LETTERS[ch].map(([px]) => px)) * COVER_SCALE;
    const prev = out[out.length - 1];
    out.push({ ch, at: prev ? prev.at + prev.w + GAP : start, w });
    return out;
  }, []);
}
const HOLLY = placeLetters("HOLLY", -5.45);
const WOOD = placeLetters("WOOD", 0.35);

function HollywoodCover() {
  const legs = 2.15;
  return (
    <Hotspot id="sign">
      {/* Mount Lee and its neighbours behind, then the slope the letters stand on */}
      <Flat at={[-4.5, -5.75]} spec={hillsSpec(950, 8.6, 4.3, "#D7B67D")} />
      <Flat at={[4.5, -5.75]} spec={hillsSpec(951, 8.6, 3.9, "#D9BE8C")} />
      {[...HOLLY, ...WOOD].map(({ ch, at, w }, i) => (
        <Pop key={i} at={[at + w / 2, -5.3]} delay={0.25 + i * 0.06}>
          <Bar k="la-cv-leg" a={[-w * 0.25, 0]} b={[-w * 0.25, legs + 0.05]} w={0.035} color="#8E877C" />
          <Bar k="la-cv-leg" a={[w * 0.25, 0]} b={[w * 0.25, legs + 0.05]} w={0.035} color="#8E877C" />
          <Bar k="la-cv-brace" a={[-w * 0.25, legs - 0.6]} b={[w * 0.25, legs]} w={0.025} color="#8E877C" />
          <group position={[-w / 2, legs, 0.03]} scale={COVER_SCALE}>
            <Card k={`la-letter-${ch}`} outline={LETTERS[ch]} base="#FBF8F1" px={256} />
          </group>
        </Pop>
      ))}
      <Flat at={[-4.5, -4.85]} spec={hillsSpec(952, 8.5, 2.35, "#CBA772")} />
      <Flat at={[4.5, -4.85]} spec={hillsSpec(953, 8.5, 2.2, "#C29F6C")} />
    </Hotspot>
  );
}

/** A small Griffith-style observatory: a white deco hall with a green copper dome and two little ones. */
function domeSpec(k: string, r: number): CardSpec {
  return {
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
  };
}

function ObservatoryCover() {
  return (
    <Hotspot id="observatory">
      <Pop at={[4.6, -2.3]} pivotZ={-0.6} delay={0.1}>
        <BoxFold
          k="la-cv-obs"
          w={2.1}
          d={1.2}
          h={1.2}
          wall="#F4F0E6"
          roof="#E2DACB"
          facade={(p) => {
            p.rect(-1.05, 0, 2.1, 0.12, "#D9CFBE");
            for (let i = 0; i < 7; i++) p.rect(-0.8 + i * 0.27, 0.15, 0.08, 0.88, "#E4DCCB", 0.01, { lift: 0.3 });
            p.rect(-0.2, 0.12, 0.4, 0.62, "#3F5560", 0.02, { lift: 0.4 });
            p.rect(-1.05, 1.08, 2.1, 0.08, "#D9CFBE");
          }}
          seed={131}
        />
        <group position={[0, 1.32, 0]}>
          <Cross spec={domeSpec("la-cv-dome", 0.66)} rotY={0} />
        </group>
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * 1.5, 0, 0]}>
            <BoxFold k="la-cv-wing" w={0.85} d={0.9} h={0.9} wall="#F4F0E6" roof="#E2DACB" facade={(p) => p.rect(-0.12, 0.1, 0.24, 0.52, "#B9C1BF", 0.02, { lift: 0.3 })} seed={132} />
            <group position={[0, 1.02, 0]}>
              <Cross spec={domeSpec("la-cv-dome-s", 0.32)} rotY={0} />
            </group>
          </group>
        ))}
      </Pop>
    </Hotspot>
  );
}

/** A palm whose crown rocks in the breeze. */
function BreezyPalm({ at, seed, h }: { at: [number, number]; seed: number; h: number }) {
  return <Palm at={at} seed={seed} h={h} breeze />;
}

/** Her ride: the boulevard's centre line, from the left page's edge to just short of the sign. */
const LA_RIDE: [number, number][] = [[-8.2, 2.47], [-5, 2.2], [0, 2.5], [4.6, 2.18]];

export function LaCoverWorld() {
  return (
    <>
      <HollywoodCover />
      <Theater overview={false} />
      <ObservatoryCover />
      {/* palms line the boulevard, kept clear of the sign */}
      <BreezyPalm at={[-8.0, 0.9]} seed={3} h={2.5} />
      <BreezyPalm at={[-1.5, 0.6]} seed={4} h={2.3} />
      <BreezyPalm at={[1.3, 0.9]} seed={6} h={2.5} />
      <BreezyPalm at={[7.8, -0.6]} seed={7} h={2.7} />
      <Flat at={[-8.2, -2.6]} spec={cypressSpec(1)} />
      <Flat at={[2.0, -2.9]} spec={cypressSpec(2)} />
      <Flat at={[7.5, -2.9]} spec={cypressSpec(0)} />
      {[[-7.8, 4.2], [-4.6, 4.4], [-2.0, 4.0], [1.8, 4.3], [3.9, 4.0]].map(([x, z], i) => (
        <Flat key={`g${i}`} at={[x, z]} spec={i % 2 ? bushSpec(i, BOUGAINVILLEA, 0.75) : agaveSpec(i)} />
      ))}
      <OpenSign at={[6.4, 3.0]} k="la-cv-open" board={LA.stucco} ink={LA.ink} post="#6B5A4E" />
      {/* Esme kicks a scooter down the boulevard, left to right */}
      <Roam path={LA_RIDE} speed={scootSpeed(1.2)} name="la-cv-esme">
        <EsmeScooting height={1.2} />
      </Roam>
      <Birds count={3} seed={14} color="#5A4A42" center={[0, -2]} />
    </>
  );
}
