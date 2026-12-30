"use client";

// AI Trip Planning: a freeway. Four lanes run from the reader to the far edge of the right page under an overhead
// sign gantry (the focal piece), with cars driving both ways. The left page is the exit: a scenic route along the
// front with cars passing in profile, a route billboard, a gas canopy, exit signs and power lines under the mesas.

import { BoxFold, Card, Hotspot, Pop, type CardSpec } from "../pieces";
import { shade, type Pt } from "../paper";
import { Flat, hillSpec, makeGround, type Ground } from "../kit";
import { Bar } from "../journey/bicycle";
import { OpenSign, type CoverView } from "./previews";
import { EsmeWatching } from "../avatar/roles";
import { Travel, box, ellipse, fillPoly, strokeLine } from "./craft";

const T = {
  paper: "#EEE7D8",
  verge: "#D8CBA6",
  asphalt: "#5F6368",
  asphaltLight: "#6E7277",
  white: "#F4F1EA",
  yellow: "#E9C35B",
  green: "#2F6A4E",
  greenDark: "#234F3B",
  steel: "#8F969C",
  steelDark: "#6B7277",
  accent: "#6E8A9E",
  mesa: ["#D9A77E", "#C98F68", "#E3BC98"],
  ink: "#26302C",
};

export const TRIP_VIEW: CoverView = {
  target: [0.9, 1.4, -0.4], dist: 25, pitch: 0.5, yaw: -0.02,
  portrait: { target: [4.6, 1.6, -0.6], dist: 21, pitch: 0.46, yaw: -0.04 },
};
export const TRIP_ANCHORS: Record<string, [number, number, number]> = { open: [-2.35, 1.6, 2.15], summary: [5, 2.4, -1.2] };

/* the freeway on the right page runs along z; the scenic route on the left page runs along x */
const FWY = { x0: 2.3, x1: 7.7, mid: 5.0 };
const LANES = { south: [3.0, 4.3], north: [5.7, 7.0] };
const ROUTE_Z = 3.75;

export function paintTrip() {
  return makeGround(1201, T.paper, (g: Ground) => {
    // dry verges either side of both roads
    fillPoly(g, [[-9, -6], [9, -6], [9, 6], [-9, 6]], T.verge, 0.55);
    // the freeway, shoulder to shoulder, the full depth of the right page
    fillPoly(g, [[FWY.x0 - 0.25, -6], [FWY.x1 + 0.25, -6], [FWY.x1 + 0.25, 6], [FWY.x0 - 0.25, 6]], "#B9B2A4");
    fillPoly(g, [[FWY.x0, -6], [FWY.x1, -6], [FWY.x1, 6], [FWY.x0, 6]], T.asphalt);
    fillPoly(g, [[FWY.mid - 0.16, -6], [FWY.mid + 0.16, -6], [FWY.mid + 0.16, 6], [FWY.mid - 0.16, 6]], "#A9A397");
    // edge lines, the double yellow either side of the median, dashed lane lines
    strokeLine(g, [[FWY.x0 + 0.1, -6], [FWY.x0 + 0.1, 6]], T.white, 0.05);
    strokeLine(g, [[FWY.x1 - 0.1, -6], [FWY.x1 - 0.1, 6]], T.white, 0.05);
    strokeLine(g, [[FWY.mid - 0.22, -6], [FWY.mid - 0.22, 6]], T.yellow, 0.04);
    strokeLine(g, [[FWY.mid + 0.22, -6], [FWY.mid + 0.22, 6]], T.yellow, 0.04);
    for (const x of [3.65, 6.35]) strokeLine(g, [[x, -6], [x, 6]], T.white, 0.05, [0.45, 0.55]);
    // the exit ramp peels off the southbound lanes toward the gutter, and becomes the scenic route on the left page
    const ramp: Pt[] = [[2.6, 1.2], [1.6, 2.4], [0.6, 3.2], [-0.6, ROUTE_Z - 0.1], [-2, ROUTE_Z]];
    strokeLine(g, ramp, "#B9B2A4", 1.15);
    strokeLine(g, ramp, T.asphalt, 0.95);
    strokeLine(g, [[-9.2, ROUTE_Z], [-2, ROUTE_Z]], "#B9B2A4", 1.35);
    strokeLine(g, [[-9.2, ROUTE_Z], [-2, ROUTE_Z]], T.asphalt, 1.15);
    strokeLine(g, [[-9.2, ROUTE_Z], [-0.6, ROUTE_Z - 0.04]], T.yellow, 0.04, [0.4, 0.4]);
    // gore markings where the ramp leaves
    for (let i = 0; i < 5; i++) strokeLine(g, [[2.25 - i * 0.12, 0.9 + i * 0.22], [2.55 - i * 0.12, 1.25 + i * 0.22]], T.white, 0.035);
    // a parking apron under the gas canopy and the billboard's gravel pad
    fillPoly(g, [[-8.4, -1.7], [-3.9, -1.7], [-3.6, 1.3], [-8.6, 1.4]], "#C9C2B5");
    strokeLine(g, [[-8.2, 1.4], [-6.8, ROUTE_Z - 0.6]], "#C9C2B5", 0.7);
    // arrows on the freeway lanes
    for (const [x, z, d] of [[3.0, 3.8, 1], [4.3, -2.2, 1], [5.7, 2.6, -1], [7.0, -3.4, -1]] as const) {
      fillPoly(g, [[x - 0.08, z - 0.45 * d], [x + 0.08, z - 0.45 * d], [x + 0.08, z], [x + 0.2, z], [x, z + 0.32 * d], [x - 0.2, z], [x - 0.08, z]], T.white, 0.85);
    }
  });
}

