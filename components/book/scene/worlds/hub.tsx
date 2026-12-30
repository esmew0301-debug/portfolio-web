"use client";

// Contents spread: one small paper town where each portfolio section is a landmark. A winding path links them, from
// the house (About) past the workshop (how the cases are told) across the gutter to the project city, the office
// (Experience) and the mailbox (Contact).

import { useMemo } from "react";
import { Card, Hotspot, Pop, BoxFold } from "../pieces";
import { EsmeWithCat } from "../avatar/stroll";
import { shade, type Pt } from "../paper";
import {
  Birds, Flat, MEADOW, MOSS, Pine, SAGE, Tree, bushSpec, fenceSpec, flowerSpec, folios, hillSpec, lampSpec, makeGround,
  paperPath, rockSpec, scatter, signSpec, torn, declutter, onPanel, type Footprint, type Keepout,
} from "../kit";

export const HUB_PATH: Pt[] = [
  [-9.6, 4.8], [-7.6, 3.4], [-5.4, 2.2], [-3.2, 1.2], [-3.4, -1.2], [-2.4, -2.1], [-0.4, -1.2], [1.6, -0.8], [3.4, -0.7],
  [5.3, -0.7], [5.6, 1.9], [4.9, 3.0], [4.4, 4.6], [5.2, 6.4],
];

const L = {
  about: { x: -5.6, z: 0.4 },
  thinking: { x: -4.4, z: -3.4 },
  projects: { x: 3.3, z: -2.7 },
  experience: { x: 7.1, z: 0.5 },
  contact: { x: 3.7, z: 3.3 },
};

/** Where each landmark's label floats, and where the camera looks when it is opened. */
export const HUB_ANCHORS: Record<string, [number, number, number]> = {
  about: [L.about.x, 3.3, L.about.z],
  thinking: [L.thinking.x, 3.2, L.thinking.z],
  projects: [L.projects.x, 4.3, L.projects.z],
  experience: [L.experience.x, 3.9, L.experience.z],
  contact: [L.contact.x, 2.2, L.contact.z],
};

