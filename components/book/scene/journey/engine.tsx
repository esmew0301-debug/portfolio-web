"use client";

// The project journey engine. A project supplies a JourneyDef (road, milestone stops, its own traveller, printed
// scenery, backdrop and landmarks); the engine prints the ground across the spread and the fold-out panels, places
// the numbered signposts, moves the traveller along the road and reports arrivals. Every world brings its own
// character and scenery: the engine only knows the road. The book controller owns the camera and the
// fold-out; both read the shared JourneyRuntime.

import { createContext, useContext, useMemo, useRef, type ComponentType, type MutableRefObject, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Card, Pop, RiseContext, stripY, type CardSpec } from "../pieces";
import { shade, type Pt } from "../paper";
import { Flat, SAGE, Tree, bushSpec, distToPath, hillSpec, makeGround, paperPath, rockSpec, scatter, type Greens, type Ground, type Keepout } from "../kit";
import { type RiderMotion } from "./bicycle";
import { Route } from "./route";

export type JourneyDef = {
  key: string;
  seed: number;
  paper: string;
  /** Fold-out panels beyond the book's right edge (each one page wide). */
  panels: number;
  /** Road control points, left to right, in world units (x from -9 to 9 + 9 * panels). */
  road: Pt[];
  /** x of each milestone stop on the road. */
  stops: number[];
  /** The traveller, modelled facing +x (the direction of travel); `motion` drives wheels, legs, kicks. */
  Character: ComponentType<{ motion: MutableRefObject<RiderMotion> }>;
  roadStyle: { color: string; dash: string };
  /** Signpost colours: number disc for upcoming / active / completed. */
  signs: { post: string; upcoming: string; active: string; done: string; ink: string; shape?: SignShape };
  /** Printed scenery under the road, in world coordinates. */
  paint: (g: Ground) => void;
  /** Pop-up landmarks; wrap each in <Hotspot id={`m${i}`}> to make it a milestone target. */
  Landmarks: ComponentType;
  /** Scenery behind everything (mountains, a skyline). Replaces the default rolling hills. */
  Backdrop?: ComponentType;
  /** Areas the scattered fill keeps clear of. */
  keep: Keepout[];
  /** Fill colour family at x. */
  greens: (x: number) => Greens;
  /**
   * Custom fill piece. `front` is true on the camera's side of the road (keep those low); return null for nothing,
   * undefined for the default tree / bush / rock.
   */
  fill?: (x: number, z: number, i: number, at: { front: boolean; near: number }) => ReactNode | null | undefined;
  /** How far a fill piece reaches (its widest card's half-width), so tall filler never cuts through its neighbours. */
  fillReach?: (x: number, z: number, i: number, at: { front: boolean; near: number }) => number;
  hill?: (x: number, row: number) => string;
  fillCount: number;
  /** How far the follow camera lifts its gaze at road position x, to take in a tall landmark (0 = none). */
  lift?: (x: number) => number;
};

/* ------------------------------------------------------------------ runtime ----------------------------------------- */

export type JourneyRuntime = {
  /** Milestone the visitor asked for. */
  want: number;
  /** False during the arrival intro: the rider waits at the first stop. */
  ready: boolean;
  /** Distance along the road (-1 = not placed yet). */
  s: number;
  pos: [number, number];
  /** Travel direction for the camera lead. */
  dir: 1 | -1;
  moving: boolean;
  /** Milestone the rider is stopped at (-1 while riding). */
  at: number;
  visited: boolean[];
  reduced: boolean;
  onArrive: (i: number) => void;
  onDepart: () => void;
};

export const newRuntime = (): JourneyRuntime => ({
  want: 0,
  ready: false,
  s: -1,
  pos: [0, 0],
  dir: 1,
  moving: false,
  at: -1,
  visited: [],
  reduced: false,
  onArrive: () => {},
  onDepart: () => {},
});

/** Reads the live runtime (a getter, so frame callbacks can update it in place). */
export const JourneyContext = createContext<(() => JourneyRuntime) | null>(null);

/** Furthest x of a journey world. */
export const journeyEnd = (def: JourneyDef) => 9 + 9 * def.panels;

/* ------------------------------------------------------------------ printing ---------------------------------------- */

const printed = new Map<string, { spread?: HTMLCanvasElement; panels: HTMLCanvasElement[] }>();

/**
 * The spread and each fold-out panel, printed from one world-space painter so roads and edges line up. Each canvas
 * is printed on first request, so the book can prepare them one at a time in idle moments.
 */