/* ------------------------------------------------------------------ cars --------------------------------------------- */

const CAR_COLS = ["#C5533F", "#3E6E8E", "#E1B54F", "#F1ECE2", "#4C7A5C", "#8D5A7A", "#2F3A44"];

/** A car seen from its ends, driving along z: body and cabin are folded boxes; the +z face is its front or rear. */
function BoxCar({ col, toward, k }: { col: string; toward: boolean; k: string }) {
  const lights = (p: Parameters<NonNullable<CardSpec["print"]>>[0]) => {
    const c = toward ? "#FFF3C4" : "#D8402F";
    p.rect(-0.27, 0.15, 0.13, 0.07, c, 0.02, { lift: 0.4 });
    p.rect(0.14, 0.15, 0.13, 0.07, c, 0.02, { lift: 0.4 });
    p.rect(-0.12, 0.05, 0.24, 0.07, toward ? "#3A3F44" : "#F1EEE4", 0.01);
  };
  return (
    <group>
      <BoxFold k={`${k}-body`} w={0.62} d={1.15} h={0.3} wall={col} roof={shade(col, -0.08)} facade={lights}
        sidePrint={(p) => {
          for (const x of [-0.34, 0.34]) p.circle(x, 0.06, 0.1, "#2A2C2E", { lift: 0.5 });
        }} seed={7} />
      <group position={[0, 0.3, toward ? -0.08 : 0.08]}>
        <BoxFold k={`${k}-cab`} w={0.54} d={0.6} h={0.22} wall={shade(col, 0.08)} roof={col}
          facade={(p) => p.rect(-0.23, 0.04, 0.46, 0.16, "#9FB9C8", 0.03, { lift: 0.3 })}
          sidePrint={(p) => p.rect(-0.25, 0.04, 0.5, 0.15, "#9FB9C8", 0.03)} seed={8} />
      </group>
    </group>
  );
}

