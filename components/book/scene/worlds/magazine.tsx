"use client";

// Magazine Website: a local editorial office opening onto its street. On the right page, the focal piece: a giant
// open magazine standing on its display, one page turning back and forth, with stacks of issues around it and the
// editor's desk (typewriter, lamp, proofs pinned on a board). On the left page, the small local businesses the
// magazine features: a café, a bookshop and a florist, with a newsstand of issues and a SUBMIT mailbox, the path
// a business takes to be featured.

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { BoxFold, Card, Cross, Hotspot, Pop, type CardSpec } from "../pieces";
import { shade, type Painter } from "../paper";
import { Sway, makeGround, prefersReduced, type Ground } from "../kit";
import { Bar } from "../journey/bicycle";
import { OpenSign, type CoverView } from "./previews";
import { EsmeReading } from "../avatar/roles";
import { Bob, Rock, Slab, ellipse, fillPoly, strokeLine, inkRect } from "./craft";

const M = {
  paper: "#F1EBDF",
  news: "#FBF7EE",
  navy: "#3F6F8C",
  navyDark: "#2C4F66",
  coral: "#D9573F",
  mustard: "#E1B54F",
  sage: "#8FA88A",
  ink: "#24272A",
  grey: "#9AA0A4",
  pavement: "#D9D2C4",
  wood: "#A8744C",
  woodDark: "#6E4A33",
};

export const MAGAZINE_VIEW: CoverView = {
  target: [0.8, 1.5, -0.9], dist: 24, pitch: 0.46, yaw: 0.0,
  portrait: { target: [4.0, 1.8, -1.4], dist: 20, pitch: 0.42, yaw: -0.04 },
};
export const MAGAZINE_ANCHORS: Record<string, [number, number, number]> = { open: [6.0, 1.6, 4.1], summary: [4.0, 2.4, -2.2] };

export function paintMagazine() {
  return makeGround(1601, M.paper, (g: Ground) => {
    const { ctx, gx, gz, s } = g;
    // left page: a street of pavement slabs with a kerb and a strip of road along the front
    for (let x = -9; x < 0; x += 0.8)
      for (let z = -6; z < 2.4; z += 0.8) {
        ctx.fillStyle = (Math.round(x / 0.8) + Math.round(z / 0.8)) % 2 ? M.pavement : shade(M.pavement, -0.04);
        ctx.fillRect(gx(x) + 1, gz(z) + 1, 0.8 * s - 2, 0.8 * s - 2);
      }
    fillPoly(g, [[-9, 2.4], [0, 2.4], [0, 2.55], [-9, 2.55]], "#BDB4A4");
    fillPoly(g, [[-9, 2.55], [0, 2.55], [0, 6], [-9, 6]], "#8C8A86", 0.85);
    strokeLine(g, [[-9, 4.3], [-0.2, 4.3]], "#F4F1EA", 0.06, [0.5, 0.5]);
    // a zebra crossing toward the office
    for (let i = 0; i < 6; i++) fillPoly(g, [[-2.4, 2.75 + i * 0.5], [-0.9, 2.75 + i * 0.5], [-0.9, 2.98 + i * 0.5], [-2.4, 2.98 + i * 0.5]], "#F4F1EA", 0.9);
    // right page: the office's wooden floor and a rug under the display
    for (let x = 0; x < 9; x += 0.5) {
      ctx.fillStyle = (Math.round(x / 0.5) % 2) ? "#D9BE98" : "#D2B48B";
      ctx.fillRect(gx(x), gz(-6), 0.5 * s - 1, 12 * s);
    }
    fillPoly(g, [[1.6, -3.4], [6.6, -3.4], [6.6, -0.4], [1.6, -0.4]], M.navy, 0.85);
    strokeLine(g, [[1.8, -3.2], [6.4, -3.2], [6.4, -0.6], [1.8, -0.6], [1.8, -3.2]], M.mustard, 0.04);
    // scattered printed pages on the floor
    for (const [x, z, r] of [[7.2, 2.2, 0.3], [2.2, 3.6, -0.2], [7.8, 4.6, 0.5]] as const) {
      ctx.save();
      ctx.translate(gx(x), gz(z));
      ctx.rotate(r);
      ctx.fillStyle = M.news;
      ctx.fillRect(-0.3 * s, -0.4 * s, 0.6 * s, 0.8 * s);
      ctx.fillStyle = "rgba(36,39,42,0.35)";
      for (let i = 0; i < 6; i++) ctx.fillRect(-0.24 * s, (-0.3 + i * 0.1) * s, 0.48 * s, 0.03 * s);
      ctx.restore();
    }
  });
}

