"use client";

// End of an Era: a small financial city that reads left to right, from tangled to clear. On the left page, a crowded
// old office and a clock tower buried in paperwork; at the gutter, the survey hut with the mind map; then the road
// forks into two tracks (Planner / No Planner) that run past an orderly avenue of the six steps and meet again at
// the settled bank. Each landmark opens one chapter of the case study.

import { useMemo } from "react";
import { BoxFold, Card, Hotspot, Pop, type CardSpec } from "../pieces";
import { rng, shade, type Painter, type Pt } from "../paper";
import {
  Birds, Flat, Pine, TEAL, SAGE, Tree, bushSpec, distToPath, fenceSpec, folios, hillSpec, lampSpec, makeGround, paperPath,
  rockSpec, scatter, signSpec, torn, type Keepout,
} from "../kit";

export const C = {
  teal: "#5E8A96",
  tealDark: "#466F7A",
  slate: "#7D8C99",
  cream: "#F1EADC",
  kraft: "#C9BFAE",
  grey: "#B3AA9A",
  terracotta: "#BD8065",
  mustard: "#D9A45B",
  ink: "#3A3530",
};

const L = {
  start: { x: -6.1, z: -1.7 },
  problem: { x: -5.6, z: 2.3 },
  discovery: { x: -1.9, z: -2.4 },
  decisions: { x: 1.35, z: 1.15 },
  execution: { x: 5.2, z: -2.75 },
  outcome: { x: 6.8, z: 2.7 },
};

export const EOE_ANCHORS: Record<string, [number, number, number]> = {
  start: [L.start.x + 0.3, 2.9, L.start.z + 0.3],
  problem: [L.problem.x, 3.6, L.problem.z],
  discovery: [L.discovery.x, 2.6, L.discovery.z],
  decisions: [L.decisions.x, 2.1, L.decisions.z],
  execution: [L.execution.x, 2.4, L.execution.z],
  outcome: [L.outcome.x, 3.6, L.outcome.z],
};

const ROAD_IN: Pt[] = [[-9.6, 4.9], [-7.4, 3.9], [-7.9, 0.9], [-5.2, 0.5], [-3.6, 1.0], [-1.6, 0.2], [0.2, 0.9], [1.35, 0.55]];
const TRACK_A: Pt[] = [[1.35, 0.55], [2.6, -1.0], [4.4, -1.35], [6.6, -1.35], [8.0, -0.9], [8.2, 1.2], [7.4, 2.1]];
const TRACK_B: Pt[] = [[1.35, 0.55], [2.6, 2.0], [4.2, 3.0], [5.6, 3.3]];

export function paintEoe() {
  return makeGround(57, "#ECE5D7", (g) => {
    const { ctx, gx, gz, s, rand } = g;
    // left page: greyer, cluttered paper; right page: clean plots in a tidy grid
    torn(g, [[-9.4, -6.2], [-0.6, -6.2], [-0.2, -0.8], [-1.8, 3.2], [-0.8, 6.2], [-9.4, 6.2]], "#DDD5C6", { jitter: 0.1 });
    for (let i = 0; i < 36; i++) {
      // tangled printed routes: loops that go nowhere
      ctx.strokeStyle = `rgba(110,92,70,${0.16 + rand() * 0.14})`;
      ctx.lineWidth = s * (0.02 + rand() * 0.025);
      ctx.beginPath();
      let x = -8.8 + rand() * 7.6, z = -5.6 + rand() * 11;
      ctx.moveTo(gx(x), gz(z));
      for (let k = 0; k < 4; k++) {
        const nx = x + (rand() - 0.5) * 2.4, nz = z + (rand() - 0.5) * 2.4;
        ctx.quadraticCurveTo(gx(x + (rand() - 0.5) * 2), gz(z + (rand() - 0.5) * 2), gx(nx), gz(nz));
        x = nx;
        z = nz;
      }
      ctx.stroke();
    }
    for (let i = 0; i < 40; i++) {
      // loose printed sheets scattered over the left page
      const x = -8.6 + rand() * 7.8, z = -5.4 + rand() * 10.8, a = rand() * Math.PI;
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
    // right page plots
    const plots: [number, number, number, number, string][] = [
      [1.0, -5.8, 3.0, -3.9, "#C9D3C9"], [3.4, -5.8, 6.2, -3.9, "#D2D9CC"], [6.6, -5.8, 9.4, -3.9, "#C9D3C9"],
      [3.0, -0.6, 5.6, 1.9, "#D5DCCF"], [6.0, -0.6, 7.5, 1.6, "#C9D3C9"], [0.8, 3.0, 3.6, 6.2, "#CDD6CB"], [6.0, 4.0, 9.4, 6.2, "#D2D9CC"],
    ];
    for (const [x0, z0, x1, z1, col] of plots) torn(g, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], col, { jitter: 0.04 });
    // the road in, then two clean tracks
    paperPath(g, ROAD_IN, 0.62, "#CDBFA6", "rgba(120,100,76,0.5)");
    paperPath(g, TRACK_A, 0.62, "#D8CCB4", "rgba(70,111,122,0.55)");
    paperPath(g, TRACK_B, 0.62, "#D8CCB4", "rgba(189,128,101,0.6)");
    // printed track labels at the fork
    ctx.save();
    ctx.font = `italic 600 ${s * 0.2}px Georgia, serif`;
    ctx.fillStyle = "rgba(70,111,122,0.8)";
    ctx.translate(gx(3.4), gz(-0.55));
    ctx.rotate(-0.12);
    ctx.fillText("Planner", 0, 0);
    ctx.restore();
    ctx.save();
    ctx.font = `italic 600 ${s * 0.2}px Georgia, serif`;
    ctx.fillStyle = "rgba(160,96,70,0.85)";
    ctx.translate(gx(2.9), gz(2.95));
    ctx.rotate(0.5);
    ctx.fillText("No Planner", 0, 0);
    ctx.restore();
    folios(g, "1", "2");
  });
}