/** A car in profile (the scenic route runs across the reader's view). */
function profileSpec(k: string, col: string, dir: 1 | -1): CardSpec {
  const o: Pt[] = [[-0.62, 0.0], [0.62, 0.0], [0.64, 0.3], [0.5, 0.36], [0.26, 0.38], [0.12, 0.58], [-0.3, 0.58], [-0.46, 0.38], [-0.62, 0.34]];
  return {
    k,
    outline: dir === 1 ? o : o.map(([x, y]) => [-x, y] as Pt).reverse(),
    base: col,
    px: 256,
    print: (p) => {
      const f = (x: number) => x * dir;
      p.poly([[f(0.09), 0.4], [f(-0.06), 0.4], [f(-0.06), 0.55], [f(0.06), 0.55]].map(([a, b]) => [a, b] as Pt), "#A9C2D0", { lift: 0.3 });
      p.poly([[f(-0.1), 0.4], [f(-0.4), 0.4], [f(-0.28), 0.55], [f(-0.1), 0.55]].map(([a, b]) => [a, b] as Pt), "#A9C2D0", { lift: 0.3 });
      p.rect(f(0.56) - 0.04, 0.24, 0.08, 0.05, "#FFF0B8", 0.01);
      p.rect(f(-0.6) - 0.03, 0.24, 0.06, 0.05, "#D8402F", 0.01);
      for (const x of [-0.36, 0.36]) {
        p.circle(x, 0.13, 0.13, "#2A2C2E", { lift: 0.5 });
        p.circle(x, 0.13, 0.05, "#B9BDC0");
      }
    },
  };
}

/* ------------------------------------------------------------------ the gantry (focal) ------------------------------- */

function gantrySpec(): CardSpec {
  const W = FWY.x1 - FWY.x0 + 0.5, H = 2.75, leg = 0.16, beamY = 1.95;
  const L = -W / 2, R = W / 2;
  return {
    k: "trip-gantry",
    // two legs and the truss between them
    outline: [
      [L, 0], [L + leg, 0], [L + leg, beamY], [R - leg, beamY], [R - leg, 0], [R, 0], [R, H], [L, H],
    ],
    base: T.steel,
    px: 1024,
    print: (p) => {
      // truss
      for (let x = L + 0.3; x < R - 0.3; x += 0.32) p.line([[x, beamY + 0.02], [x + 0.16, H - 0.04]], T.steelDark, 0.02, 0.8);
      // three signs hung on the truss
      const sign = (cx: number, w: number, top: string, mid: string, bot: string, arrow?: "down" | "up-right") => {
        p.rect(cx - w / 2, beamY - 0.02, w, 0.82, T.green, 0.05, { lift: 0.6 });
        p.rect(cx - w / 2 + 0.04, beamY + 0.02, w - 0.08, 0.74, T.green, 0.04);
        p.line([[cx - w / 2 + 0.05, beamY + 0.03], [cx + w / 2 - 0.05, beamY + 0.03], [cx + w / 2 - 0.05, beamY + 0.75], [cx - w / 2 + 0.05, beamY + 0.75], [cx - w / 2 + 0.05, beamY + 0.03]], T.white, 0.018);
        p.text(top, cx, beamY + 0.6, 0.13, T.white, { weight: 700 });
        p.text(mid, cx, beamY + 0.4, 0.17, T.white, { weight: 700 });
        p.text(bot, cx, beamY + 0.18, 0.11, T.white, { weight: 600 });
        if (arrow === "down")
          for (const dx of [-w * 0.32, w * 0.32]) p.poly([[cx + dx - 0.05, beamY + 0.38], [cx + dx + 0.05, beamY + 0.38], [cx + dx + 0.05, beamY + 0.24], [cx + dx + 0.1, beamY + 0.24], [cx + dx, beamY + 0.12], [cx + dx - 0.1, beamY + 0.24], [cx + dx - 0.05, beamY + 0.24]], T.white);
        if (arrow === "up-right") p.poly([[cx + w / 2 - 0.34, beamY + 0.12], [cx + w / 2 - 0.26, beamY + 0.12], [cx + w / 2 - 0.16, beamY + 0.26], [cx + w / 2 - 0.12, beamY + 0.2], [cx + w / 2 - 0.1, beamY + 0.38], [cx + w / 2 - 0.27, beamY + 0.35], [cx + w / 2 - 0.21, beamY + 0.31]], T.white);
      };
      sign(-1.35, 2.0, "EXIT 12", "Scenic Route", "next stop · 1 mile", "up-right");
      // the route shield between the signs
      p.layer(ellipse(0.22, 0.25, 0.0, beamY + 0.42), T.white, { lift: 0.5 });
      p.layer(ellipse(0.18, 0.21, 0.0, beamY + 0.42), "#2C4F86");
      p.text("1", 0, beamY + 0.38, 0.2, T.white, { weight: 800 });
      sign(1.35, 2.0, "MULTI-STOP", "Trip Planner", "plan by what you want to do", "down");
    },
  };
}