/* ------------------------------------------------------------------ magazine pages ---------------------------------- */

/** A printed magazine page: masthead or headline, a photo block, columns of type. */
function pagePrint(w: number, h: number, variant: number) {
  return (p: Painter) => {
    const x0 = variant % 2 ? 0 : -w;
    const L = x0 + 0.12, R = x0 + w - 0.12;
    if (variant === 0) {
      p.text("LOCAL", (L + R) / 2, h - 0.32, 0.26, M.ink, { weight: 800, spacing: 0.02 });
      p.text("STORIES", (L + R) / 2, h - 0.6, 0.26, M.coral, { weight: 800, spacing: 0.02 });
      p.rect(L, h * 0.3, R - L, h * 0.36, M.sage, 0.02, { lift: 0.3 });
      p.layer([[L + 0.1, h * 0.3], [L + 0.5, h * 0.52], [L + 0.8, h * 0.4], [R - 0.2, h * 0.6], [R, h * 0.3]], "#6E8A66");
      p.circle(R - 0.3, h * 0.58, 0.12, M.mustard);
      for (let i = 0; i < 5; i++) p.rect(L, h * 0.08 + i * 0.08, (R - L) * (i === 4 ? 0.6 : 1), 0.03, "#9AA0A4");
    } else if (variant === 1) {
      p.text("ARCHIVE", L + 0.5, h - 0.3, 0.14, M.navy, { weight: 800, align: "left" });
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < 2; c++) {
          const cx = L + c * ((R - L) / 2) + 0.05, cy = h - 0.62 - r * 0.85;
          p.rect(cx, cy - 0.6, (R - L) / 2 - 0.1, 0.62, [M.coral, M.navy, M.mustard, M.sage][r * 2 + c], 0.02, { lift: 0.3 });
          p.rect(cx + 0.06, cy - 0.18, (R - L) / 2 - 0.22, 0.08, M.news);
        }
      for (let i = 0; i < 3; i++) p.rect(L, 0.14 + i * 0.08, R - L, 0.03, "#9AA0A4");
    } else {
      p.text("FEATURED", (L + R) / 2, h - 0.3, 0.13, M.coral, { weight: 800, spacing: 0.01 });
      p.text("the corner café", (L + R) / 2, h - 0.5, 0.11, M.ink, { weight: 600 });
      p.rect(L, h * 0.38, R - L, h * 0.3, "#C99A6E", 0.02, { lift: 0.3 });
      for (let c = 0; c < 2; c++) for (let i = 0; i < 6; i++) p.rect(L + c * (R - L) / 2, 0.14 + i * 0.08, (R - L) / 2 - 0.08, 0.03, "#9AA0A4");
    }
  };
}

/** The turning page: hinged at the spine, sweeping from the right page to the left and back. */
function TurningPage({ w, h }: { w: number; h: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current) return;
    if (prefersReduced()) {
      g.current.rotation.y = -0.42;
      return;
    }
    // hold on each side, then turn: a smooth ping-pong
    const t = (state.clock.elapsedTime * 0.22) % 2;
    const u = t < 1 ? t : 2 - t;
    const k = Math.min(1, Math.max(0, (u - 0.2) / 0.6));
    const e = k * k * (3 - 2 * k);
    g.current.rotation.y = -0.42 - (Math.PI - 0.84) * e;
  });
  return (
    <group ref={g} position={[0, 0, 0.03]}>
      <Card k="mag-turning" outline={[[0, 0], [w, 0], [w, h], [0, h]]} base={M.news} px={512} backPrint print={pagePrint(w, h, 3)} thickness={0.012} />
    </group>
  );
}

