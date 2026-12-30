"use client";

// Pop-up pieces. Everything stands on a hinge at its base and rotates about that crease: it starts folded back flat
// on the page, rises with a springy overshoot (~12 %) and settles within about a second. Nothing scales or fades.
// Like a real pop-up book, a piece's fold follows its spread's opening angle: while a page turns, the pieces on the
// turning leaf ride on it, the closing spread folds flat and the opening one unfolds.

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { cardGeometry, paperMaterial, printTexture, releasePrint, retainPrint, type PrintFn, type Pt } from "./paper";
import { LEAF_T, sampleLeaf, type LeafCurve } from "./book-body";

/* ------------------------------------------------------------------ rise state -------------------------------------- */

export type RiseState = {
  /** true = standing, false = folded flat. */
  up: boolean;
  /** Clock time when `up` last changed. */
  at: number;
  /** Jump straight to the target (skip, reduced motion). */
  instant: boolean;
  /** Cover angle (0 closed, PI open): pieces on the left page stay hidden until the page lands. */
  cover: number;
  /** Fold-out panorama: unfold progress 0..1 and panel count (0 = none). Pieces beyond the book wait for their panel. */
  strip: number;
  stripN: number;
  /** This spread's opening angle: PI when it lies open, toward 0 as a turning leaf closes it. */
  open: number;
  /** Which half of this spread is printed on the turning leaf (its pieces ride on it), or null. */
  onLeaf: "L" | "R" | null;
  /** Built ahead of time under the current spread (a neighbouring page): hidden, folded flat, not clickable. */
  dormant: boolean;
  /**
   * The turn from the contents to NIO: pieces all fold the same way (forward, unless that is off the page), nearest row
   * first, about the edge they fold towards, and lie along the curl of the turning leaf. Nothing then passes through its
   * neighbour or the page (tools/hub_nio_steps.mjs measures it, frame by frame).
   */
  snug: boolean;
};

export const newRise = (o: Partial<RiseState> = {}): RiseState => ({
  up: false, at: 0, instant: false, cover: 0, strip: 0, stripN: 0, open: Math.PI, onLeaf: null, dormant: false, snug: false, ...o,
});

/** The turning leaf's centre line, read every frame by the pieces that ride on it. */
export const LeafContext = createContext<() => LeafCurve | null>(() => null);

const PAGE_W = 9;
export const STRIP_STAGGER = 0.35;
/** Unfold progress at which fold-out panel i has landed flat. */
export const panelLanded = (i: number, n: number) => (1 + i * STRIP_STAGGER) / (1 + (n - 1) * STRIP_STAGGER);
/** Height of the fold-out surface at x, relative to the page: panels alternate a paper's thickness up and down. */
export const stripY = (x: number) => {
  if (x <= PAGE_W) return 0;
  const i = Math.floor((x - PAGE_W) / PAGE_W);
  return 0.006 + (i % 2 === 1 ? -0.012 : 0);
};

export const RiseContext = createContext<{ current: RiseState }>({ current: newRise({ up: true, instant: true, cover: Math.PI }) });

/**
 * Building a page ahead of time, a few pieces at a time. A page built while hidden (a neighbour) gets a stager: each
 * Pop starts empty and asks to be filled; the stager fills a handful per idle moment, so cutting and printing a
 * whole world never lands in one long task. Pages built while visible have no stager and fill at once.
 */
export type Stager = {
  staged: boolean;
  /** Queue a piece to be filled in later; returns a function that takes it off the queue. */
  enqueue: (fill: () => void) => () => void;
  /** A filled piece has rendered. */
  landed: () => void;
};
export const StageContext = createContext<Stager | null>(null);

/** Hover lift shared by a hotspot's pieces. */
export const HoverContext = createContext<{ current: number }>({ current: 0 });

export const FLAT = -Math.PI / 2 + 0.012;
/**
 * A piece's depth as it folds: full standing, collapsed to almost nothing when flat. Real pop-up boxes are parallel
 * folds that flatten as the pages close; a rigid box would lie on its back still a box's depth tall and poke through
 * the page closing over it. Standing pieces (angle 0 and the spring's overshoot past it) keep their full depth.
 */
