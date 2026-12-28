"use client";

// End of an Era, as a journey. The book opens into a long fold-out panorama: one road, seven numbered stops, read
// left to right from tangled to clear. The left of the road is grey paperwork; by the end it is a clean, settled
// plaza. Each stop has its own landmark built from the case study's real material.

import { BoxFold, Card, Hotspot, Pop } from "../pieces";
import { shade, type Pt } from "../paper";
import { Flat, SAGE, TEAL, bushSpec, fenceSpec, lampSpec, signSpec, torn, type Ground } from "../kit";
import { ImageBoard, type JourneyDef } from "../journey/engine";
import { C, grid, paperStack } from "./eoe";

/* ------------------------------------------------------------------ layout ------------------------------------------ */

const STOPS = [-5, 4.5, 14, 23.5, 33, 42.5, 50.8];

const ROAD: Pt[] = [
  [-9.6, 2.4], [-7.4, 1.7], [-5, 1.6], [-2.4, 2.3], [0, 2.1], [2.4, 1.5], [4.5, 1.4], [7, 2.0], [9, 2.1], [11.5, 1.5],
  [14, 1.4], [16.5, 2.2], [18.5, 2.3], [21, 1.5], [23.5, 1.5], [26, 2.2], [28, 2.2], [30.5, 1.5], [33, 1.4], [35.5, 2.1],
  [37.5, 2.2], [40, 1.5], [42.5, 1.5], [45, 2.2], [47, 2.1], [49, 1.6], [50.8, 1.6], [53, 2.0], [54.6, 2.3],
];

/** Landmark centres, behind the road. */
const L = STOPS.map((x) => ({ x, z: -1.9 }));

/* ------------------------------------------------------------------ ground -------------------------------------------- */