/* ------------------------------------------------------------------ prints ------------------------------------------ */

export function grid(w: number, h: number, wall: string, lit: string, seed: number, y0 = 0.45, crooked = 0) {
  return (p: Painter) => {
    const r = rng(seed);
    const cols = Math.max(2, Math.round(w / 0.3));
    const rows = Math.max(2, Math.round((h - y0 - 0.1) / 0.36));
    const cw = (w - 0.2) / cols;
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const x = -w / 2 + 0.1 + j * cw + cw * 0.18 + (r() - 0.5) * crooked;
        const y = y0 + i * 0.36 + (r() - 0.5) * crooked;
        p.rect(x, y, cw * 0.64, 0.22, (i + j + seed) % 4 === 0 ? lit : shade(wall, -0.3), 0.015, { lift: 0.35 });
      }
  };
}

export function paperStack(seed: number, n = 5): CardSpec {
  const r = rng(seed);
  const w = 0.55 + r() * 0.2;
  const pts: Pt[] = [[w / 2, 0]];
  const rows = n;
  for (let i = 0; i < rows; i++) {
    const y = (i + 1) * 0.11;
    const off = (r() - 0.5) * 0.08;
    pts.push([w / 2 + off, y - 0.05], [w / 2 + off, y]);
  }
  for (let i = rows - 1; i >= 0; i--) {
    const y = (i + 1) * 0.11;
    const off = (r() - 0.5) * 0.08;
    pts.push([-w / 2 + off, y], [-w / 2 + off, y - 0.05]);
  }
  pts.push([-w / 2, 0]);
  return {
    k: `eoe-stack-${seed}`,
    outline: pts,
    base: "#F6F1E6",
    seed,
    px: 256,
    print: (p) => {
      for (let i = 0; i < rows; i++) p.line([[-w / 2, (i + 1) * 0.11 - 0.02], [w / 2, (i + 1) * 0.11 - 0.02]], "#B8AC98", 0.012);
      p.rect(-0.08, rows * 0.11 - 0.09, 0.16, 0.06, C.terracotta, 0.01, { lift: 0.3 });
    },
  };
}

/* ------------------------------------------------------------------ landmarks --------------------------------------- */