export const foldDepth = (a: number) => {
  const f = Math.min(1, Math.max(0, a / FLAT));
  return 1 - f * f * (3 - 2 * f) * 0.98;
};

type PopProps = {
  /** Base position on the spread (x, z). */
  at: [number, number];
  /** Rotation about the vertical axis. */
  rotY?: number;
  /** Extra rise delay in seconds. */
  delay?: number;
  /** Where the hinge sits along the piece's depth (box folds hinge at their back edge). */
  pivotZ?: number;
  y?: number;
  /** Spatial validation (docs/book-scene-standard.md): a stable name for reports, and what this piece may do. */
  name?: string;
  /** The cover's focal object: must be in frame and mostly unoccluded from the cover camera. */
  focal?: boolean;
  /** Meant to stand clear of the page (birds, fish, a hanging sign): not reported as floating. */
  float?: boolean;
  /** Names of pieces this one may touch or pass through (a character seated on a chair). */
  allow?: string[];
  children: ReactNode;
};

/**
 * How far a spread at opening angle `open` lets its pieces stand: flat below `lo` (~100 degrees), fully up near 170.
 * A tall piece close to the gutter gets a higher `lo` (see `foldPlan`): the page closing over it is low there, and
 * the fold has to finish before the page arrives, even though the hinge's spring lags a fast turn.
 */
export const STAND_LO = Math.PI * 0.55;
/** Below this opening angle a spread lies under the turning leaf and its pieces are hidden (they are folded by then). */
export const COVERED = 0.25;
export const standFor = (open: number, lo = STAND_LO) => {
  const t = Math.min(1, Math.max(0, (open - lo) / (Math.PI * 0.95 - lo)));
  return t * t * (3 - 2 * t);
};

/**
 * How a piece folds, from its standing size in page space: backwards (the default) or forwards, when folding back
 * would carry it off the back edge of the book; and from what opening angle it must be flat.
 */
export function foldPlan(box: THREE.Box3, at: [number, number], rotY: number) {
  const h = Math.max(0.01, box.max.y);
  // folded back it lies behind its back face; folded forward, in front of its front face
  const c = Math.abs(Math.cos(rotY));
  const back = box.min.z - c * h;
  const front = box.max.z + c * h;
  const dir = back < -PAGE_D_HALF + 0.05 && front < PAGE_D_HALF - 0.05 ? -1 : 1;
  // distance of its nearest part from the gutter
  const d = Math.max(0.05, at[0] >= 0 ? box.min.x : -box.max.x);
  const lo = Math.min(Math.PI * 0.85, STAND_LO + (Math.atan2(h, d) / (Math.PI / 2)) * Math.PI * 0.3 * Math.min(1, h / 0.6));
  return { dir, lo };
}
const PAGE_D_HALF = 6;

/** The same for a snug turn: forward wherever it fits; coming up, far rows (lying on top) lead near ones. */
function snugPlan(box: THREE.Box3, at: [number, number], rotY: number, lo: number) {
  const h = Math.max(0.01, box.max.y);
  const dir = box.max.z + Math.abs(Math.cos(rotY)) * h < PAGE_D_HALF - 0.05 ? -1 : 1;
  return { dir, lo: dir === 1 ? lo : Math.min(Math.PI * 0.88, lo + ((at[1] + PAGE_D_HALF) / (2 * PAGE_D_HALF)) * 0.3) };
}

/**
 * Where a rigid piece reaching from s0 to s1 (distances from the gutter) rests on the curled leaf, for the point s of it:
 * along the chord under its width, raised until no part of the leaf bulges through it. On a flat leaf, the leaf itself.
 */
function restOnLeaf(curve: LeafCurve, s: number, s0: number, s1: number, f: 1 | -1) {
  const a = sampleLeaf(curve, s0), b = sampleLeaf(curve, s1);
  const phi = Math.atan2(b.y - a.y, b.x - a.x);
  const c = Math.cos(phi), n = Math.sin(phi);
  let up = 0;
  for (let i = 1; i < 8; i++) {
    const q = sampleLeaf(curve, s0 + ((s1 - s0) * i) / 8);
    up = Math.max(up, (-(q.x - a.x) * n + (q.y - a.y) * c) * f);
  }
  return { x: a.x + c * (s - s0) - n * up * f, y: a.y + n * (s - s0) + c * up * f, phi };
}