function painterFor(def: JourneyDef) {
  return (g: Ground) => {
    def.paint(g);
    paperPath(g, def.road, 0.66, def.roadStyle.color, def.roadStyle.dash);
    // a printed stop line across the road at each milestone
    const route = new Route(def.road);
    def.stops.forEach((x) => {
      const s = route.sAtX(x);
      const [px, pz] = route.at(s);
      const h = route.heading(s);
      const nx = Math.sin(h), nz = Math.cos(h); // across the road
      const { ctx, gx, gz, s: k } = g;
      ctx.save();
      ctx.strokeStyle = "rgba(252,247,236,0.95)";
      ctx.lineWidth = k * 0.07;
      ctx.setLineDash([k * 0.08, k * 0.06]);
      ctx.beginPath();
      ctx.moveTo(gx(px - nx * 0.3), gz(pz - nz * 0.3));
      ctx.lineTo(gx(px + nx * 0.3), gz(pz + nz * 0.3));
      ctx.stroke();
      ctx.restore();
    });
  };
}
function printedFor(def: JourneyDef) {
  let p = printed.get(def.key);
  if (!p) printed.set(def.key, (p = { panels: [] }));
  return p;
}
export function journeySpread(def: JourneyDef) {
  const p = printedFor(def);
  return (p.spread ??= makeGround(def.seed, def.paper, painterFor(def), { x0: -9, width: 18 }));
}
export function journeyPanel(def: JourneyDef, i: number) {
  const p = printedFor(def);
  return (p.panels[i] ??= makeGround(def.seed, def.paper, painterFor(def), { x0: 9 + 9 * i, width: 9 }));
}

/* ------------------------------------------------------------------ signposts --------------------------------------- */

type SignState = "upcoming" | "active" | "done";
/** disc: a round road sign · lantern: a hanging paper lantern · star: a pavement star on a post. */
export type SignShape = "disc" | "lantern" | "star";

/** The sign's head, centred on (0, H), going round from its bottom centre. */
function signHead(shape: SignShape, H: number, R: number): Pt[] {
  const n = 40;
  if (shape === "star")
    // starts at the inner notch at the bottom, so the post meets it there
    return Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? R * 1.25 : R * 0.52;
      return [Math.cos(a) * r, H + Math.sin(a) * r] as Pt;
    });
  if (shape === "lantern")
    return Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      // a squat oval with flat caps top and bottom
      const x = Math.cos(a) * R * 1.12, y = Math.sin(a) * R * 0.92;
      return [Math.max(-R * 1.12, Math.min(R * 1.12, x)), H + Math.max(-R * 0.82, Math.min(R * 0.82, y))] as Pt;
    });
  return Array.from({ length: 28 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 28) * Math.PI * 2;
    return [Math.cos(a) * R, H + Math.sin(a) * R] as Pt;
  });
}

function signSpecFor(def: JourneyDef, n: number, state: SignState): CardSpec {
  const shapeKind = def.signs.shape ?? "disc";
  const R = 0.3;
  const H = 1.25;
  const head = signHead(shapeKind, H, R);
  const bottom = head[0][1];
  // the post joins the head at its bottom
  const outline: Pt[] = [[-0.05, 0], [0.05, 0], [0.05, bottom + 0.01], ...head.slice(1), [-0.05, bottom + 0.01]];
  const col = state === "upcoming" ? def.signs.upcoming : state === "active" ? def.signs.active : def.signs.done;
  const ink = state === "upcoming" ? def.signs.ink : "#FBF6EA";
  return {
    k: `jsign-${def.key}-${shapeKind}-${n}-${state}`,
    outline,
    base: def.signs.post,
    px: 256,
    print: (p) => {
      if (shapeKind === "lantern") {
        p.layer(head, col, { lift: 0.5 });
        // ribs, gold caps, tassel
        for (const dx of [-0.2, 0, 0.2]) p.line([[dx * 1.2, H - R * 0.78], [dx * 1.2, H + R * 0.78]], shade(col, -0.18), 0.012, 0.6);
        p.rect(-0.16, H + R * 0.72, 0.32, 0.07, def.signs.post, 0.02, { lift: 0.4 });
        p.rect(-0.16, H - R * 0.79, 0.32, 0.07, def.signs.post, 0.02, { lift: 0.4 });
        p.circle(0, H, R * 0.55, shade(col, state === "upcoming" ? 0.3 : 0.12), { lift: 0.3 });
      } else if (shapeKind === "star") {
        p.layer(head, shade(def.signs.post, 0.25), { lift: 0.5 });
        p.layer(head.map(([x, y]) => [x * 0.82, H + (y - H) * 0.82] as Pt), col, { lift: 0.4 });
      } else {
        p.circle(0, H, R * 0.96, col, { lift: 0.5 });
        p.circle(0, H, R * 0.78, shade(col, state === "upcoming" ? 0.25 : 0.08), { lift: 0.3 });
      }
      p.text(String(n), 0, H - 0.005, shapeKind === "star" ? 0.24 : 0.3, ink, { weight: 700 });
      if (state === "done") p.text("✓", 0.24, H + 0.22, 0.15, shapeKind === "disc" ? "#FBF6EA" : def.signs.done, { weight: 700 });
    },
  };
}