function Gantry() {
  return (
    <Hotspot id="gantry">
      <Pop at={[FWY.mid, -1.25]} name="trip-gantry" focal delay={0.08}>
        <Card {...gantrySpec()} />
        {/* the footings, either side of the freeway */}
        {[FWY.x0 - 0.17, FWY.x1 + 0.17].map((x) => (
          <group key={x} position={[x - FWY.mid, 0, 0]}>
            <BoxFold k="trip-footing" w={0.34} d={0.34} h={0.18} wall="#BDB6A8" roof="#CFC8BA" />
          </group>
        ))}
      </Pop>
    </Hotspot>
  );
}

/* ------------------------------------------------------------------ roadside -------------------------------------------- */

/** Freeway lights along the shoulders: a pole and a curved arm over the lanes. */
function lightSpec(k: string, dir: 1 | -1): CardSpec {
  const o: Pt[] = [[-0.04, 0], [0.04, 0], [0.04, 1.9], [0.5, 2.05], [0.6, 2.0], [0.62, 2.08], [0.52, 2.13], [-0.04, 1.98]];
  return { k, outline: dir === 1 ? o : o.map(([x, y]) => [-x, y] as Pt).reverse(), base: T.steelDark, px: 192, print: (p) => p.rect(dir * 0.56 - 0.07, 1.99, 0.14, 0.05, "#FFF1BE", 0.01) };
}

/** A reflector post: white with an amber or white reflector. */
const delineator = (k: string): CardSpec => ({ k, outline: box(0.06, 0.34), base: T.white, px: 64, print: (p) => p.rect(-0.025, 0.25, 0.05, 0.06, "#E99A3C") });

function exitSign(): CardSpec {
  const w = 2.0, h = 1.0, leg = 0.9;
  return {
    k: "trip-exit-sign",
    outline: [[-0.75, 0], [-0.66, 0], [-0.66, leg], [0.66, leg], [0.66, 0], [0.75, 0], [0.75, leg], [w / 2, leg], [w / 2, leg + h], [-w / 2, leg + h], [-w / 2, leg], [-0.75, leg]],
    base: T.steelDark,
    px: 640,
    print: (p) => {
      p.rect(-w / 2, leg, w, h, T.green, 0.06, { lift: 0.5 });
      p.line([[-w / 2 + 0.05, leg + 0.05], [w / 2 - 0.05, leg + 0.05], [w / 2 - 0.05, leg + h - 0.05], [-w / 2 + 0.05, leg + h - 0.05], [-w / 2 + 0.05, leg + 0.05]], T.white, 0.018);
      p.rect(-w / 2 + 0.08, leg + h - 0.26, 0.62, 0.2, "#E9C35B", 0.02);
      p.text("EXIT 12", -w / 2 + 0.39, leg + h - 0.16, 0.11, T.ink, { weight: 800 });
      p.text("Scenic Route", 0, leg + 0.52, 0.17, T.white, { weight: 700 });
      p.text("Overlook · Gas · Food", 0, leg + 0.28, 0.11, T.white, { weight: 600 });
    },
  };
}