function BigMagazine() {
  const w = 1.9, h = 2.5;
  return (
    <Hotspot id="magazine">
      <Pop at={[4.1, -2.0]} name="mag-display" focal delay={0.08} pivotZ={-0.6}>
        {/* the display stand: a low plinth and a slanted back */}
        <BoxFold k="mag-plinth" w={4.6} d={1.1} h={0.5} wall={M.navyDark} roof={M.navy}
          facade={(p) => { p.rect(-2.3, 0.4, 4.6, 0.06, M.mustard); p.text("THE MAGAZINE · EVERY ISSUE", 0, 0.2, 0.12, M.news, { weight: 700, spacing: 0.02 }); }} seed={161} />
        <group position={[0, 0.5, -0.1]}>
          {/* the cover-side spread: left page and right page in a shallow V, a turning page between */}
          <group rotation={[-0.08, 0, 0]}>
            <group rotation={[0, 0.42, 0]}>
              <Card k="mag-left" outline={[[-w, 0], [0, 0], [0, h], [-w, h]]} base={M.news} px={768} print={pagePrint(w, h, 0)} />
            </group>
            <group rotation={[0, -0.42, 0]}>
              <Card k="mag-right" outline={[[0, 0], [w, 0], [w, h], [0, h]]} base={M.news} px={768} print={pagePrint(w, h, 1)} />
            </group>
            <TurningPage w={w} h={h} />
            <Bar k="mag-spine" a={[0, 0.02]} b={[0, h]} w={0.06} color={M.coral} z={-0.02} />
          </group>
        </group>
        {/* stacks of back issues either side */}
        {[-2.0, 2.0].map((x, si) => (
          <group key={x} position={[x, 0.5, 0.15]}>
            {Array.from({ length: 6 }, (_, i) => (
              <group key={i} position={[(i % 2) * 0.04 - 0.02, i * 0.07, 0]} rotation={[0, (i % 3 - 1) * 0.08, 0]}>
                <BoxFold k={`mag-issue-${(i + si) % 4}`} w={0.62} d={0.46} h={0.06} wall={[M.coral, M.navy, M.mustard, M.sage][(i + si) % 4]} roof={M.news} seed={170 + i} />
              </group>
            ))}
          </group>
        ))}
      </Pop>
    </Hotspot>
  );
}

/* ------------------------------------------------------------------ the editor's desk ---------------------------------- */

function Desk() {
  return (
    <Hotspot id="desk">
      <Pop at={[6.4, 1.4]} name="mag-desk" delay={0.12} pivotZ={-0.5}>
        <BoxFold k="mag-desk" w={2.4} d={1.0} h={0.85} wall={M.wood} roof={shade(M.wood, 0.12)}
          facade={(p) => { p.rect(-1.1, 0.1, 0.8, 0.65, shade(M.wood, -0.1), 0.02, { lift: 0.3 }); p.rect(0.3, 0.1, 0.8, 0.65, shade(M.wood, -0.1), 0.02, { lift: 0.3 }); }} seed={181} />
        <group position={[0, 0.85, 0]}>
          {/* a typewriter with a sheet in it */}
          <group position={[-0.35, 0, 0.1]}>
            <BoxFold k="mag-typewriter" w={0.7} d={0.5} h={0.2} wall={M.navyDark} roof={M.navy} facade={(p) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) p.circle(-0.27 + j * 0.09, 0.04 + i * 0.05, 0.02, M.news); }} seed={182} />
            <group position={[0, 0.18, -0.12]}>
              <Bob amp={0.04} speed={1.6}>
                <Card k="mag-sheet" outline={[[-0.24, 0], [0.24, 0], [0.24, 0.5], [-0.24, 0.5]]} base={M.news} px={128} print={(p) => { for (let i = 0; i < 5; i++) p.rect(-0.18, 0.1 + i * 0.07, 0.36, 0.02, "#9AA0A4"); }} thickness={0.01} />
              </Bob>
            </group>
          </group>
          {/* an angled lamp */}
          <group position={[0.8, 0, -0.2]}>
            <Bar k="mag-lamp-a" a={[0, 0.02]} b={[0.14, 0.5]} w={0.03} color={M.ink} />
            <Bar k="mag-lamp-b" a={[0.14, 0.5]} b={[-0.12, 0.78]} w={0.03} color={M.ink} />
            <Card k="mag-lamp-shade" outline={[[-0.34, 0.62], [-0.08, 0.86], [-0.02, 0.8], [-0.2, 0.56]]} base={M.coral} px={64} />
            <Slab y={0.01} spec={{ k: "mag-lamp-foot", outline: ellipse(0.12, 0.08), base: M.ink, px: 32 }} />
          </group>
          {/* proofs and a coffee */}
          <Slab y={0.005} at={[0.45, 0.2]} spec={{ k: "mag-proofs", outline: [[-0.25, -0.18], [0.25, -0.18], [0.25, 0.18], [-0.25, 0.18]], base: M.news, px: 96, print: (p) => { p.rect(-0.2, -0.02, 0.18, 0.14, M.sage); for (let i = 0; i < 3; i++) p.rect(0.02, 0.1 - i * 0.06, 0.18, 0.02, "#9AA0A4"); } }} />
          <group position={[0.95, 0, 0.25]}>
            <Cross spec={{ k: "mag-cup", outline: [[-0.06, 0], [0.06, 0], [0.07, 0.12], [-0.07, 0.12]], base: M.news, px: 32 }} rotY={0} />
          </group>
        </group>
        {/* the pin board of proofs behind the desk */}
        <group position={[0, 0.85, -0.48]}>
          <Bar k="mag-board-leg" a={[-1.0, -0.83]} b={[-1.0, 1.2]} w={0.05} color={M.woodDark} />
          <Bar k="mag-board-leg" a={[1.0, -0.83]} b={[1.0, 1.2]} w={0.05} color={M.woodDark} />
          <Card k="mag-board" outline={[[-1.1, 0.25], [1.1, 0.25], [1.1, 1.35], [-1.1, 1.35]]} base="#C9A77E" px={384} position={[0, 0, 0.03]}
            print={(p) => {
              const cols = [M.coral, M.navy, M.mustard, M.sage, M.news, M.coral];
              for (let i = 0; i < 6; i++) {
                const x = -0.85 + (i % 3) * 0.6, y = 0.42 + Math.floor(i / 3) * 0.45;
                p.rect(x, y, 0.42, 0.36, M.news, 0.01, { lift: 0.4 });
                p.rect(x + 0.04, y + 0.16, 0.34, 0.16, cols[i], 0.01);
                p.circle(x + 0.21, y + 0.34, 0.025, M.coral);
              }
            }} />
        </group>
        {/* the editor's chair */}
        <group position={[0, 0, 0.9]}>
          <Card k="mag-chair-back" outline={[[-0.3, 0], [-0.24, 0], [-0.24, 0.45], [0.24, 0.45], [0.24, 0], [0.3, 0], [0.3, 1.0], [-0.3, 1.0]]} base={M.coral} px={128} position={[0, 0, 0.26]} />
          <Slab y={0.46} spec={{ k: "mag-chair-seat", outline: [[-0.3, -0.26], [0.3, -0.26], [0.3, 0.26], [-0.3, 0.26]], base: M.coral, px: 64 }} />
          {[-0.26, 0.26].map((x) => (
            <Bar key={x} k="mag-chair-leg" a={[x, 0.02]} b={[x, 0.46]} w={0.04} color={M.ink} z={-0.22} />
          ))}
        </group>
      </Pop>
    </Hotspot>
  );
}