function Signpost({ def, i, at }: { def: JourneyDef; i: number; at: [number, number] }) {
  const rt = useContext(JourneyContext);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const bob = useRef<THREE.Group>(null);
  const specs = useMemo(() => (["upcoming", "active", "done"] as SignState[]).map((st) => signSpecFor(def, i + 1, st)), [def, i]);
  useFrame((state) => {
    const r = rt?.();
    if (!r) return;
    const active = r.at === i;
    const selected = !active && r.want === i && r.ready;
    const st: SignState = active || selected ? "active" : r.visited[i] ? "done" : "upcoming";
    groups.current.forEach((g, k) => g && (g.visible = (["upcoming", "active", "done"] as SignState[])[k] === st));
    // the selected stop beckons while the rider is on the way
    if (bob.current) bob.current.position.y = selected ? Math.abs(Math.sin(state.clock.elapsedTime * 5)) * 0.12 : 0;
  });
  return (
    <Pop at={at} delay={0.1}>
      <group ref={bob}>
        {specs.map((sp, k) => (
          <group key={sp.k} ref={(g) => void (groups.current[k] = g)} visible={k === 0}>
            <Card {...sp} />
          </group>
        ))}
      </group>
    </Pop>
  );
}

/* ------------------------------------------------------------------ the rider --------------------------------------- */

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function Rider({ def, route, stopS }: { def: JourneyDef; route: Route; stopS: number[] }) {
  const rt = useContext(JourneyContext)!;
  const rise = useContext(RiseContext);
  const group = useRef<THREE.Group>(null);
  const motion = useRef<RiderMotion>({ travelled: 0, speed: 0 });
  const tw = useRef({ target: -1, from: 0, to: 0, t0: 0, dur: 0, wasMoving: false, stopAt: -1 });
  const heading = useRef<number | null>(null);

  useFrame((state, dtRaw) => {
    // the traveller gets off while a page turns, and while its journey is only built ahead of time: the spread it
    // belongs to isn't the live journey yet (or any more), and the shared runtime belongs to the live one
    if (rise.current.onLeaf || rise.current.dormant) {
      if (group.current) group.current.visible = false;
      return;
    }
    const dt = Math.min(Math.max(dtRaw, 1e-4), 0.05);
    const now = state.clock.elapsedTime;
    const r = rt();
    if (r.s < 0) {
      r.s = stopS[0];
      r.visited = stopS.map(() => false);
      tw.current.target = -1;
    }
    let s = r.s;
    if (r.ready) {
      const want = Math.min(Math.max(r.want, 0), stopS.length - 1);
      const t = tw.current;
      if (t.target !== want) {
        // a new destination, even mid-ride: start from where the rider is, keep the momentum
        const d = Math.abs(stopS[want] - s);
        t.wasMoving = r.moving;
        t.target = want;
        t.from = s;
        t.to = stopS[want];
        t.t0 = now;
        t.dur = r.reduced || d < 0.01 ? 0 : Math.min(2.2, Math.max(0.9, 0.85 + d * 0.035));
        t.stopAt = -1;
        // an instant ride (reduced motion) arrives this same frame: the panel swaps in place, never closing for a frame
        if (r.at >= 0 && t.dur > 0) r.onDepart();
        r.at = -1;
        if (d >= 0.01) r.dir = t.to > t.from ? 1 : -1;
      }
      const p = t.dur > 0 ? Math.min(1, (now - t.t0) / t.dur) : 1;
      const e = t.wasMoving ? easeOut(p) : easeInOut(p);
      const ns = t.from + (t.to - t.from) * e;
      const step = Math.abs(ns - s);
      motion.current.travelled += step * (t.to >= t.from ? 1 : -1);
      motion.current.speed = step / dt;
      // passing a stop marks it as seen
      stopS.forEach((ss, i) => {
        if ((s - ss) * (ns - ss) <= 0 && step > 0) r.visited[i] = true;
      });
      s = ns;
      r.moving = p < 1;
      if (p >= 1 && r.at < 0) {
        if (t.stopAt < 0) t.stopAt = now;
        // a short stop before the page opens
        if (now - t.stopAt > (r.reduced ? 0 : 0.28)) {
          r.at = want;
          r.visited[want] = true;
          r.onArrive(want);
        }
      }
    } else {
      motion.current.speed = 0;
      r.moving = false;
    }
    r.s = s;
    const [x, z] = route.at(s);
    r.pos = [x, z];
    const want = route.heading(s) + (r.dir < 0 ? Math.PI : 0);
    if (heading.current === null) heading.current = want;
    // turn smoothly, the short way round
    let d = want - heading.current;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    heading.current += d * Math.min(1, dt * (r.reduced ? 30 : 7));
    if (group.current) {
      group.current.position.set(x, stripY(x), z);
      group.current.visible = true;
      group.current.rotation.y = heading.current;
    }
  });

  return (
    <group ref={group}>
      <Pop at={[0, 0]} delay={0.5}>
        <def.Character motion={motion} />
      </Pop>
    </group>
  );
}