function billboardSpec(): CardSpec {
  const w = 4.0, h = 1.55, leg = 1.15;
  return {
    k: "trip-billboard",
    outline: [[-1.35, 0], [-1.2, 0], [-1.2, leg], [1.2, leg], [1.2, 0], [1.35, 0], [1.35, leg], [w / 2, leg], [w / 2, leg + h], [-w / 2, leg + h], [-w / 2, leg], [-1.35, leg]],
    base: "#6A5A4A",
    px: 1024,
    print: (p) => {
      p.rect(-w / 2, leg, w, h, "#F5EFE2", 0.03, { lift: 0.6 });
      p.rect(-w / 2 + 0.06, leg + 0.06, w * 0.47, h - 0.12, T.accent, 0.03);
      p.text("WHERE TO NEXT?", -w / 2 + 0.06 + w * 0.235, leg + h - 0.42, 0.2, "#FFFFFF", { weight: 800 });
      p.text("an AI trip planner", -w / 2 + 0.06 + w * 0.235, leg + h - 0.72, 0.13, "#EAF1F4", { weight: 600 });
      p.text("multi-stop trips from", -w / 2 + 0.06 + w * 0.235, leg + 0.48, 0.11, "#EAF1F4", { weight: 500 });
      p.text("what you want to do", -w / 2 + 0.06 + w * 0.235, leg + 0.3, 0.11, "#EAF1F4", { weight: 500 });
      // a printed route with three stops
      const r: Pt[] = [[0.3, leg + 0.3], [0.8, leg + 0.75], [1.3, leg + 0.5], [1.75, leg + 1.15]];
      p.line(r, "#C9C0AE", 0.08);
      p.line(r, T.accent, 0.035);
      r.forEach(([x, y], i) => {
        p.circle(x, y + 0.08, 0.09, i === r.length - 1 ? "#C5533F" : "#2F6A4E", { lift: 0.4 });
        p.text(String(i + 1), x, y + 0.06, 0.09, "#FFFFFF", { weight: 800 });
      });
      // catwalk lights
      for (const x of [-1.4, 0, 1.4]) p.rect(x - 0.08, leg + h - 0.02, 0.16, 0.06, "#4A4038", 0.01);
    },
  };
}

function gasCanopy() {
  return (
    <Pop at={[-6.1, -0.2]} name="trip-gas" delay={0.12} pivotZ={-0.9}>
      {/* four columns under a flat canopy with a lit fascia */}
      {[[-1.35, -0.75], [1.35, -0.75], [-1.35, 0.75], [1.35, 0.75]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <BoxFold k="trip-gas-col" w={0.16} d={0.16} h={1.2} wall="#E9E4DA" roof="#E9E4DA" />
        </group>
      ))}
      <group position={[0, 1.2, 0]}>
        <BoxFold k="trip-gas-canopy" w={3.3} d={2.0} h={0.22} wall="#F4F1EA" roof="#E6E1D8"
          facade={(p) => {
            p.rect(-1.65, 0.02, 3.3, 0.08, "#C5533F");
            p.text("GAS · FOOD · EV CHARGING", 0, 0.16, 0.08, "#2F3A44", { weight: 800 });
          }}
          sidePrint={(p) => p.rect(-1.0, 0.02, 2.0, 0.08, "#C5533F")} seed={21} />
      </group>
      {/* pumps on their island */}
      {[-0.65, 0.65].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <BoxFold k="trip-pump" w={0.36} d={0.26} h={0.62} wall="#3E6E8E" roof="#2F5672"
            facade={(p) => {
              p.rect(-0.12, 0.36, 0.24, 0.16, "#DDE7EC", 0.02, { lift: 0.3 });
              p.rect(-0.14, 0.08, 0.28, 0.06, "#E9C35B");
            }} seed={22} />
        </group>
      ))}
    </Pop>
  );
}

/** A tall price sign by the apron. */
function priceSign(): CardSpec {
  return {
    k: "trip-gas-sign",
    outline: [[-0.06, 0], [0.06, 0], [0.06, 1.7], [0.42, 1.7], [0.42, 2.65], [-0.42, 2.65], [-0.42, 1.7], [-0.06, 1.7]],
    base: "#4A4038",
    px: 384,
    print: (p) => {
      p.rect(-0.42, 1.7, 0.84, 0.95, "#F4F1EA", 0.04, { lift: 0.5 });
      p.rect(-0.38, 2.28, 0.76, 0.32, "#C5533F", 0.03);
      p.text("GAS", 0, 2.4, 0.15, "#FFFFFF", { weight: 800 });
      for (let i = 0; i < 3; i++) p.rect(-0.32, 1.78 + i * 0.16, 0.64, 0.11, "#2F3A44", 0.01);
    },
  };
}