/* ------------------------------------------------------------------ the street (left page) ----------------------------- */

type Shop = { name: string; wall: string; awning: string; goods: (p: Painter, w: number) => void };
const SHOPS: Shop[] = [
  {
    name: "CAFÉ", wall: "#E9D3B4", awning: M.coral,
    goods: (p) => { for (let i = 0; i < 3; i++) p.circle(-0.3 + i * 0.3, 0.75, 0.08, "#8C5A3A", { lift: 0.3 }); p.rect(-0.45, 0.62, 0.9, 0.04, M.woodDark); },
  },
  {
    name: "BOOKS", wall: "#CFDAE0", awning: M.navy,
    goods: (p) => { for (let i = 0; i < 9; i++) p.rect(-0.42 + i * 0.095, 0.6, 0.07, 0.22 + (i % 3) * 0.04, [M.coral, M.mustard, M.sage, M.navyDark][i % 4], 0.01); },
  },
  {
    name: "FLOWERS", wall: "#E8D9DA", awning: M.sage,
    goods: (p) => { for (let i = 0; i < 5; i++) { p.rect(-0.38 + i * 0.19, 0.58, 0.12, 0.14, M.woodDark, 0.02); p.circle(-0.32 + i * 0.19, 0.8, 0.08, [M.coral, M.mustard, "#E8A3B6", M.coral, "#C9B6D6"][i], { lift: 0.3 }); } },
  },
];