function paint(g: Ground) {
  const { ctx, gx, gz, s, rand } = g;
  // 1–2: the tangle. Grey paper, printed routes that loop and go nowhere, loose sheets
  torn(g, [[-9.4, -6.2], [8.4, -6.2], [8.8, -0.5], [7.6, 6.2], [-9.4, 6.2]], "#DDD5C6", { jitter: 0.1 });
  for (let i = 0; i < 50; i++) {
    ctx.strokeStyle = `rgba(110,92,70,${0.14 + rand() * 0.14})`;
    ctx.lineWidth = s * (0.02 + rand() * 0.025);
    ctx.beginPath();
    let x = -8.8 + rand() * 16.6, z = -5.6 + rand() * 11;
    ctx.moveTo(gx(x), gz(z));
    for (let k = 0; k < 4; k++) {
      const nx = x + (rand() - 0.5) * 2.4, nz = z + (rand() - 0.5) * 2.4;
      ctx.quadraticCurveTo(gx(x + (rand() - 0.5) * 2), gz(z + (rand() - 0.5) * 2), gx(nx), gz(nz));
      x = nx;
      z = nz;
    }
    ctx.stroke();
  }
  for (let i = 0; i < 46; i++) {
    const x = -8.6 + rand() * 16.8, z = -5.4 + rand() * 10.8, a = rand() * Math.PI;
    if (Math.abs(z - 1.8) < 0.7) continue; // keep the road readable
    ctx.save();
    ctx.translate(gx(x), gz(z));
    ctx.rotate(a);
    ctx.shadowColor = "rgba(84,46,22,0.22)";
    ctx.shadowBlur = s * 0.03;
    ctx.shadowOffsetY = s * 0.015;
    ctx.fillStyle = "#F6F1E6";
    ctx.fillRect(-s * 0.16, -s * 0.21, s * 0.32, s * 0.42);
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(90,80,70,0.35)";
    for (let l = 0; l < 5; l++) ctx.fillRect(-s * 0.11, -s * 0.14 + l * s * 0.06, s * (0.12 + rand() * 0.1), s * 0.018);
    ctx.restore();
  }
  // 3: discovery, a printed survey grid with pinned points
  torn(g, [[10.2, -5.8], [17.4, -5.8], [17.6, 0.2], [10.0, 0.4]], "#E7E1D2", { jitter: 0.05 });
  ctx.save();
  ctx.strokeStyle = "rgba(94,138,150,0.25)";
  ctx.lineWidth = s * 0.012;
  for (let x = 10.4; x < 17.4; x += 0.5) {
    ctx.beginPath();
    ctx.moveTo(gx(x), gz(-5.6));
    ctx.lineTo(gx(x), gz(0.1));
    ctx.stroke();
  }
  for (let z = -5.6; z < 0.2; z += 0.5) {
    ctx.beginPath();
    ctx.moveTo(gx(10.3), gz(z));
    ctx.lineTo(gx(17.4), gz(z));
    ctx.stroke();
  }
  ctx.restore();
  // 4: two starting points, two plots: one already filled in, one empty and dashed
  torn(g, [[19.0, -5.6], [23.0, -5.6], [23.0, -0.2], [19.0, -0.2]], "#C9D6D3", { jitter: 0.04 });
  ctx.save();
  ctx.setLineDash([s * 0.12, s * 0.1]);
  ctx.strokeStyle = "rgba(160,96,70,0.7)";
  ctx.lineWidth = s * 0.03;
  ctx.strokeRect(gx(24.0), gz(-5.6), (28 - 24) * s * 0.98, 5.4 * s);
  ctx.restore();
  // 5: the fork. Two lanes split around an island and rejoin: two tracks, one flow
  const laneA: Pt[] = [[29.4, 1.9], [31.0, 0.4], [33.0, 0.1], [35.0, 0.4], [36.6, 1.9]];
  const laneB: Pt[] = [[29.4, 1.9], [31.0, 3.4], [33.0, 3.7], [35.0, 3.4], [36.6, 1.9]];
  torn(g, [[31.2, 2.4], [33, 1.5], [34.8, 2.4], [33, 3.1]], "#C8D3C4", { jitter: 0.03 });
  for (const [lane, col] of [[laneA, "rgba(70,111,122,0.55)"], [laneB, "rgba(189,128,101,0.6)"]] as const) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(252,247,236,0.9)";
    ctx.lineWidth = s * 0.34;
    ctx.beginPath();
    lane.forEach(([x, z], i) => (i ? ctx.lineTo(gx(x), gz(z)) : ctx.moveTo(gx(x), gz(z))));
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = s * 0.24;
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.font = `italic 600 ${s * 0.2}px Georgia, serif`;
  ctx.fillStyle = "rgba(70,111,122,0.85)";
  ctx.fillText("Planner", gx(32.3), gz(-0.25));
  ctx.fillStyle = "rgba(160,96,70,0.9)";
  ctx.fillText("No Planner", gx(32.0), gz(4.3));
  ctx.restore();
  // 6: tidy plots for the six steps
  for (let i = 0; i < 6; i++) torn(g, [[37.6 + i * 1.2, -4.2], [38.6 + i * 1.2, -4.2], [38.6 + i * 1.2, -0.6], [37.6 + i * 1.2, -0.6]], i % 2 ? "#D5DCCF" : "#C9D3C9", { jitter: 0.03 });
  // 7: the settled plaza
  ctx.save();
  ctx.fillStyle = "#E5E4D8";
  ctx.beginPath();
  ctx.ellipse(gx(50.8), gz(-1.2), s * 3.4, s * 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(94,138,150,0.35)";
  ctx.lineWidth = s * 0.02;
  for (let r = 0.6; r < 3.4; r += 0.6) {
    ctx.beginPath();
    ctx.ellipse(gx(50.8), gz(-1.2), s * r, s * r * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // small printed folio at each panel's corner, like the pages of a fold-out
  ctx.save();
  ctx.fillStyle = "rgba(41,39,34,0.42)";
  ctx.font = `italic 500 ${s * 0.22}px Georgia, serif`;
  ctx.textAlign = "right";
  for (let i = 0; i < 7; i++) ctx.fillText(String(i + 1), gx(-0.4 + 9 * i + (i === 0 ? -8.2 : 0)), gz(5.7));
  ctx.restore();
}

/* ------------------------------------------------------------------ landmarks --------------------------------------- */

/** 1 · Overview: the trailhead board with the project at a glance. */
function Trailhead() {
  const { x, z } = L[0];
  const W = 3.4, H = 1.75, legs = 0.55;
  const outline: Pt[] = [
    [-W / 2 + 0.25, 0], [-W / 2 + 0.4, 0], [-W / 2 + 0.4, legs], [W / 2 - 0.4, legs], [W / 2 - 0.4, 0], [W / 2 - 0.25, 0],
    [W / 2, legs], [W / 2, legs + H], [0.4, legs + H + 0.2], [-0.4, legs + H + 0.2], [-W / 2, legs + H],
  ];
  return (
    <Hotspot id="m0">
      <Pop at={[x - 0.3, z]} delay={0.05}>
        <Card
          k="eoej-trailhead"
          outline={outline}
          base="#6F5A47"
          px={1024}
          print={(p) => {
            p.rect(-W / 2 + 0.08, legs + 0.08, W - 0.16, H - 0.12, "#F3ECDD", 0.05, { lift: 0.5 });
            p.text("END OF AN ERA", 0, legs + H - 0.38, 0.3, C.ink, { weight: 700 });
            p.rect(-1.1, legs + H - 0.62, 2.2, 0.025, C.terracotta);
            p.text("Product Development Intern", 0, legs + H - 0.86, 0.17, C.tealDark, { weight: 600 });
            p.text("Feb – May 2026 · Secure & Inventory Assets", 0, legs + H - 1.1, 0.13, "#5B5046", { weight: 500 });
            p.text("Seven stops · from tangled to clear", 0, legs + 0.3, 0.12, "#8A7B68", { weight: 500 });
          }}
        />
      </Pop>
      <Pop at={[x + 2.0, z + 0.4]} pivotZ={-0.4} delay={0.1}>
        <BoxFold k="eoej-station" w={0.95} d={0.8} h={0.95} gable={0.45} wall="#E4D9C6" roof={C.terracotta} facade={(p) => p.rect(-0.18, 0, 0.36, 0.6, "#6F5A47", 0.18)} seed={71} />
      </Pop>
      <Pop at={[x - 2.3, z + 0.6]}>
        <Card {...lampSpec(11, "#4E4134")} backPrint />
      </Pop>
    </Hotspot>
  );
}

/** 2 · Context: the old office buried in paperwork, under a deadline clock. */
function OldTown() {
  const { x, z } = L[1];
  const blocks = [
    { dx: -1.4, dz: 0.1, w: 1.2, d: 1.0, h: 2.1, rot: 0.12, wall: C.kraft },
    { dx: -0.3, dz: -0.3, w: 1.0, d: 0.9, h: 2.7, rot: -0.1, wall: C.grey },
    { dx: -0.8, dz: 0.9, w: 0.9, d: 0.8, h: 1.3, rot: 0.22, wall: "#CDB9A0" },
  ];
  return (
    <Hotspot id="m1">
      {blocks.map((b, i) => (
        <Pop key={i} at={[x + b.dx, z + b.dz]} rotY={b.rot} pivotZ={-b.d / 2} delay={i * 0.05}>
          <BoxFold
            k={`eoej-old-${i}`}
            w={b.w}
            d={b.d}
            h={b.h}
            gable={i === 2 ? 0.4 : 0}
            wall={b.wall}
            roof={shade(b.wall, -0.2)}
            facade={grid(b.w, b.h, b.wall, "#E8D9A8", i, 0.4, 0.09)}
            sidePrint={grid(b.d, b.h, shade(b.wall, -0.1), "#E8D9A8", i + 3, 0.4, 0.09)}
            seed={60 + i}
          />
        </Pop>
      ))}
      <Pop at={[x + 1.25, z - 0.1]} pivotZ={-0.45} delay={0.12}>
        <BoxFold
          k="eoej-clock"
          w={1.0}
          d={0.9}
          h={2.9}
          gable={0.6}
          wall="#D2C6B2"
          roof={C.terracotta}
          facade={(p) => {
            p.circle(0, 2.35, 0.36, C.ink);
            p.circle(0, 2.35, 0.3, C.cream, { lift: 0.4 });
            p.line([[0, 2.35], [0, 2.58]], C.ink, 0.035);
            p.line([[0, 2.35], [0.16, 2.3]], C.terracotta, 0.035);
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * Math.PI * 2;
              p.circle(Math.sin(a) * 0.24, 2.35 + Math.cos(a) * 0.24, 0.016, C.ink);
            }
            p.rect(-0.22, 0, 0.44, 0.7, "#6F5A47", 0.2);
            for (let y = 0.95; y < 1.9; y += 0.42) p.rect(-0.14, y, 0.28, 0.26, "#E8D9A8", 0.02, { lift: 0.35 });
          }}
        />
      </Pop>
      {[[-2.4, 1.0, 6], [0.4, 1.3, 5], [2.3, 0.9, 4], [-1.9, 1.9, 3]].map(([dx, dz, n], i) => (
        <Flat key={i} at={[x + dx, z + dz]} spec={paperStack(40 + i, n)} rotY={(i % 3) * 0.25 - 0.25} />
      ))}
      <Flat
        at={[x + 2.5, z + 1.75]}
        spec={signSpec("eoej-due", ["Legal deadlines", "no legal or financial training"], { w: 1.9, h: 0.55, board: "#F3E3D6", inkColor: "#9B4E36", size: 0.16 })}
        rotY={-0.12}
      />
    </Hotspot>
  );
}

/** 3 · Discovery: the survey hut, and the real mind map on a board. */
function Survey() {
  const { x, z } = L[2];
  return (
    <Hotspot id="m2">
      <Pop at={[x - 0.2, z - 0.1]} delay={0.05}>
        <ImageBoard k="eoej-mindmap" src="/images/eoe/mindmap.webp" w={3.3} h={1.9} frame="#806B53" legs={0.45} />
      </Pop>
      <Pop at={[x + 2.5, z + 0.3]} pivotZ={-0.5} delay={0.12}>
        <BoxFold
          k="eoej-hut"
          w={1.1}
          d={1.0}
          h={1.0}
          gable={0.55}
          wall={C.cream}
          roof={C.teal}
          facade={(p) => {
            p.rect(-0.2, 0, 0.4, 0.62, C.tealDark, 0.2);
            p.circle(0, 1.25, 0.1, C.mustard);
          }}
        />
      </Pop>
      <Flat
        at={[x - 2.6, z + 1.2]}
        spec={signSpec("eoej-map", ["Mapping the stage", "6 asset categories"], { w: 1.6, h: 0.52, board: "#E1EAEA", inkColor: C.tealDark, size: 0.15 })}
        rotY={0.15}
      />
    </Hotspot>
  );
}

/** 4 · Insights: two starting points. A house with its records already filed, and an empty, dashed plot. */
function TwoStarts() {
  const { x, z } = L[3];
  const ghost: Pt[] = [[-0.65, 0], [0.65, 0], [0.65, 1.1], [0, 1.6], [-0.65, 1.1]];
  return (
    <Hotspot id="m3">
      <Pop at={[x - 1.6, z]} pivotZ={-0.5} delay={0.05}>
        <BoxFold
          k="eoej-planner-house"
          w={1.3}
          d={1.0}
          h={1.15}
          gable={0.5}
          wall="#E1EAEA"
          roof={C.teal}
          facade={(p) => {
            p.rect(-0.18, 0, 0.36, 0.6, C.tealDark, 0.18);
            p.rect(-0.55, 0.7, 0.3, 0.26, "#E8D9A8", 0.02, { lift: 0.3 });
            p.rect(0.25, 0.7, 0.3, 0.26, "#E8D9A8", 0.02, { lift: 0.3 });
          }}
          seed={81}
        />
      </Pop>
      {/* records already there, tagged */}
      <Flat at={[x - 0.4, z + 0.9]} spec={paperStack(51, 5)} rotY={-0.1} />
      <Flat at={[x - 1.6, z + 1.5]} spec={signSpec("eoej-planner", ["Planner", "records already exist"], { w: 1.5, h: 0.5, board: "#E1EAEA", inkColor: C.tealDark, size: 0.15 })} />
      <Pop at={[x + 1.6, z]} delay={0.1}>
        <Card
          k="eoej-ghost"
          outline={ghost}
          base="#F7F2E8"
          px={512}
          print={(p) => {
            p.ink((c) => {
              c.setLineDash([p.k * 0.06, p.k * 0.05]);
              c.strokeStyle = "rgba(160,96,70,0.85)";
              c.lineWidth = p.k * 0.025;
              c.beginPath();
              [[-0.57, 0.06], [0.57, 0.06], [0.57, 1.06], [0, 1.5], [-0.57, 1.06]].forEach(([a, b], i) =>
                i ? c.lineTo(p.X(a), p.Y(b)) : c.moveTo(p.X(a), p.Y(b)),
              );
              c.closePath();
              c.stroke();
            }, "transparent");
            p.text("0 / 8", 0, 0.62, 0.24, "#9B4E36", { weight: 700 });
          }}
        />
      </Pop>
      <Flat at={[x + 1.6, z + 1.5]} spec={signSpec("eoej-noplanner", ["No Planner", "starts from zero"], { w: 1.5, h: 0.5, board: "#F3E3D6", inkColor: "#9B4E36", size: 0.15 })} />
    </Hotspot>
  );
}

/** 5 · Decisions: the fork, where both tracks run through the same steps, with a placard per decision. */
function Crossroads() {
  const { x, z } = L[4];
  const post: Pt[] = [[-0.06, 0], [0.06, 0], [0.06, 1.9], [-0.06, 1.9]];
  const placards = [
    { t: ["Two tracks,", "one flow"], col: "#E1EAEA", ink: C.tealDark },
    { t: ["Balances", "that lock"], col: "#F1EADC", ink: C.ink },
    { t: ["Debts", "carried over"], col: "#F3E3D6", ink: "#9B4E36" },
    { t: ["Every belonging,", "tracked"], col: "#EFE6CF", ink: "#7A5B2E" },
  ];
  return (
    <Hotspot id="m4">
      <Pop at={[x, z + 0.2]} delay={0.05}>
        <Card k="eoej-forkpost" outline={post} base="#6F5A47" />
        <Card
          k="eoej-arrow-a"
          outline={[[0, 0], [1.2, 0], [1.42, 0.17], [1.2, 0.34], [0, 0.34]]}
          base="#E1EAEA"
          print={(p) => p.text("Planner", 0.62, 0.17, 0.17, C.tealDark, { weight: 700 })}
          px={512}
          position={[0.05, 1.5, 0.04]}
          rotation={[0, 0.3, 0.05]}
        />
        <Card
          k="eoej-arrow-b"
          outline={[[0, 0], [1.4, 0], [1.62, 0.17], [1.4, 0.34], [0, 0.34]]}
          base="#F3E3D6"
          print={(p) => p.text("No Planner", 0.72, 0.17, 0.16, "#9B4E36", { weight: 700 })}
          px={512}
          position={[0.05, 1.05, -0.04]}
          rotation={[0, -0.3, -0.05]}
        />
      </Pop>
      {placards.map((pl, i) => (
        <Flat
          key={i}
          at={[x + [-3.1, -1.9, 2.0, 3.2][i], z + (i % 2) * 0.5 - 0.3]}
          spec={signSpec(`eoej-dec-${i}`, pl.t, { w: 1.35, h: 0.58, board: pl.col, inkColor: pl.ink, size: 0.15 })}
          rotY={(i < 2 ? 0.12 : -0.12) * (i % 2 ? 1 : -1)}
          delay={0.1 + i * 0.05}
        />
      ))}
      <Flat at={[x - 0.9, z + 0.9]} spec={bushSpec(2, TEAL, 0.8)} />
    </Hotspot>
  );
}

/** 6 · Execution: the avenue of six steps (10–15), and the component sheet on a board. */
function Avenue() {
  const { x, z } = L[5];
  const steps = [10, 11, 12, 13, 14, 15];
  const walls = [C.cream, "#DCE4E2", C.cream, "#E7DCCB", C.cream, "#DCE4E2"];
  return (
    <Hotspot id="m5">
      {steps.map((n, i) => {
        const h = 1.15 + i * 0.12;
        const wall = walls[i];
        return (
          <Pop key={n} at={[x - 4.2 + i * 1.08, z + (i % 2) * 0.12]} pivotZ={-0.4} delay={i * 0.06}>
            <BoxFold
              k={`eoej-step-${n}`}
              w={0.86}
              d={0.8}
              h={h}
              gable={0.32}
              wall={wall}
              roof={i % 2 ? C.teal : C.tealDark}
              facade={(p) => {
                p.rect(-0.3, h - 0.5, 0.6, 0.34, C.tealDark, 0.05, { lift: 0.4 });
                p.text(String(n), 0, h - 0.33, 0.24, C.cream, { weight: 700 });
                p.rect(-0.14, 0, 0.28, 0.42, shade(wall, -0.45), 0.12);
                for (let y = 0.55; y < h - 0.6; y += 0.32) {
                  p.rect(-0.33, y, 0.2, 0.18, "#E8D9A8", 0.02, { lift: 0.3 });
                  p.rect(0.13, y, 0.2, 0.18, shade(wall, -0.25), 0.02, { lift: 0.3 });
                }
              }}
            />
          </Pop>
        );
      })}
      <Pop at={[x + 2.6, z + 0.2]} delay={0.2}>
        <ImageBoard k="eoej-components" src="/images/eoe/components-cards.webp" w={1.15} h={1.79} frame="#5E8A96" legs={0.4} />
      </Pop>
    </Hotspot>
  );
}

/** 7 · Outcome: the settled bank on its plaza, with the finished product on a board. */
function Plaza() {
  const { x, z } = L[6];
  return (
    <Hotspot id="m6">
      <Pop at={[x - 1.2, z - 0.3]} pivotZ={-0.7} delay={0.05}>
        <BoxFold
          k="eoej-bank"
          w={2.1}
          d={1.4}
          h={1.9}
          gable={0.65}
          wall={C.cream}
          side="#DDD3C2"
          roof={C.teal}
          facade={(p) => {
            p.poly([[-1.05, 1.9], [1.05, 1.9], [0, 2.52]], C.tealDark);
            p.poly([[-0.8, 1.98], [0.8, 1.98], [0, 2.4]], "#DCE4E2");
            p.rect(-1.05, 1.72, 2.1, 0.16, "#D7CDB9");
            for (let i = 0; i < 5; i++) p.rect(-0.86 + i * 0.4, 0.22, 0.13, 1.45, "#FBF7EE", 0.03);
            p.rect(-1.05, 0, 2.1, 0.22, "#D7CDB9");
            p.rect(-0.2, 0.22, 0.4, 0.75, C.tealDark, 0.2, { lift: 0.4 });
          }}
        />
        <Card
          k="eoej-bank-flag"
          outline={[[-0.03, 0], [0.03, 0], [0.03, 0.64], [0.5, 0.78], [0.03, 0.9], [-0.03, 0.9]]}
          base={C.mustard}
          print={(p) => p.rect(-0.03, 0, 0.06, 0.9, "#5B4636", 0, { lift: 0.3 })}
          position={[0, 2.5, -0.2]}
        />
      </Pop>
      <Pop at={[x + 1.5, z + 0.1]} delay={0.15}>
        <ImageBoard k="eoej-hero" src="/images/eoe/page-hero-v3.jpg" w={1.5} h={2.0} frame="#466F7A" legs={0.35} />
      </Pop>
      <Flat at={[x - 1.2, z + 1.45]} spec={fenceSpec(4, 2.4, "#F1EADC")} />
      <Flat
        at={[x + 1.3, z + 1.75]}
        spec={signSpec("eoej-end", ["Settled", "six steps, both scenarios"], { w: 1.7, h: 0.52, board: "#E1EAEA", inkColor: C.tealDark, size: 0.15 })}
        rotY={-0.1}
      />
      {[[-3.2, 0.6], [2.75, 1.1]].map(([dx, dz], i) => (
        <Pop key={i} at={[x + dx, z + dz]}>
          <Card {...lampSpec(20 + i, "#3F4E52")} backPrint />
        </Pop>
      ))}
    </Hotspot>
  );
}

function Landmarks() {
  return (
    <>
      <Trailhead />
      <OldTown />
      <Survey />
      <TwoStarts />
      <Crossroads />
      <Avenue />
      <Plaza />
    </>
  );
}

/* ------------------------------------------------------------------ config ---------------------------------------- */

export const EOE_JOURNEY: JourneyDef = {
  key: "eoe",
  seed: 61,
  paper: "#ECE5D7",
  panels: 5,
  road: ROAD,
  stops: STOPS,
  rider: {
    key: "eoe",
    jacket: "#3F5560",
    shirt: "#F1EADC",
    trousers: "#3A3530",
    skin: "#E3B99A",
    hair: "#3A2A20",
    shoes: "#2F2A26",
    frame: "#BD8065",
    accent: "#806B53",
    accessory: "briefcase",
  },
  roadStyle: { color: "#D8CCB4", dash: "rgba(120,100,76,0.5)" },
  signs: { post: "#5B4636", upcoming: "#F1EADC", active: "#BD8065", done: "#5E8A96", ink: "#3A3530" },
  paint,
  Landmarks,
  keep: L.map(({ x, z }, i) => ({ path: [[x - (i === 5 ? 4.8 : 3.0), z + 0.3], [x + 3.2, z + 0.3]] as Pt[], r: 1.7 })),
  greens: (x) => (x < 9 ? SAGE : TEAL),
  fill: (x, z, i) => (x < 8 && i % 3 === 0 ? <Flat key={i} at={[x, z]} spec={paperStack(70 + (i % 20), 2 + (i % 4))} rotY={(i % 5) * 0.3 - 0.6} /> : null),
  hill: (x, row) =>
    x < 9 ? ["#BDB5A2", "#AEA591", "#A09784"][row] : x < 27 ? ["#B4BBAE", "#A2AC9D", "#93A08F"][row] : ["#A9BDB8", "#93AAA5", "#7E9A93"][row],
  fillCount: 150,
};