/** Wooden power poles marching along the back, wires sagging between them. */
function PowerLine() {
  const xs = [-8.3, -6.1, -3.9, -1.7];
  const top = 2.0;
  return (
    <Pop at={[-5.0, -4.6]} name="trip-powerline" delay={0.2}>
      {xs.map((x) => (
        <group key={x} position={[x + 5.0, 0, 0]}>
          <Bar k="trip-pole" a={[0, 0.04]} b={[0, top + 0.1]} w={0.08} color="#7B6250" />
          <Bar k="trip-arm" a={[-0.32, top - 0.05]} b={[0.32, top - 0.05]} w={0.05} color="#7B6250" />
        </group>
      ))}
      {xs.slice(1).map((x, i) => {
        const a = xs[i] + 5.0, b = x + 5.0, m = (a + b) / 2;
        return [-0.28, 0.28].map((o) => (
          <group key={`${x}${o}`}>
            <Bar k="trip-wire" a={[a + o, top - 0.05]} b={[m + o, top - 0.28]} w={0.012} color="#3A3330" t={0.008} />
            <Bar k="trip-wire" a={[m + o, top - 0.28]} b={[b + o, top - 0.05]} w={0.012} color="#3A3330" t={0.008} />
          </group>
        ));
      })}
    </Pop>
  );
}

/** A guard rail along the ramp's outer edge. */
function guardRailSpec(len: number): CardSpec {
  return {
    k: `trip-rail-${len}`,
    outline: [[-len / 2, 0], [len / 2, 0], [len / 2, 0.34], [-len / 2, 0.34]],
    base: "#B7BCC0",
    px: 512,
    print: (p) => {
      p.rect(-len / 2, 0.18, len, 0.12, "#D5D9DC", 0.02, { lift: 0.4 });
      for (let x = -len / 2 + 0.1; x < len / 2; x += 0.5) p.rect(x - 0.02, 0, 0.04, 0.2, "#7E858A");
    },
  };
}

/* ------------------------------------------------------------------ the world ---------------------------------------- */