function Storefront({ shop, at, i }: { shop: Shop; at: [number, number]; i: number }) {
  const w = 2.3, h = 2.0;
  return (
    <Pop at={at} name={`mag-shop-${i}`} delay={0.04 + i * 0.03} pivotZ={-0.45}>
      <BoxFold k={`mag-shop-${i}`} w={w} d={0.9} h={h} wall={shop.wall} roof={shade(shop.wall, -0.08)}
        facade={(p) => {
          // the shop window, door and fascia
          p.rect(-w / 2 + 0.12, 0.3, 1.3, 1.1, "#B9D0D8", 0.02, { lift: 0.4 });
          shop.goods(p, w);
          p.rect(0.55, 0, 0.5, 1.4, shade(shop.wall, -0.35), 0.02, { lift: 0.4 });
          p.circle(0.65, 0.7, 0.03, M.mustard);
          p.rect(-w / 2, 1.5, w, 0.42, shop.awning, 0.02, { lift: 0.3 });
          p.text(shop.name, 0, 1.68, 0.2, M.news, { weight: 800, spacing: 0.02 });
        }} seed={190 + i} />
      {/* a striped awning tilted over the window */}
      <group position={[-0.3, 1.45, 0.45]} rotation={[0.9, 0, 0]}>
        <Card k={`mag-awning-${i}`} outline={[[-0.8, 0], [0.8, 0], [0.8, 0.5], [-0.8, 0.5]]} base={shop.awning} px={128}
          print={(p) => { for (let j = 0; j < 8; j += 2) p.rect(-0.8 + j * 0.2, 0, 0.2, 0.5, M.news); }} />
      </group>
      {/* a hanging FEATURED tag, swinging */}
      <group position={[0.8, 1.42, 0.5]}>
        <Sway amp={0.12} speed={1.2} phase={i * 1.5}>
          <Bar k="mag-tag-string" a={[0, -0.16]} b={[0, 0]} w={0.012} color={M.ink} t={0.008} />
          <Card k="mag-featured" outline={[[-0.28, -0.42], [0.28, -0.42], [0.28, -0.16], [-0.28, -0.16]]} base={M.mustard} px={128} print={(p) => p.text("FEATURED", 0, -0.29, 0.07, M.ink, { weight: 800 })} />
        </Sway>
      </group>
    </Pop>
  );
}

/** A newsstand: a rack of issues whose covers flap in the breeze. */
function Newsstand() {
  return (
    <Pop at={[-6.6, 1.3]} name="mag-newsstand" delay={0.1}>
      <Card k="mag-rack" outline={[[-0.9, 0], [-0.82, 0], [-0.82, 0.3], [0.82, 0.3], [0.82, 0], [0.9, 0], [0.9, 1.5], [-0.9, 1.5]]} base={M.navyDark} px={256} position={[0, 0, -0.1]}
        print={(p) => p.text("NEWS", 0, 1.38, 0.09, M.news, { weight: 800, spacing: 0.02 })} />
      {[0, 1].map((row) =>
        [0, 1, 2].map((c) => (
          <group key={`${row}${c}`} position={[-0.56 + c * 0.56, 0.36 + row * 0.5, 0.0]} rotation={[-0.2, 0, 0]}>
            <Card k={`mag-cover-${(row * 3 + c) % 4}`} outline={[[-0.22, 0], [0.22, 0], [0.22, 0.42], [-0.22, 0.42]]} base={[M.coral, M.navy, M.mustard, M.sage][(row * 3 + c) % 4]} px={128}
              print={(p) => { p.rect(-0.18, 0.3, 0.36, 0.08, M.news); p.rect(-0.16, 0.06, 0.32, 0.2, shade([M.coral, M.navy, M.mustard, M.sage][(row * 3 + c) % 4], 0.3), 0.01); }} thickness={0.015} />
            <group position={[0.22, 0, 0.02]}>
              <Rock amp={0.35} speed={1.4 + c * 0.3} phase={row + c} axis="y">
                <Card k="mag-flap" outline={[[-0.44, 0], [0, 0], [0, 0.42], [-0.44, 0.42]]} base={M.news} px={64} thickness={0.008} position={[0, 0, 0]} />
              </Rock>
            </group>
          </group>
        )),
      )}
    </Pop>
  );
}

/** The SUBMIT mailbox: where a business starts the path to being featured; letters drop in. */
function Mailbox() {
  return (
    <Hotspot id="submit">
      <Pop at={[-1.7, 1.2]} name="mag-mailbox" delay={0.14}>
        <Cross spec={{ k: "mag-mail-post", outline: [[-0.05, 0], [0.05, 0], [0.05, 0.7], [-0.05, 0.7]], base: M.ink, px: 32 }} />
        <group position={[0, 0.7, 0]}>
          <BoxFold k="mag-mailbox" w={0.6} d={0.5} h={0.5} gable={0.18} wall={M.coral} roof={shade(M.coral, -0.15)}
            facade={(p) => { p.rect(-0.2, 0.32, 0.4, 0.05, M.ink, 0.01); p.text("SUBMIT", 0, 0.16, 0.08, M.news, { weight: 800 }); }} seed={201} />
          {[0, 1].map((i) => (
            <group key={i} position={[(i - 0.5) * 0.15, 0.7, 0.2]}>
              <Bob amp={0.35} speed={1.1} phase={i * 3}>
                <Card k="mag-letter" outline={[[-0.14, 0], [0.14, 0], [0.14, 0.18], [-0.14, 0.18]]} base={M.news} px={64} print={(p) => p.line([[-0.14, 0.18], [0, 0.08], [0.14, 0.18]], M.grey, 0.01)} thickness={0.01} />
              </Bob>
            </group>
          ))}
        </group>
      </Pop>
    </Hotspot>
  );
}