/** A hinged piece: folds back about its base crease and rises with a spring. */
export function Pop({ at, rotY = 0, delay = 0, pivotZ = 0, y = 0, name, focal, float, allow, children }: PopProps) {
  const rise = useContext(RiseContext);
  const stage = useContext(StageContext);
  const [built, setBuilt] = useState(() => !stage?.staged);
  const landing = useRef(false);
  useEffect(() => {
    if (built || !stage) return;
    return stage.enqueue(() => {
      landing.current = true;
      setBuilt(true);
    });
  }, [built, stage]);
  // its children are now on the page, and have queued their own pieces (child effects run first): tell the stager,
  // which counts a page as built only once nothing is queued and nothing is still landing
  useEffect(() => {
    if (!built || !landing.current) return;
    landing.current = false;
    stage?.landed();
  }, [built, stage]);
  useEffect(
    () => () => {
      if (landing.current) stage?.landed();
      landing.current = false;
    },
    [stage],
  );
  const hover = useContext(HoverContext);
  const leafGet = useContext(LeafContext);
  const outer = useRef<THREE.Group>(null);
  const lift = useRef<THREE.Group>(null);
  const hinge = useRef<THREE.Group>(null);
  const pivot = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const s = useRef({ a: FLAT, v: 0, init: false, gateAt: -1, dir: 1, lo: STAND_LO, planned: false, plan: null as null | { dir: number; lo: number }, snug: false, snugPlan: { dir: 1, lo: STAND_LO, z: 0 }, s0: 0, s1: 0 });
  // the group's userData is a fresh object on every render (the props below), which would drop the fold plan the
  // validator reads: put it back after each render (the fold itself runs from this ref, never from userData)
  useLayoutEffect(() => {
    if (s.current.plan && outer.current) outer.current.userData.fold = s.current.plan;
  });
  // Nearest pieces lie on top when folded, so they rise first; closing is the reverse.
  const upDelay = delay + ((6 - at[1]) / 12) * 0.75;
  const downDelay = ((at[1] + 6) / 12) * 0.25;
  // fold-out panel this piece stands on (-1 = on the book), and which half of the spread
  const panel = at[0] > PAGE_W ? Math.floor((at[0] - PAGE_W) / PAGE_W) : -1;
  const side = at[0] >= 0 ? "R" : "L";

  useFrame((state, dtRaw) => {
    const dt = Math.min(Math.max(dtRaw, 0), 0.05);
    const r = rise.current;
    const st = s.current;
    // built ahead of time and hidden: hold folded flat and skip the rest (its page lies under the current one)
    if (r.dormant) {
      if (st.a !== FLAT || !st.init) {
        st.a = FLAT;
        st.v = 0;
        st.init = true;
        st.gateAt = -1;
        if (hinge.current) {
          hinge.current.rotation.x = FLAT * st.dir;
          hinge.current.scale.z = foldDepth(FLAT);
        }
      }
      return;
    }
    const now = state.clock.elapsedTime;
    // once built: measure the piece standing, in page space, to plan its fold (direction, and when it must be flat)
    const hg = hinge.current, ox = outer.current;
    if (!st.planned && built && hg && ox && hg.children.length) {
      // standing, with any pieces nested in it standing too
      const hinges: THREE.Object3D[] = [];
      ox.traverse((c) => c.name === "hinge" && hinges.push(c));
      const saved = hinges.map((c) => [c.rotation.x, c.scale.z]);
      hinges.forEach((c) => {
        c.rotation.x = 0;
        c.scale.z = 1;
      });
      ox.updateMatrixWorld(true);
      // in the piece's own frame, then turned and placed as it stands on the page
      const local = new THREE.Box3().setFromObject(hg).applyMatrix4(new THREE.Matrix4().copy(ox.matrixWorld).invert());
      if (!local.isEmpty()) {
        const back = local.min.z, front = local.max.z;
        const place = new THREE.Matrix4().makeRotationY(rotY).setPosition(at[0], 0, at[1]);
        const plan = foldPlan(local.applyMatrix4(place), at, rotY);
        st.dir = plan.dir;
        st.lo = plan.lo;
        ox.userData.fold = plan;
        st.plan = plan;
        // `local` is in page space now
        const reach = at[0] >= 0 ? [local.min.x, local.max.x] : [-local.max.x, -local.min.x];
        st.s0 = Math.min(PAGE_W - 0.02, Math.max(0, reach[0]));
        st.s1 = Math.min(PAGE_W, Math.max(st.s0 + 0.02, reach[1]));
        // hinged on the edge it folds towards: about any other, the rest of its base would swing down through the page
        const sp = snugPlan(local, at, rotY, plan.lo);
        st.snugPlan = { ...sp, z: sp.dir === 1 ? back : front };
      }
      hinges.forEach((c, i) => {
        c.rotation.x = saved[i][0];
        c.scale.z = saved[i][1];
      });
      ox.updateMatrixWorld(true);
      st.planned = true;
    }
    // take up (or drop) the snug plan only where it can't be seen: standing still, or folded and not yet drawn
    if (st.planned && st.plan && st.snug !== r.snug && (Math.abs(st.a) < 0.02 || (st.a === FLAT && r.open <= COVERED))) {
      st.snug = r.snug;
      const p = r.snug ? st.snugPlan : { ...st.plan, z: pivotZ };
      st.dir = p.dir;
      st.lo = p.lo;
      if (pivot.current) pivot.current.position.z = p.z;
      if (body.current) body.current.position.z = -p.z;
    }
    // left-page pieces are between the leaves until the cover has landed; fold-out pieces wait for their panel
    let gate = at[0] > 0 ? r.cover > 1.0 : r.cover > Math.PI * 0.965;
    if (panel >= 0) gate = r.stripN > 0 && r.strip >= panelLanded(Math.min(panel, r.stripN - 1), r.stripN) - 1e-3;
    // right-page pieces wait until the folded stack has lifted off the page
    else if (at[0] > 0 && r.stripN > 0) gate = gate && r.strip >= panelLanded(0, r.stripN) * 0.55;

    /* ---- where the piece stands: on its page, or riding the turning leaf ---- */
    const o = outer.current;
    const curve = r.onLeaf === side ? leafGet() : null;
    if (o) {
      let base = y + stripY(at[0]) + 0.002;
      // on a snug turn the forward folders come down last, on top of what already lies there: a sheet's thickness higher
      // (less towards the gutter, where the closing page leaves no room)
      if (st.snug && st.dir === -1) base += 0.07 * Math.min(1, Math.max(0, (2 * st.a) / FLAT)) * Math.min(1, st.s0 / 2);
      if (curve) {
        // front face (right half) or back face (left half) of the board, at this piece's distance from the gutter
        const f = side === "R" ? 1 : -1;
        const p = r.snug && st.planned ? restOnLeaf(curve, Math.abs(at[0]), st.s0, st.s1, f) : sampleLeaf(curve, Math.abs(at[0]));
        const h = (LEAF_T / 2 + base) * f;
        o.position.set(p.x - Math.sin(p.phi) * h, p.y + Math.cos(p.phi) * h, at[1]);
        o.rotation.set(0, rotY, side === "R" ? p.phi : p.phi + Math.PI, "ZYX");
      } else {
        o.position.set(at[0], base, at[1]);
        o.rotation.set(0, rotY, 0, "ZYX");
      }
      // a spread nearly closed under the turning leaf is covered by it: folded pieces are still a few millimetres
      // thick and would show through the leaf resting on them (at the start and the end of every turn)
      o.visible = gate && r.open > COVERED;
    }
    if (lift.current) lift.current.position.y = hover.current * 0.16;

    if (!gate) {
      // hidden: stay folded, so it rises from flat when its page arrives
      st.a = FLAT;
      st.v = 0;
      st.init = true;
      st.gateAt = -1;
      if (hinge.current) {
        hinge.current.rotation.x = st.a * st.dir;
        hinge.current.scale.z = foldDepth(st.a);
      }
      return;
    }
    if (st.gateAt < 0) st.gateAt = now;
    const t = now - r.at;
    // a piece revealed late (its panel just landed) still rises in its own little wave, near ones first
    const sinceGate = panel >= 0 ? now - st.gateAt : Infinity;
    const lateOk = sinceGate > ((6 - at[1]) / 12) * 0.45 + delay;
    const stand = standFor(r.open, st.lo);
    // a snug turn: nearest row first, and what folds forward waits until what folds back beneath it is down
    const leave = st.snug ? 0.25 - downDelay + (st.dir === -1 ? 0.09 : 0) : downDelay;
    const target = r.up ? (t > upDelay && lateOk ? FLAT * (1 - stand) : FLAT) : t > leave ? FLAT : FLAT * (1 - stand);
    if (r.instant || !st.init) {
      st.a = r.instant ? target : FLAT;
      st.v = 0;
      st.init = true;
    } else {
      // rising: underdamped (one overshoot, a short quiver); falling: firmer, so nothing lags into a closing page
      const rising = target > st.a;
      const w = rising ? 11 : 15;
      const z = rising ? 0.52 : 0.95;
      const acc = -w * w * (st.a - target) - 2 * z * w * st.v;
      st.v += acc * dt;
      st.a += st.v * dt;
      if (st.a < FLAT) {
        st.a = FLAT; // the page stops it
        st.v = Math.abs(st.v) * 0.18;
      }
    }
    if (hinge.current) {
      hinge.current.rotation.x = st.a * st.dir;
      hinge.current.scale.z = foldDepth(st.a);
    }
  });

  return (
    <group ref={outer} name="pop" userData={{ piece: name, focal, float, allow, at, y }} position={[at[0], y, at[1]]} rotation={[0, rotY, 0]}>
      <group ref={lift}>
        <group ref={pivot} position={[0, 0, pivotZ]}>
          <group ref={hinge} name="hinge">
            <group ref={body} position={[0, 0, -pivotZ]}>{built ? children : null}</group>
          </group>
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ cards ------------------------------------------- */

const geoCache = new Map<string, THREE.BufferGeometry>();
function geometry(key: string, outline: Pt[], t: number) {
  const k = `${key}|${t}`;
  let g = geoCache.get(k);
  if (!g) {
    g = cardGeometry(outline, t);
    geoCache.set(k, g);
  }
  return g;
}

export const THICK = 0.035;

export type CardSpec = {
  /** Cache key for this outline + print (kind and variant). */
  k: string;
  outline: Pt[];
  base: string;
  print?: PrintFn;
  /** Print on the back too (crosses are seen from both sides). */
  backPrint?: boolean;
  px?: number;
  seed?: number;
};

type CardProps = CardSpec & {
  position?: [number, number, number];
  rotation?: [number, number, number];
  thickness?: number;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
};

/** One die-cut card standing in its own plane (x right, y up), facing +z. */
export function Card({ k, outline, base, print, backPrint, px, seed, position, rotation, thickness = THICK }: CardProps) {
  const geo = geometry(k, outline, thickness);
  const mats = useMemo(() => {
    const front = printTexture(k, outline, base, print, { px, seed });
    return paperMaterial(front, undefined, backPrint ? "print" : undefined);
    // the cache key identifies the print
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  useEffect(() => {
    retainPrint(k);
    return () => releasePrint(k);
  }, [k]);
  return <mesh name={k} geometry={geo} material={mats} position={position} rotation={rotation} castShadow receiveShadow />;
}

/** Two printed planes slotted at 90 degrees: anything upright and round (trees, posts, lamps). */
export function Cross({ spec, spec2, rotY = Math.PI / 4 }: { spec: CardSpec; spec2?: CardSpec; rotY?: number }) {
  const b = spec2 ?? spec;
  return (
    <group rotation={[0, rotY, 0]}>
      <Card {...spec} backPrint />
      <Card {...b} k={`${b.k}`} backPrint rotation={[0, Math.PI / 2, 0]} />
    </group>
  );
}

/* ------------------------------------------------------------------ box folds --------------------------------------- */

export type BoxSpec = {
  k: string;
  w: number;
  d: number;
  /** Wall height at the eaves. */
  h: number;
  /** Gable rise above the eaves (0 = flat roof with a parapet). */
  gable?: number;
  wall: string;
  side?: string;
  roof: string;
  facade?: PrintFn;
  sidePrint?: PrintFn;
  roofPrint?: PrintFn;
  seed?: number;
};

/** A folded volume: printed facade, two side walls, a back and a roof. Hinges at its back edge (`pivotZ`). */
export function BoxFold({ k, w, d, h, gable = 0, wall, side, roof, facade, sidePrint, roofPrint, seed = 1 }: BoxSpec) {
  const T = THICK;
  const facadeOutline = gable > 0 ? gableOutline(w, h, gable) : rectOutline(w, h + 0.12);
  const sideOutline = rectOutline(d, h);
  const sideCol = side ?? shadeHex(wall, -0.12);
  const slope = Math.hypot(w / 2, gable);
  const roofAngle = Math.atan2(gable, w / 2);
  const roofOutline = rectOutline(d + 0.24, slope + 0.1);
  return (
    <group>
      <Card k={`${k}-front`} outline={facadeOutline} base={wall} print={facade} seed={seed} px={768} position={[0, 0, d / 2]} />
      <Card k={`${k}-back`} outline={facadeOutline} base={sideCol} position={[0, 0, -d / 2]} rotation={[0, Math.PI, 0]} />
      <Card k={`${k}-side`} outline={sideOutline} base={sideCol} print={sidePrint} seed={seed + 1} position={[w / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Card k={`${k}-side`} outline={sideOutline} base={sideCol} print={sidePrint} seed={seed + 1} position={[-w / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
      {gable > 0 ? (
        <>
          {/* two roof leaves meeting at the ridge, each running from the ridge down to its eave */}
          {[1, -1].map((sgn) => (
            <Card
              key={sgn}
              k={`${k}-roof`}
              outline={roofOutline}
              base={roof}
              print={roofPrint}
              seed={seed + 2}
              position={[0, h + gable + 0.01, 0]}
              rotation={roofEuler(roofAngle, sgn)}
            />
          ))}
        </>
      ) : (
        <mesh position={[0, h + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <planeGeometry args={[w - T, d - T]} />
          <meshLambertMaterial color={roof} />
        </mesh>
      )}
    </group>
  );
}

/** Card x runs along the depth, card y runs down the slope, the print faces up and out. */
function roofEuler(alpha: number, sgn: number): [number, number, number] {
  const x = new THREE.Vector3(0, 0, sgn);
  const y = new THREE.Vector3(sgn * Math.cos(alpha), -Math.sin(alpha), 0);
  const z = new THREE.Vector3().crossVectors(x, y);
  const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return [e.x, e.y, e.z];
}

function rectOutline(w: number, h: number): Pt[] {
  return [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
}
function gableOutline(w: number, h: number, g: number): Pt[] {
  return [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + g], [-w / 2, h]];
}
function shadeHex(hex: string, amt: number) {
  const c = new THREE.Color(hex);
  c.lerp(new THREE.Color(amt < 0 ? "#2a1d14" : "#fff6e6"), Math.abs(amt));
  return `#${c.getHexString()}`;
}

/* ------------------------------------------------------------------ hotspots ---------------------------------------- */

export type HotspotApi = {
  hovered: string | null;
  setHover: (id: string | null) => void;
  select: (id: string) => void;
  enabled: boolean;
};
export const HotspotContext = createContext<{ current: HotspotApi }>({
  current: { hovered: null, setHover: () => {}, select: () => {}, enabled: false },
});

/** Makes its pieces clickable; on hover they lift a little and the cursor becomes a pointer. */
export function Hotspot({ id, children }: { id: string; children: ReactNode }) {
  const api = useContext(HotspotContext);
  // a page built ahead of time is invisible, but the raycaster still finds it: it must not take the pointer
  const rise = useContext(RiseContext);
  const lift = useRef(0);
  const ctx = useRef(0);
  useFrame((_, dt) => {
    const want = api.current.enabled && api.current.hovered === id ? 1 : 0;
    lift.current += (want - lift.current) * Math.min(1, dt * 10);
    ctx.current = lift.current;
  });
  return (
    <HoverContext.Provider value={ctx}>
      <group
        onPointerOver={(e) => {
          if (!api.current.enabled || rise.current.dormant) return;
          e.stopPropagation();
          api.current.setHover(id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (api.current.hovered === id) api.current.setHover(null);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          if (!api.current.enabled || rise.current.dormant) return;
          e.stopPropagation();
          api.current.select(id);
        }}
      >
        {children}
      </group>
    </HoverContext.Provider>
  );
}