function OldOffice() {
  const blocks = [
    { dx: -0.6, dz: 0.2, w: 1.2, d: 1.0, h: 2.1, rot: 0.12, wall: C.kraft },
    { dx: 0.55, dz: -0.15, w: 1.0, d: 0.9, h: 2.7, rot: -0.1, wall: C.grey },
    { dx: 0.15, dz: 0.95, w: 0.9, d: 0.8, h: 1.3, rot: 0.22, wall: "#CDB9A0" },
  ];
  return (
    <Hotspot id="start">
      {blocks.map((b, i) => (
        <Pop key={i} at={[L.start.x + b.dx, L.start.z + b.dz]} rotY={b.rot} pivotZ={-b.d / 2} delay={i * 0.05}>
          <BoxFold
            k={`eoe-old-${i}`}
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
      {/* paperwork piled against the walls */}
      {[[-1.4, 0.9], [1.25, 0.7], [-0.2, 1.65]].map(([dx, dz], i) => (
        <Flat key={i} at={[L.start.x + dx, L.start.z + dz]} spec={paperStack(i + 1, 4 + i)} rotY={(i - 1) * 0.3} />
      ))}
    </Hotspot>
  );
}

function ClockTower() {
  return (
    <Hotspot id="problem">
      <Pop at={[L.problem.x, L.problem.z]} pivotZ={-0.45}>
        <BoxFold
          k="eoe-clock"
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
      {/* stacks of forms with deadline tags */}
      {[[-1.05, 0.55, 6], [0.95, 0.65, 5], [-0.4, 1.35, 4], [0.55, 1.55, 3], [1.6, 1.25, 4]].map(([dx, dz, n], i) => (
        <Flat key={i} at={[L.problem.x + dx, L.problem.z + dz]} spec={paperStack(10 + i, n)} rotY={(i % 3) * 0.25 - 0.25} />
      ))}
      <Flat
        at={[L.problem.x + 1.35, L.problem.z - 0.35]}
        spec={signSpec("eoe-due", ["Due", "legal deadline"], { w: 1.05, h: 0.46, board: "#F3E3D6", inkColor: "#9B4E36", size: 0.17 })}
        rotY={-0.15}
      />
    </Hotspot>
  );
}

/** The mind map board: six asset categories branching from the stage. */
export function mindMapPrint(p: Painter) {
  const cx = 0, cy = 1.05;
  p.rect(-1.25, 0.25, 2.5, 1.6, "#F6F1E6", 0.04, { lift: 0.5 });
  const nodes: Pt[] = [[-0.85, 1.55], [0, 1.65], [0.85, 1.55], [-0.85, 0.55], [0, 0.45], [0.85, 0.55]];
  const cols = [C.teal, C.terracotta, C.mustard, C.slate, "#8A9A78", C.tealDark];
  nodes.forEach(([x, y]) => {
    p.line([[cx, cy], [x, y]], "#8C7E6C", 0.025);
    for (let j = 0; j < 2; j++) p.line([[x, y], [x + (x >= 0 ? 0.28 : -0.28), y + (j ? 0.1 : -0.1)]], "#B3A691", 0.016);
  });
  nodes.forEach(([x, y], i) => p.rect(x - 0.2, y - 0.08, 0.4, 0.16, cols[i], 0.05, { lift: 0.4 }));
  p.rect(cx - 0.3, cy - 0.11, 0.6, 0.22, C.ink, 0.06, { lift: 0.5 });
  p.rect(cx - 0.2, cy - 0.02, 0.4, 0.04, C.cream, 0.01);
}

function SurveyHut() {
  return (
    <Hotspot id="discovery">
      <Pop at={[L.discovery.x + 0.9, L.discovery.z - 0.5]} pivotZ={-0.5}>
        <BoxFold
          k="eoe-hut"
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
      <Pop at={[L.discovery.x - 0.5, L.discovery.z + 0.2]} rotY={0.12}>
        <Card
          k="eoe-mindmap"
          outline={[[-1.35, 0], [-1.2, 0], [-1.2, 0.2], [1.2, 0.2], [1.2, 0], [1.35, 0], [1.35, 1.95], [-1.35, 1.95]]}
          base="#806B53"
          print={mindMapPrint}
          px={1024}
        />
      </Pop>
    </Hotspot>
  );
}

function Fork() {
  const post: Pt[] = [[-0.06, 0], [0.06, 0], [0.06, 1.7], [-0.06, 1.7]];
  return (
    <Hotspot id="decisions">
      <Pop at={[L.decisions.x, L.decisions.z]}>
        <Card k="eoe-forkpost" outline={post} base="#6F5A47" />
        {/* two arrows: up the hill to the steps, and down the lane */}
        <Card
          k="eoe-arrow-a"
          outline={[[0, 0], [1.2, 0], [1.42, 0.17], [1.2, 0.34], [0, 0.34]]}
          base="#E1EAEA"
          print={(p) => p.text("Planner", 0.62, 0.17, 0.17, C.tealDark, { weight: 700 })}
          px={512}
          position={[0.05, 1.3, 0.04]}
          rotation={[0, 0.35, 0.05]}
        />
        <Card
          k="eoe-arrow-b"
          outline={[[0, 0], [1.4, 0], [1.62, 0.17], [1.4, 0.34], [0, 0.34]]}
          base="#F3E3D6"
          print={(p) => p.text("No Planner", 0.72, 0.17, 0.16, "#9B4E36", { weight: 700 })}
          px={512}
          position={[0.05, 0.85, -0.04]}
          rotation={[0, -0.45, -0.05]}
        />
      </Pop>
      <Flat at={[L.decisions.x - 0.75, L.decisions.z + 0.45]} spec={bushSpec(2, TEAL, 0.8)} />
    </Hotspot>
  );
}

function StepAvenue() {
  const steps = [10, 11, 12, 13, 14, 15];
  const walls = [C.cream, "#DCE4E2", C.cream, "#E7DCCB", C.cream, "#DCE4E2"];
  return (
    <Hotspot id="execution">
      {steps.map((n, i) => {
        const h = 1.15 + i * 0.12;
        const wall = walls[i];
        return (
          <Pop key={n} at={[2.55 + i * 1.08, L.execution.z + (i % 2) * 0.12]} pivotZ={-0.4} delay={i * 0.06}>
            <BoxFold
              k={`eoe-step-${n}`}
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
    </Hotspot>
  );
}

function Bank() {
  return (
    <Hotspot id="outcome">
      <Pop at={[L.outcome.x, L.outcome.z]} pivotZ={-0.7}>
        <BoxFold
          k="eoe-bank"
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
          k="eoe-bank-flag"
          outline={[[-0.03, 0], [0.03, 0], [0.03, 0.64], [0.5, 0.78], [0.03, 0.9], [-0.03, 0.9]]}
          base={C.mustard}
          print={(p) => p.rect(-0.03, 0, 0.06, 0.9, "#5B4636", 0, { lift: 0.3 })}
          position={[0, 2.5, -0.2]}
        />
      </Pop>
      <Flat at={[L.outcome.x - 0.1, L.outcome.z + 1.25]} spec={fenceSpec(2, 2.4, "#F1EADC")} />
    </Hotspot>
  );
}

/* ------------------------------------------------------------------ the world --------------------------------------- */

export function EoeWorld() {
  const fill = useMemo(() => {
    const roads = [ROAD_IN, TRACK_A, TRACK_B];
    const keep: Keepout[] = [
      ...roads.map((path) => ({ path, r: 0.62 })),
      { x: L.start.x, z: L.start.z + 0.4, r: 2.1 },
      { x: L.problem.x, z: L.problem.z + 0.6, r: 1.9 },
      { x: L.discovery.x, z: L.discovery.z, r: 1.9 },
      { x: L.decisions.x + 0.4, z: L.decisions.z + 0.4, r: 2.1 },
      { path: [[2.2, L.execution.z], [8.6, L.execution.z]], r: 0.9 },
      { x: L.outcome.x - 0.3, z: L.outcome.z + 0.5, r: 2.2 },
    ];
    return scatter(9, 58, { x0: -8.6, x1: 8.6, z0: -4.6, z1: 5.6 }, keep, 0.72);
  }, []);

  return (
    <group>
      {/* layered back hills, cooler toward the clear side */}
      {[
        { z: -5.75, h: 2.2 },
        { z: -5.35, h: 1.6 },
        { z: -4.95, h: 1.05 },
      ].map((row, ri) =>
        [-7.0, -2.6, 2.2, 6.8].map((x, i) => (
          <Flat
            key={`${ri}-${i}`}
            at={[x + (ri % 2) * 1.3 - 0.6, row.z]}
            spec={hillSpec(30 + ri * 7 + i, 4.1 - ri * 0.4, row.h, x < 0 ? ["#BDB5A2", "#AEA591", "#A09784"][ri] : ["#A9BDB8", "#93AAA5", "#7E9A93"][ri])}
          />
        )),
      )}

      <OldOffice />
      <ClockTower />
      <SurveyHut />
      <Fork />
      <StepAvenue />
      <Bank />

      {/* lamps only on the clear side: order arrives with the tracks */}
      {[[2.3, -0.2], [4.5, -0.6], [6.7, -0.6], [3.4, 2.9], [8.7, 0.3]].map(([x, z], i) => (
        <Pop key={`lamp-${i}`} at={[x, z]}>
          <Card {...lampSpec(i, "#3F4E52")} backPrint />
        </Pop>
      ))}

      {fill.map(([x, z], i) => {
        const left = x < 0;
        const near = Math.min(distToPath(x, z, ROAD_IN), distToPath(x, z, TRACK_A), distToPath(x, z, TRACK_B));
        const kind = i % 8;
        if (left && kind < 3) return <Flat key={i} at={[x, z]} spec={paperStack(30 + i, 2 + (i % 4))} rotY={(i % 5) * 0.3 - 0.6} />;
        if (kind === 0 || kind === 4) return <Tree key={i} at={[x, z]} seed={i} g={left ? SAGE : TEAL} scale={0.85 + (i % 3) * 0.1} />;
        if (kind === 2 && !left) return <Pine key={i} at={[x, z]} seed={i} g={TEAL} scale={0.85} />;
        if (kind === 3 || kind === 6 || near < 1.1) return <Flat key={i} at={[x, z]} spec={bushSpec(i % 6, left ? SAGE : TEAL)} rotY={(i % 3) * 0.15 - 0.15} />;
        return <Flat key={i} at={[x, z]} spec={rockSpec(i % 5, left ? "#B3AA9A" : "#A8B3B0")} rotY={(i % 4) * 0.2 - 0.3} />;
      })}

      <Birds count={3} seed={9} center={[2, -1]} color="#3F4E52" />
    </group>
  );
}