export function TripCoverWorld() {
  return (
    <>
      {/* mesas along the far edge, warm and dry: no forest */}
      {[[-6.6, 4.4, 1.9, 0], [-2.6, 3.6, 1.5, 1], [2.6, 4.0, 2.3, 2], [6.8, 4.0, 1.7, 0]].map(([x, w, h, c], i) => (
        <Flat key={`m${i}`} at={[x, -5.75]} spec={hillSpec(1210 + i, w, h, T.mesa[c])} />
      ))}
      <Gantry />
      {/* traffic, both directions, two lanes each */}
      {LANES.south.map((x, li) =>
        [0, 0.5].map((ph, j) => (
          <Travel key={`s${x}${j}`} at={[x, 0]} name={`trip-car-s${li}${j}`} axis="z" from={-4.9} to={4.9} speed={1.2 + li * 0.25} phase={ph + li * 0.2}>
            <BoxCar col={CAR_COLS[(li * 2 + j) % CAR_COLS.length]} toward k={`trip-car-s${(li * 2 + j) % 4}`} />
          </Travel>
        )),
      )}
      {LANES.north.map((x, li) =>
        [0, 0.5].map((ph, j) => (
          <Travel key={`n${x}${j}`} at={[x, 0]} name={`trip-car-n${li}${j}`} axis="z" from={4.9} to={-4.9} speed={1.1 + li * 0.3} phase={ph + 0.1 + li * 0.35}>
            <BoxCar col={CAR_COLS[(li * 2 + j + 3) % CAR_COLS.length]} toward={false} k={`trip-car-n${(li * 2 + j) % 4}`} />
          </Travel>
        )),
      )}
      {/* shoulder lights and reflector posts */}
      {[-4.4, -0.2, 3.6].map((z, i) => (
        <group key={`l${i}`}>
          <Flat at={[FWY.x0 - 0.45, z]} spec={lightSpec("trip-light-r", 1)} />
          <Flat at={[FWY.x1 + 0.45, z + 1.4]} spec={lightSpec("trip-light-l", -1)} />
        </group>
      ))}
      {[-5.2, -3.4, -2.6, 1.6, 2.6, 4.6, 5.4].map((z, i) => (
        <Flat key={`d${i}`} at={[FWY.x1 + 0.35, z]} spec={delineator("trip-delin")} />
      ))}
      {/* the ramp's guard rail, and the exit sign where it leaves */}
      <Pop at={[1.45, 3.35]} rotY={0.68} name="trip-rail">
        <Card {...guardRailSpec(2.2)} />
      </Pop>
      <Flat at={[1.35, 1.0]} rotY={-0.25} spec={exitSign()} />
      {/* Esme beside the exit sign, watching the traffic go by */}
      <Pop at={[0.35, 1.55]} name="trip-esme" delay={0.12}>
        <group rotation={[0, 0.45, 0]}>
          <EsmeWatching height={1.6} period={5} />
        </group>
      </Pop>
      {/* the left page: billboard, gas stop, power line */}
      <Hotspot id="billboard">
        <Flat at={[-4.9, -3.2]} spec={billboardSpec()} />
      </Hotspot>
      {gasCanopy()}
      <Flat at={[-3.7, -0.9]} spec={priceSign()} />
      <PowerLine />
      {/* cars on the scenic route, in profile */}
      {[[0, 1, 0.55], [0.5, 1, 0.55], [0.25, -1, 0.5]].map(([ph, dir, sp], i) => (
        <Travel key={`r${i}`} at={[-5.0, ROUTE_Z + (dir === 1 ? 0.25 : -0.25)]} name={`trip-route-car-${i}`} axis="x" from={dir === 1 ? -3.7 : 3.7} to={dir === 1 ? 3.7 : -3.7} speed={sp} phase={ph}>
          <Card {...profileSpec(`trip-pcar-${i}`, CAR_COLS[(i * 3 + 1) % CAR_COLS.length], dir as 1 | -1)} />
        </Travel>
      ))}
      {/* the parked car at the pumps */}
      <Pop at={[-6.1, 0.85]} name="trip-parked">
        <Card {...profileSpec("trip-pcar-parked", "#E1B54F", 1)} />
      </Pop>
      {/* cones closing the hard shoulder */}
      {[4.2, 4.7, 5.2].map((z, i) => (
        <Flat key={`c${i}`} at={[FWY.x0 + 0.18, z]} spec={{ k: "trip-cone", outline: [[-0.1, 0], [0.1, 0], [0.03, 0.3], [-0.03, 0.3]], base: "#E8763A", px: 64, print: (p) => p.rect(-0.07, 0.12, 0.14, 0.05, "#F4F1EA") }} />
      ))}
      <Flat at={[-7.6, 2.3]} spec={{
        k: "trip-route-shield",
        outline: [[-0.04, 0], [0.04, 0], [0.04, 0.8], [0.3, 0.8], [0.34, 1.2], [0.2, 1.42], [0, 1.36], [-0.2, 1.42], [-0.34, 1.2], [-0.3, 0.8], [-0.04, 0.8]],
        base: "#2C4F86",
        px: 256,
        print: (p) => {
          p.text("ROUTE", 0, 1.22, 0.07, "#FFFFFF", { weight: 700 });
          p.text("1", 0, 0.98, 0.22, "#FFFFFF", { weight: 800 });
        },
      }} />
      <OpenSign at={[-2.35, 2.15]} rotY={0.1} k="trip-cv-open" board="#F4F1EA" ink={T.greenDark} post="#6B7277" />
    </>
  );
}