/* ------------------------------------------------------------------ the world --------------------------------------- */

export function JourneyWorld({ def }: { def: JourneyDef }) {
  const route = useMemo(() => new Route(def.road), [def]);
  const stopS = useMemo(() => def.stops.map((x) => route.sAtX(x)), [def, route]);
  const end = journeyEnd(def);

  const signs = useMemo(
    () =>
      stopS.map((s) => {
        const [x, z] = route.at(s);
        return [x + 0.55, z - 0.78] as [number, number];
      }),
    [route, stopS],
  );

  const fill = useMemo(() => {
    const keep: Keepout[] = [{ path: route.pts, r: 0.8 }, ...signs.map(([x, z]) => ({ x, z, r: 0.6 })), ...def.keep];
    // keep clear of the fold-out creases
    // the gutter (wider: a piece there would be folded in half) and each fold-out panel's crease
    const seams = [0, ...Array.from({ length: def.panels + 1 }, (_, i) => 9 + 9 * i)];
    return scatter(def.seed + 5, def.fillCount, { x0: -8.6, x1: end - 0.4, z0: -4.6, z1: 5.6 }, keep, 0.72).filter(
      ([x]) => !seams.some((sx) => Math.abs(x - sx) < (sx === 0 ? 0.85 : 0.35)),
    );
  }, [def, route, signs, end]);

  const hills = useMemo(() => {
    const out: { x: number; z: number; h: number; w: number; row: number; seed: number }[] = [];
    const rows = [
      { z: -5.75, h: 2.1, w: 4.1 },
      { z: -5.35, h: 1.55, w: 3.7 },
      { z: -4.95, h: 1.0, w: 3.3 },
    ];
    rows.forEach((row, ri) => {
      for (let x = -7.2 + (ri % 2) * 1.6; x < end - 1.5; x += 4.4) {
        const seam = Math.round((x - 9) / 9) * 9 + 9;
        // a hill never straddles a fold
        const xx = x > 8.4 && Math.abs(x - seam) < row.w / 2 ? seam + (x < seam ? -row.w / 2 - 0.1 : row.w / 2 + 0.1) : x;
        out.push({ x: xx, z: row.z, h: row.h, w: row.w, row: ri, seed: 30 + ri * 7 + out.length });
      }
    });
    return out;
  }, [end]);

  // built once per journey: the per-piece road distance is too costly to repeat on every render
  const pieces = useMemo(() => {
    const kept: { x: number; z: number; r: number }[] = [];
    return fill.map(([x, z], i) => {
        const near = distToPath(x, z, route.pts);
        const roadZ = route.at(route.sAtX(Math.min(Math.max(x, route.pts[0][0]), route.pts[route.pts.length - 1][0])))[1];
        // between the road and the camera only low pieces, so nothing tall hides the rider or the landmarks
        const front = z > roadZ;
        const r = def.fillReach?.(x, z, i, { front, near }) ?? 0;
        if (r > 0) {
          if (kept.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + r)) return null;
          kept.push({ x, z, r });
        }
        const custom = def.fill?.(x, z, i, { front, near });
        if (custom !== undefined) return custom;
        const g = def.greens(x);
        const kind = i % 6;
        if ((kind === 0 || kind === 3) && !front) return <Tree key={i} at={[x, z]} seed={i} g={g} scale={0.8 + (i % 3) * 0.1} />;
        if (kind === 1 || near < 1.2) return <Flat key={i} at={[x, z]} spec={bushSpec(i % 6, g)} rotY={(i % 3) * 0.15 - 0.15} />;
        return <Flat key={i} at={[x, z]} spec={rockSpec(i % 5, g === SAGE ? "#B3AA9A" : "#A8B3B0")} rotY={(i % 4) * 0.2 - 0.3} />;
      });
  }, [def, fill, route]);

  return (
    <group>
      {def.Backdrop ? (
        <def.Backdrop />
      ) : (
        hills.map((h, i) => <Flat key={`h${i}`} at={[h.x, h.z]} spec={hillSpec(h.seed, h.w, h.h, def.hill?.(h.x, h.row) ?? "#B4BBAE")} />)
      )}
      <def.Landmarks />
      {signs.map((at, i) => (
        <Signpost key={i} def={def} i={i} at={at} />
      ))}
      {pieces}
      <Rider def={def} route={route} stopS={stopS} />
    </group>
  );
}