/** A street lamp with a banner. */
const streetLamp: CardSpec = {
  k: "mag-streetlamp",
  outline: [[-0.04, 0], [0.04, 0], [0.04, 2.3], [0.16, 2.36], [0.16, 2.6], [-0.16, 2.6], [-0.16, 2.36], [-0.04, 2.3]],
  base: M.ink,
  px: 128,
  print: (p) => p.rect(-0.12, 2.4, 0.24, 0.16, "#FFE6A3", 0.02),
};

export function MagazineCoverWorld() {
  return (
    <>
      <BigMagazine />
      <Desk />
      {/* a magazine rack on the office wall side, and piles of issues on the floor */}
      <Pop at={[1.5, 0.8]} name="mag-floor-stack" delay={0.12}>
        {Array.from({ length: 8 }, (_, i) => (
          <group key={i} position={[(i % 2) * 0.05, i * 0.07, 0]} rotation={[0, (i % 3 - 1) * 0.12, 0]}>
            <BoxFold k={`mag-issue-${i % 4}`} w={0.62} d={0.46} h={0.06} wall={[M.coral, M.navy, M.mustard, M.sage][i % 4]} roof={M.news} seed={210 + i} />
          </group>
        ))}
      </Pop>
      <Pop at={[8.0, -2.8]} name="mag-shelf" delay={0.06} pivotZ={-0.3}>
        <Card k="mag-shelf" outline={[[-0.6, 0], [0.6, 0], [0.6, 2.4], [-0.6, 2.4]]} base={M.woodDark} px={256}
          print={(p) => { for (let r = 0; r < 4; r++) { inkRect(p, -0.55, 0.1 + r * 0.58, 1.1, 0.04, M.wood); for (let i = 0; i < 5; i++) p.rect(-0.5 + i * 0.2, 0.14 + r * 0.58, 0.14, 0.4, [M.coral, M.navy, M.mustard, M.sage, M.news][(i + r) % 5], 0.01, { lift: 0.3 }); } }} />
      </Pop>
      {SHOPS.map((s, i) => (
        <Storefront key={s.name} shop={s} at={[-7.4 + i * 2.6, -4.4]} i={i} />
      ))}
      <Newsstand />
      <Mailbox />
      {/* Esme at the bookshop's door, reading a book she's just picked up; turned so its pages show */}
      <Pop at={[-3.7, -3.1]} name="mag-esme" delay={0.14}>
        <group rotation={[0, 0.8, 0]}>
          <EsmeReading height={1.45} />
        </group>
      </Pop>
      {[-8.4, -4.2].map((x) => (
        <Pop key={x} at={[x, 2.1]} name={`mag-lamp-${x}`}>
          <Card {...streetLamp} />
        </Pop>
      ))}
      {/* café tables on the pavement */}
      <Pop at={[-4.0, -1.6]} name="mag-cafe-table" delay={0.16}>
        <Cross spec={{ k: "mag-ct-leg", outline: [[-0.25, 0], [0.25, 0], [0.04, 0.08], [0.04, 0.7], [-0.04, 0.7], [-0.04, 0.08]], base: M.ink, px: 64 }} />
        <Slab y={0.7} spec={{ k: "mag-ct-top", outline: ellipse(0.42, 0.42, 0, 0, 20), base: M.news, px: 64, print: (p) => p.circle(0.1, 0.05, 0.08, "#8C5A3A") }} />
        <group position={[0, 0.7, 0]}>
          <Card k="mag-open-issue" outline={[[-0.2, 0], [0.2, 0], [0.2, 0.26], [-0.2, 0.26]]} base={M.news} px={64} rotation={[-1.2, 0, 0]} thickness={0.01} position={[-0.1, 0.01, 0.1]} />
        </group>
      </Pop>
      <OpenSign at={[6.0, 4.1]} k="mag-cv-open" board={M.news} ink={M.navyDark} post={M.ink} />
    </>
  );
}