export function paintHub() {
  return makeGround(31, "#EEE6D6", (g) => {
    // meadows: torn green regions, lighter near the house, deeper behind the city
    torn(g, [[-9.4, -6.2], [-1.6, -6.2], [-1.2, -4.4], [-2.6, -3.0], [-6.5, -1.6], [-9.4, -1.2]], "#C3C7A4");
    torn(g, [[-9.4, 0.2], [-6.9, -0.8], [-3.6, -0.2], [-2.8, 2.6], [-5.2, 4.2], [-9.4, 4.4]], "#B4BC95");
    torn(g, [[1.2, -6.2], [9.4, -6.2], [9.4, -3.0], [6.6, -1.8], [1.0, -4.4]], "#BFC4A0");
    torn(g, [[6.2, 1.8], [9.4, 1.4], [9.4, 6.2], [6.4, 6.2], [5.6, 4.6]], "#C3C7A4");
    torn(g, [[-2.2, 3.0], [1.6, 2.4], [2.6, 4.4], [1.2, 6.2], [-3.6, 6.2]], "#C8CBAA");
    // plazas under the city and the office
    torn(g, [[1.1, -4.3], [5.6, -4.1], [5.9, -1.5], [1.3, -1.3]], "#DCCFB4");
    torn(g, [[6.1, -0.7], [8.3, -0.6], [8.2, 1.6], [6.0, 1.5]], "#D7CBB1");
    // the path
    paperPath(g, HUB_PATH, 0.78, "#D7C29F", "rgba(140,112,78,0.55)");
    // printed grass ticks and tiny flowers
    const { ctx, gx, gz, s, rand } = g;
    for (let i = 0; i < 900; i++) {
      const x = -9 + rand() * 18, z = -6 + rand() * 12;
      ctx.strokeStyle = `rgba(92,108,74,${0.18 + rand() * 0.2})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx(x), gz(z));
      ctx.lineTo(gx(x) + (rand() - 0.5) * s * 0.05, gz(z) - s * 0.07);
      ctx.stroke();
    }
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = ["#D49A7E", "#F2E7C9", "#C9A65E"][i % 3];
      ctx.beginPath();
      ctx.arc(gx(-9 + rand() * 18), gz(-6 + rand() * 12), s * 0.025, 0, Math.PI * 2);
      ctx.fill();
    }
    folios(g, "i", "ii");
  });
}

/* ------------------------------------------------------------------ landmarks --------------------------------------- */

function House() {
  const facade = (p: import("../paper").Painter) => {
    // clapboard bands, a round attic window, two lit windows, a door with a fanlight
    for (let y = 0.15; y < 1.3; y += 0.16) p.line([[-1.05, y], [1.05, y]], "rgba(128,107,83,0.35)", 0.012);
    p.circle(0, 1.62, 0.16, "#806B53");
    p.circle(0, 1.62, 0.11, "#F2CF7A", { lift: 0.4 });
    for (const x of [-0.62, 0.62]) {
      p.rect(x - 0.25, 0.55, 0.5, 0.48, "#806B53", 0.03);
      p.rect(x - 0.2, 0.6, 0.4, 0.38, "#F2CF7A", 0.02, { lift: 0.4 });
      p.line([[x, 0.6], [x, 0.98]], "#806B53", 0.03);
      p.line([[x - 0.2, 0.79], [x + 0.2, 0.79]], "#806B53", 0.03);
      p.rect(x - 0.3, 0.45, 0.6, 0.1, "#8A9A78", 0.02);
      for (let i = 0; i < 4; i++) p.circle(x - 0.22 + i * 0.15, 0.56, 0.045, i % 2 ? "#BD8065" : "#E9C46A", { lift: 0.4 });
    }
    p.layer((c) => {
      c.moveTo(p.X(-0.22), p.Y(0));
      c.lineTo(p.X(-0.22), p.Y(0.62));
      c.arc(p.X(0), p.Y(0.62), 0.22 * p.k, Math.PI, 0);
      c.lineTo(p.X(0.22), p.Y(0));
      c.closePath();
    }, "#9B5B45");
    p.circle(0.12, 0.33, 0.025, "#E9C46A");
  };
  return (
    <Hotspot id="about">
      <Pop at={[L.about.x, L.about.z]} pivotZ={-0.7}>
        <BoxFold
          k="hub-house"
          w={2.1}
          d={1.4}
          h={1.35}
          gable={0.85}
          wall="#F1E8D8"
          side="#E2D4BE"
          roof="#BD8065"
          facade={facade}
          roofPrint={(p) => {
            for (let y = 0.15; y < 1.4; y += 0.18) p.line([[-1, y], [1, y]], shade("#BD8065", -0.25), 0.02, 0.7);
          }}
        />
        {/* chimney */}
        <Card k="hub-chimney" outline={[[-0.14, 0], [0.14, 0], [0.14, 0.62], [-0.14, 0.62]]} base="#9B5B45" position={[0.55, 1.6, -0.2]} />
      </Pop>
      <Flat at={[L.about.x - 0.2, L.about.z + 1.35]} spec={fenceSpec(1, 2.6)} />
    </Hotspot>
  );
}

function Workshop() {
  return (
    <Hotspot id="thinking">
      <Pop at={[L.thinking.x, L.thinking.z]} pivotZ={-0.75}>
        <BoxFold
          k="hub-workshop"
          w={2.5}
          d={1.5}
          h={1.45}
          gable={0.45}
          wall="#CBB99B"
          side="#B9A585"
          roof="#806B53"
          facade={(p) => {
            // big open barn doors showing a workbench, a striped awning and a gear sign
            p.rect(-0.75, 0, 1.5, 1.05, "#5B4636", 0.02);
            p.rect(-0.62, 0, 1.24, 0.95, "#3E3028", 0.02, { lift: 0.4 });
            p.rect(-0.55, 0.3, 1.1, 0.08, "#CBB99B", 0, { lift: 0.4 });
            for (let i = 0; i < 5; i++) p.rect(-0.48 + i * 0.22, 0.38, 0.12, 0.14 + (i % 2) * 0.1, ["#BD8065", "#9AABB8", "#E9C46A"][i % 3], 0.01, { lift: 0.3 });
            p.poly([[-0.95, 1.1], [0.95, 1.1], [1.05, 1.28], [-1.05, 1.28]], "#E9E0D2");
            for (let i = 0; i < 8; i++) p.poly([[-0.95 + i * 0.24, 1.1], [-0.83 + i * 0.24, 1.1], [-0.81 + i * 0.24, 1.28], [-0.93 + i * 0.24, 1.28]], "#BD8065", { lift: 0.3 });
            for (const x of [-1.02, 1.02]) p.rect(x - 0.12, 0.25, 0.24, 0.55, "#F2CF7A", 0.02);
          }}
        />
        <Card
          k="hub-gear"
          outline={gearOutline(0.42, 0.3, 10)}
          base="#BD8065"
          print={(p) => {
            p.circle(0, 0.42, 0.14, "#F1E8D8");
            p.circle(0, 0.42, 0.06, "#806B53");
          }}
          position={[0, 1.65, 0.3]}
        />
      </Pop>
    </Hotspot>
  );
}

function gearOutline(r: number, r2: number, teeth: number): Pt[] {
  const pts: Pt[] = [[0.06, 0]];
  const cy = r + 0.02;
  for (let i = 0; i < teeth * 4; i++) {
    const a = -Math.PI / 2 + 0.25 + (i / (teeth * 4)) * (Math.PI * 2 - 0.5);
    const rr = Math.floor(i / 2) % 2 ? r : r2;
    pts.push([Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  pts.push([-0.06, 0]);
  return pts;
}

const CITY: { dx: number; dz: number; w: number; d: number; h: number; wall: string; roof: string; gable?: number }[] = [
  { dx: -1.6, dz: 0.3, w: 1.1, d: 1.0, h: 1.7, wall: "#9AABB8", roof: "#6F8494" },
  { dx: -0.4, dz: -0.3, w: 1.2, d: 1.1, h: 3.0, wall: "#EDE4D3", roof: "#CBB99B" },
  { dx: 0.85, dz: 0.1, w: 1.0, d: 1.0, h: 2.2, wall: "#CBB99B", roof: "#806B53", gable: 0.5 },
  { dx: 1.95, dz: -0.2, w: 0.9, d: 0.9, h: 1.5, wall: "#BD8065", roof: "#8F5A45", gable: 0.45 },
  { dx: 0.3, dz: 1.15, w: 0.9, d: 0.8, h: 1.1, wall: "#E9E0D2", roof: "#8A9A78", gable: 0.4 },
];

function windowsPrint(w: number, h: number, wall: string, seed: number) {
  return (p: import("../paper").Painter) => {
    const cols = Math.max(2, Math.round(w / 0.32));
    const rows = Math.max(2, Math.round((h - 0.4) / 0.42));
    const cw = (w - 0.24) / cols;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const x = -w / 2 + 0.12 + c * cw + cw * 0.2;
        const y = 0.45 + r * 0.42;
        const lit = (r * 7 + c * 3 + seed) % 5 === 0;
        p.rect(x, y, cw * 0.6, 0.26, lit ? "#F2CF7A" : shade(wall, -0.32), 0.02, { lift: 0.4 });
      }
    p.rect(-0.16, 0, 0.32, 0.36, shade(wall, -0.4), 0.03);
    p.rect(-w / 2, h - 0.12, w, 0.12, shade(wall, 0.18), 0, { lift: 0.4 });
  };
}

function City() {
  return (
    <Hotspot id="projects">
      {CITY.map((b, i) => (
        <Pop key={i} at={[L.projects.x + b.dx, L.projects.z + b.dz]} pivotZ={-b.d / 2} delay={i * 0.06}>
          <BoxFold
            k={`hub-city-${i}`}
            w={b.w}
            d={b.d}
            h={b.h}
            gable={b.gable ?? 0}
            wall={b.wall}
            roof={b.roof}
            facade={windowsPrint(b.w, b.h, b.wall, i)}
            sidePrint={windowsPrint(b.d, b.h, shade(b.wall, -0.1), i + 2)}
            seed={i + 40}
          />
        </Pop>
      ))}
      <Flat at={[L.projects.x - 0.4, L.projects.z + 1.9]} spec={signSpec("hub-sign-projects", ["Projects"], { w: 1.25, h: 0.42, board: "#F3EDE1", size: 0.2 })} />
    </Hotspot>
  );
}

function Office() {
  return (
    <Hotspot id="experience">
      <Pop at={[L.experience.x, L.experience.z]} pivotZ={-0.7}>
        <BoxFold
          k="hub-office"
          w={1.9}
          d={1.4}
          h={2.5}
          wall="#E9E0D2"
          side="#D6CAB4"
          roof="#9AABB8"
          facade={(p) => {
            p.poly([[-0.95, 2.1], [0.95, 2.1], [0, 2.55]], "#9AABB8");
            p.rect(-0.95, 2.02, 1.9, 0.1, "#806B53");
            for (let i = 0; i < 4; i++) p.rect(-0.75 + i * 0.47, 0.2, 0.14, 1.8, "#F5F0E6", 0.02);
            for (let i = 0; i < 3; i++) {
              p.rect(-0.55 + i * 0.47, 1.15, 0.27, 0.55, "#6F8494", 0.12, { lift: 0.4 });
              p.rect(-0.55 + i * 0.47, 0.35, 0.27, 0.55, i === 1 ? "#806B53" : "#6F8494", 0.12, { lift: 0.4 });
            }
            p.rect(-0.95, 0, 1.9, 0.18, "#CBB99B");
          }}
        />
        {/* flag on the roof */}
        <Card
          k="hub-flag"
          outline={[[-0.03, 0], [0.03, 0], [0.03, 0.68], [0.5, 0.82], [0.03, 0.95], [-0.03, 0.95]]}
          base="#BD8065"
          print={(p) => p.rect(-0.03, 0, 0.06, 0.95, "#5B4636", 0, { lift: 0.3 })}
          position={[0, 2.5, -0.1]}
        />
      </Pop>
    </Hotspot>
  );
}

function Mailbox() {
  return (
    <Hotspot id="contact">
      <Pop at={[L.contact.x, L.contact.z]}>
        <Card k="hub-mailpost" outline={[[-0.06, 0], [0.06, 0], [0.06, 0.95], [-0.06, 0.95]]} base="#806B53" />
        <group position={[0, 0.92, 0]}>
          <BoxFold
            k="hub-mailbox"
            w={0.55}
            d={0.8}
            h={0.38}
            gable={0.22}
            wall="#BD8065"
            roof="#9B5B45"
            facade={(p) => {
              p.circle(0, 0.32, 0.12, "#9B5B45");
              p.rect(-0.14, 0.08, 0.28, 0.06, "#F1E8D8", 0.02);
            }}
          />
          {/* the flag is up: there's mail */}
          <Card k="hub-mailflag" outline={[[0, 0], [0.04, 0], [0.04, 0.42], [0.22, 0.42], [0.22, 0.56], [0, 0.56]]} base="#E9C46A" position={[0.3, 0.05, 0.1]} rotation={[0, Math.PI / 2, 0]} />
          {/* an envelope peeking out */}
          <Card
            k="hub-envelope"
            outline={[[-0.18, 0], [0.18, 0], [0.18, 0.24], [-0.18, 0.24]]}
            base="#F5F0E6"
            print={(p) => p.line([[-0.18, 0.24], [0, 0.1], [0.18, 0.24]], "#BD8065", 0.02)}
            position={[0, 0.22, 0.43]}
            rotation={[-0.35, 0, 0.12]}
          />
        </group>
      </Pop>
    </Hotspot>
  );
}

/* ------------------------------------------------------------------ the world --------------------------------------- */

/** Where Esme stands: on the road just left of the gutter, between the workshop's bend and the city. */
const ESME_AT: [number, number] = [-1.6, -1.72];

const LAMPS: [number, number][] = [[-6.6, 3.3], [-2.5, 0.4], [0.7, -1.7], [4.4, 0.1], [5.9, 3.1]];

export function HubWorld() {
  const fill = useMemo(() => {
    const keep: Keepout[] = [
      { path: HUB_PATH, r: 0.75 },
      { x: L.about.x, z: L.about.z + 0.3, r: 1.9 },
      { x: L.thinking.x, z: L.thinking.z, r: 1.9 },
      { x: L.projects.x, z: L.projects.z, r: 2.6 },
      { x: L.experience.x, z: L.experience.z, r: 1.6 },
      { x: L.contact.x, z: L.contact.z, r: 0.8 },
      { x: -1.2, z: 3.9, r: 1.5 }, // the title sign
    ];
    const pts = scatter(5, 70, { x0: -8.6, x1: 8.6, z0: -4.4, z1: 5.6 }, keep, 0.75);
    // the scene standard's filler rule: nothing in the gutter, off the paper, inside a building or a lamp, or
    // through another piece (each kind's reach, from its widest card)
    const reach = (i: number) => {
      const kind = i % 10;
      if (kind === 0 || kind === 5) return 0.58 * (0.9 + (i % 4) * 0.08);
      if (kind === 2 || kind === 8) return 0.56 * (0.85 + (i % 3) * 0.1);
      if (kind === 1 || kind === 6 || kind === 9) return 0.5;
      if (kind === 3 || kind === 7) return 0.2;
      return 0.3;
    };
    const solid: Footprint[] = [
      { x: L.about.x, z: L.about.z, r: 1.3 },
      { x: L.thinking.x, z: L.thinking.z, r: 2.0 },
      { x: L.experience.x, z: L.experience.z, r: 1.2 },
      ...LAMPS.map(([x, z]) => ({ x, z, r: 0.25 })),
      { x: ESME_AT[0] + 0.2, z: ESME_AT[1] + 0.1, r: 0.5 }, // Esme and her cat
    ];
    const ok = new Set(declutter(pts.map(([x, z], i) => ({ x, z, r: reach(i) })), solid, { gap: -0.1 }));
    return pts.map((p, i) => ({ p, i })).filter(({ i }) => ok.has(i));
  }, []);

  return (
    <group>
      {/* layered hills along the far edge: three sails stepped in value */}
      {[
        { z: -5.75, col: "#A7B28E", h: 2.4 },
        { z: -5.35, col: "#97A47F", h: 1.8 },
        { z: -4.95, col: "#8A9A78", h: 1.2 },
      ].map((row, ri) =>
        [-7.2, -2.6, 2.4, 6.9].map((x, i) => (
          <Flat key={`${ri}-${i}`} at={[onPanel(x + (ri % 2) * 1.4 - 0.7, (4.2 - ri * 0.4) / 2 + 0.2), row.z]} spec={hillSpec(ri * 7 + i, 4.2 - ri * 0.4, row.h, row.col)} />
        )),
      )}

      <House />
      <Workshop />
      <City />
      <Office />
      <Mailbox />

      {/* the owner's sign by the path: name and role, readable at a glance */}
      <Flat at={[-1.4, 3.9]} spec={signSpec("hub-title", ["Esme Wang", "Product Manager"], { w: 2.5, h: 0.9, board: "#F3EDE1", size: 0.3 })} />

      {/* Esme on the road below the big tree, waving hello, her white cat on a leash */}
      <Pop at={ESME_AT} name="hub-esme">
        <EsmeWithCat height={1.3} />
      </Pop>

      {/* lamps along the path */}
      {LAMPS.map(([x, z], i) => (
        <Pop key={`lamp-${i}`} at={[x, z]}>
          <Card {...lampSpec(i)} backPrint />
        </Pop>
      ))}

      {/* fill: groups of different pieces */}
      {fill.map(({ p: [x, z], i }) => {
        const kind = i % 10;
        if (kind === 0 || kind === 5) return <Tree key={i} at={[x, z]} seed={i} g={i % 3 ? MEADOW : SAGE} scale={0.9 + (i % 4) * 0.08} />;
        if (kind === 2 || kind === 8) return <Pine key={i} at={[x, z]} seed={i} g={MOSS} scale={0.85 + (i % 3) * 0.1} />;
        if (kind === 1 || kind === 6 || kind === 9) return <Flat key={i} at={[x, z]} spec={bushSpec(i % 6, i % 2 ? MEADOW : MOSS)} rotY={(i % 3) * 0.15 - 0.15} />;
        if (kind === 3 || kind === 7) return <Flat key={i} at={[x, z]} spec={flowerSpec(i % 4, i % 2 ? "#BD8065" : "#E9C46A")} rotY={(i % 5) * 0.1 - 0.2} />;
        return <Flat key={i} at={[x, z]} spec={rockSpec(i % 5)} rotY={(i % 4) * 0.2 - 0.3} />;
      })}

      <Birds count={3} seed={4} center={[0, -1]} />
    </group>
  );
}