/* ------------------------------------------------------------------ image boards ------------------------------------ */

const photos = new Map<string, { tex: THREE.Texture; ready: Promise<void> }>();

/**
 * A project photo as a texture. Where the browser can, the photo is decoded off the main thread into an ImageBitmap,
 * so handing it to the GPU later is a plain copy rather than a decode on the frame that first draws it (a 2400px
 * photo cost ~100ms on a phone that way). ImageBitmaps ignore WebGL's flip-on-upload, so the picture is flipped
 * through its UV transform instead.
 */
function photo(src: string) {
  let p = photos.get(src);
  if (p) return p;
  const tex = new THREE.Texture();
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const fallback = () =>
    new Promise<void>((done) =>
      new THREE.ImageLoader().load(src, (img) => {
        tex.image = img;
        tex.needsUpdate = true;
        done();
      }),
    );
  const ready =
    typeof createImageBitmap === "function" && typeof fetch === "function"
      ? fetch(src)
          .then((r) => r.blob())
          .then((b) => createImageBitmap(b))
          .then((bmp) => {
            tex.image = bmp;
            tex.flipY = false;
            tex.repeat.set(1, -1);
            tex.offset.set(0, 1);
            tex.needsUpdate = true;
          })
          .catch(fallback)
      : fallback();
  p = { tex, ready };
  photos.set(src, p);
  return p;
}

/** A real project image mounted on a standing paper board. */
export function ImageBoard({ k, src, w, h, frame = "#806B53", legs = 0.5 }: { k: string; src: string; w: number; h: number; frame?: string; legs?: number }) {
  const m = 0.09;
  const mat = useMemo(() => {
    const mt = new THREE.MeshLambertMaterial({ color: "#F4EEE2" });
    if (typeof window === "undefined") return mt;
    const { tex, ready } = photo(src);
    mt.map = tex;
    if (tex.image) mt.color.set("#ffffff");
    else
      ready.then(() => {
        mt.color.set("#ffffff");
        mt.needsUpdate = true;
      });
    return mt;
  }, [src]);
  const W = w + m * 2, H = h + m * 2;
  const outline: Pt[] = [
    [-W / 2 + 0.08, 0], [-W / 2 + 0.2, 0], [-W / 2 + 0.2, legs], [W / 2 - 0.2, legs], [W / 2 - 0.2, 0], [W / 2 - 0.08, 0],
    [W / 2, legs], [W / 2, legs + H], [-W / 2, legs + H], [-W / 2, legs],
  ];
  return (
    <group>
      <Card k={`board-${k}`} outline={outline} base={frame} print={(p) => p.rect(-W / 2 + 0.03, legs + 0.03, W - 0.06, H - 0.06, shade(frame, 0.12), 0.02, { lift: 0.4 })} px={512} />
      <mesh position={[0, legs + H / 2, 0.035 / 2 + 0.004]} material={mat} castShadow receiveShadow>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
}
