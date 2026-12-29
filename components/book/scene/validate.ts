// Spatial validation for the 3D book: one set of rules, applied to every world. The rules themselves are in
// docs/book-scene-standard.md; this file checks them against the live three.js scene of the page on screen.
//
// Pieces are the hinged pop-ups (`<Pop>`, an Object3D named "pop" with a child "hinge"). Each check poses the pieces
// itself (standing, folded flat, or moment by moment through a page turn), measures them in page space (x across
// the spread, the gutter at x = 0; y up from the paper; z towards the reader), and restores them afterwards. The
// frame loop is paused while it runs, so nothing moves under it.
//
// Run it from the page: /book?validate, then `await __bookValidate()` (tools/book_validate.mjs does this for every
// world and adds screenshots).

import * as THREE from "three";
import { FLAT, STAND_LO, foldDepth, standFor } from "./pieces";
import { LEAF_T, PAGE_D, PAGE_W } from "./book-body";

export type Finding = { check: string; level: "error" | "warn"; piece: string; detail: string };
export type Report = {
  pieces: number;
  meshes: number;
  triangles: number;
  errors: Finding[];
  warnings: Finding[];
  info: Record<string, number | string>;
};
export type ValidateOptions = {
  /** Right-hand end of the paper (journeys run past the book on a fold-out). */
  x1?: number;
  /** Camera positions recorded during transitions, checked for near-plane clipping. */
  cameraTrail?: [number, number, number][];
  camera?: THREE.Camera;
  /** The book surface height in world space (the page group's y). */
  surf?: number;
};

/* --------------------------------------------------------------- tolerances (see the standard) ---------------------- */
const TOL = {
  /** How far below the paper any vertex may sit (a post's foot set a few millimetres into it). */
  below: 0.045,
  /** Folded flat, half a card's thickness lies under its crease. */
  foldedBelow: 0.035,
  /** Lowest point higher than this is floating. */
  floating: 0.08,
  /** Kept clear of the page's outer edges. */
  edge: 0.05,
  /** What a piece holds up (a canopy, a sign) may overhang the paper's edge by this much. */
  overhang: 0.3,
  /** A piece's base may not cross the gutter by more than this. */
  gutter: 0.05,
  /** Folded flat, a piece may stand this tall (layers of card and the hinge's small lift). */
  flatHeight: 0.45,
  /** Overshoot above the closing leaf before it counts as clipping. */
  leaf: 0.06,
  /** The camera's near plane is 0.5; nothing may come closer. */
  near: 0.6,
  /** Share of a focal piece that must be visible from the cover camera. */
  focalVisible: 0.55,
  focalInFrame: 0.9,
};

type Piece = {
  name: string;
  pop: THREE.Object3D;
  hinge: THREE.Object3D;
  meshes: THREE.Mesh[];
  focal: boolean;
  float: boolean;
  allow: string[];
  /** The fold its Pop planned: direction (1 back, -1 forward) and the opening angle below which it is flat. */
  dir: number;
  lo: number;
};

/* --------------------------------------------------------------- collecting --------------------------------------- */

function collect(root: THREE.Object3D) {
  const pieces: Piece[] = [];
  const byPop = new Map<THREE.Object3D, Piece>();
  const loose: THREE.Mesh[] = [];
  const names = new Map<string, number>();
  root.traverse((o) => {
    if (!(o as THREE.Mesh).isMesh) return;
    const m = o as THREE.Mesh;
    let pop: THREE.Object3D | null = null;
    let free = false;
    for (let a: THREE.Object3D | null = m.parent; a && a !== root.parent; a = a.parent) {
      if (a.userData?.free) free = true;
      if (a.name === "pop") {
        pop = a;
        break;
      }
    }
    if (!pop) {
      if (!free) loose.push(m);
      return;
    }
    let p = byPop.get(pop);
    if (!p) {
      let hinge: THREE.Object3D | null = null;
      pop.traverse((c) => {
        if (!hinge && c.name === "hinge") hinge = c;
      });
      const d = pop.userData ?? {};
      const at = (d.at as [number, number] | undefined) ?? [pop.position.x, pop.position.z];
      let name = (d.piece as string | undefined) ?? "";
      if (!name) {
        let first = "";
        pop.traverse((c) => {
          if (!first && (c as THREE.Mesh).isMesh && c.name) first = c.name;
        });
        name = `${first || "piece"}@${at[0].toFixed(1)},${at[1].toFixed(1)}`;
      }
      const n = names.get(name) ?? 0;
      names.set(name, n + 1);
      if (n) name = `${name}#${n + 1}`;
      const fold = (d.fold as { dir: number; lo: number } | undefined) ?? { dir: 1, lo: STAND_LO };
      p = { name, pop, hinge: hinge ?? pop, meshes: [], focal: !!d.focal, float: !!d.float, allow: (d.allow as string[]) ?? [], ...fold };
      byPop.set(pop, p);
      pieces.push(p);
    }
    p.meshes.push(m);
  });
  // a pop nested inside another is its own piece; its meshes were claimed by the nearest pop above
  return { pieces, loose };
}

/** Two single-card pieces in parallel planes: stacked a little apart (layered), or in the same plane (z-fight). */
function layered(a: Piece, b: Piece): "layered" | "z-fight" | null {
  if (a.meshes.length !== 1 || b.meshes.length !== 1) return null;
  const na = new THREE.Vector3(0, 0, 1).transformDirection(a.meshes[0].matrixWorld);
  const nb = new THREE.Vector3(0, 0, 1).transformDirection(b.meshes[0].matrixWorld);
  if (Math.abs(na.dot(nb)) < 0.996) return null;
  const pa = new THREE.Vector3().setFromMatrixPosition(a.meshes[0].matrixWorld);
  const pb = new THREE.Vector3().setFromMatrixPosition(b.meshes[0].matrixWorld);
  // a millimetre apart is well beyond the depth buffer's resolution at reading distance
  return Math.abs(pb.sub(pa).dot(na)) > 0.001 ? "layered" : "z-fight";
}

/** `allow` lists names, or prefixes ending in "*". */
const allowed = (a: Piece, b: Piece) => a.allow.some((n) => (n.endsWith("*") ? b.name.startsWith(n.slice(0, -1)) : n === b.name));

/* --------------------------------------------------------------- geometry in page space --------------------------- */

const _m = new THREE.Matrix4();
const _v = new THREE.Vector3();

/** Every triangle of a piece, in page space: 9 floats each. */
function triangles(p: Piece, inv: THREE.Matrix4): Float32Array {
  let total = 0;
  for (const m of p.meshes) {
    const g = m.geometry;
    total += g.index ? g.index.count / 3 : g.attributes.position.count / 3;
  }
  const out = new Float32Array(total * 9);
  let k = 0;
  for (const m of p.meshes) {
    _m.multiplyMatrices(inv, m.matrixWorld);
    const pos = m.geometry.attributes.position;
    const idx = m.geometry.index;
    const n = idx ? idx.count : pos.count;
    for (let i = 0; i < n; i++) {
      _v.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(_m);
      out[k++] = _v.x;
      out[k++] = _v.y;
      out[k++] = _v.z;
    }
  }
  return out;
}

type Box = { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number };
function boxOf(t: Float32Array): Box {
  const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, z0: Infinity, z1: -Infinity };
  for (let i = 0; i < t.length; i += 3) {
    const x = t[i], y = t[i + 1], z = t[i + 2];
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
    if (z < b.z0) b.z0 = z;
    if (z > b.z1) b.z1 = z;
  }
  return b;
}
const overlaps = (a: Box, b: Box, e = 0) =>
  a.x0 < b.x1 - e && b.x0 < a.x1 - e && a.y0 < b.y1 - e && b.y0 < a.y1 - e && a.z0 < b.z1 - e && b.z0 < a.z1 - e;

/** Does the segment p→q cross triangle abc's interior? (Möller–Trumbore; touching edges and faces don't count.) */
function segHitsTri(t: Float32Array, a: number, s: Float32Array, i: number, j: number) {
  const e = 1e-4;
  const ax = t[a], ay = t[a + 1], az = t[a + 2];
  const e1x = t[a + 3] - ax, e1y = t[a + 4] - ay, e1z = t[a + 5] - az;
  const e2x = t[a + 6] - ax, e2y = t[a + 7] - ay, e2z = t[a + 8] - az;
  const dx = s[j] - s[i], dy = s[j + 1] - s[i + 1], dz = s[j + 2] - s[i + 2];
  const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
  const det = e1x * px + e1y * py + e1z * pz;
  if (Math.abs(det) < 1e-9) return false;
  const inv = 1 / det;
  const tx = s[i] - ax, ty = s[i + 1] - ay, tz = s[i + 2] - az;
  const u = (tx * px + ty * py + tz * pz) * inv;
  if (u < e || u > 1 - e) return false;
  const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
  const v = (dx * qx + dy * qy + dz * qz) * inv;
  if (v < e || u + v > 1 - e) return false;
  const w = (e2x * qx + e2y * qy + e2z * qz) * inv;
  return w > e && w < 1 - e;
}

function triBox(t: Float32Array, a: number): Box {
  return {
    x0: Math.min(t[a], t[a + 3], t[a + 6]), x1: Math.max(t[a], t[a + 3], t[a + 6]),
    y0: Math.min(t[a + 1], t[a + 4], t[a + 7]), y1: Math.max(t[a + 1], t[a + 4], t[a + 7]),
    z0: Math.min(t[a + 2], t[a + 5], t[a + 8]), z1: Math.max(t[a + 2], t[a + 5], t[a + 8]),
  };
}

/** The first place two pieces' surfaces cut through each other, or null. */
function intersection(A: Float32Array, B: Float32Array, bb: Box): [number, number, number] | null {
  const ta: number[] = [];
  const tb: number[] = [];
  for (let a = 0; a < A.length; a += 9) if (overlaps(triBox(A, a), bb)) ta.push(a);
  for (let b = 0; b < B.length; b += 9) if (overlaps(triBox(B, b), bb)) tb.push(b);
  if (!ta.length || !tb.length) return null;
  const boxesB = tb.map((b) => triBox(B, b));
  for (const a of ta) {
    const ba = triBox(A, a);
    for (let k = 0; k < tb.length; k++) {
      if (!overlaps(ba, boxesB[k])) continue;
      const b = tb[k];
      for (const [i, j] of [[0, 3], [3, 6], [6, 0]]) {
        if (segHitsTri(B, b, A, a + i, a + j)) return [A[a + i], A[a + i + 1], A[a + i + 2]];
        if (segHitsTri(A, a, B, b + i, b + j)) return [B[b + i], B[b + i + 1], B[b + i + 2]];
      }
    }
  }
  return null;
}

/* --------------------------------------------------------------- the leaf through a turn --------------------------- */

/** The hinge angle every piece on a closing spread follows while a leaf turns over it (the Pop spring, falling). */
function closingCurve(lo: number, duration = 1.55, dt = 1 / 120) {
  const out: { open: number; a: number }[] = [];
  let a = 0, v = 0;
  const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2); // gsap power2.inOut
  for (let t = 0; t <= duration + 1e-9; t += dt) {
    const open = Math.PI - ease(t / duration) * Math.PI;
    const target = FLAT * (1 - standFor(open, lo));
    const w = 15, z = 0.95;
    v += (-w * w * (a - target) - 2 * z * w * v) * dt;
    a += v * dt;
    if (a < FLAT) {
      a = FLAT;
      v = Math.abs(v) * 0.18;
    }
    out.push({ open, a });
  }
  return out;
}

/* --------------------------------------------------------------- the checks ---------------------------------------- */

export function validateWorld(root: THREE.Object3D, opts: ValidateOptions = {}): Report {
  const errors: Finding[] = [];
  const warnings: Finding[] = [];
  const err = (check: string, piece: string, detail: string) => errors.push({ check, level: "error", piece, detail });
  const warn = (check: string, piece: string, detail: string) => warnings.push({ check, level: "warn", piece, detail });
  const f2 = (n: number) => n.toFixed(2);
  const x1 = opts.x1 ?? PAGE_W;
  const x0 = -PAGE_W;
  const z0 = -PAGE_D / 2, z1 = PAGE_D / 2;

  const { pieces, loose } = collect(root);
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const saved = pieces.map((p) => [p.hinge.rotation.x, p.hinge.scale.z]);
  // the hinge angle, and the depth the Pop gives a piece at that angle
  const pose = (a: number | ((p: Piece) => number)) => {
    for (const p of pieces) {
      const x = typeof a === "number" ? a : a(p);
      p.hinge.rotation.x = x * p.dir;
      p.hinge.scale.z = foldDepth(x);
    }
    root.updateMatrixWorld(true);
  };

  let triangleCount = 0;
  try {
    /* 3. attachment: every mesh hangs from a hinge on this page (or is declared free: a rider, a fold-out) */
    for (const m of loose) warn("attachment", m.name || m.type, "not on a hinged piece: it won't fold with its page");

    /* ---- standing pose ---- */
    pose(0);
    const tris = pieces.map((p) => triangles(p, inv));
    const boxes = tris.map(boxOf);
    triangleCount = tris.reduce((n, t) => n + t.length / 9, 0);
    pieces.forEach((p, i) => {
      const b = boxes[i];
      if (!Number.isFinite(b.x0)) return;
      /* 1. bounds: its foot on the paper, clear of the edges; what it holds up may overhang a little */
      const t0 = tris[i];
      const foot = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
      for (let k = 0; k < t0.length; k += 3)
        if (t0[k + 1] < 0.06) {
          foot.x0 = Math.min(foot.x0, t0[k]);
          foot.x1 = Math.max(foot.x1, t0[k]);
          foot.z0 = Math.min(foot.z0, t0[k + 2]);
          foot.z1 = Math.max(foot.z1, t0[k + 2]);
        }
      if (foot.x0 < x0 + TOL.edge || foot.x1 > x1 - TOL.edge || foot.z0 < z0 + TOL.edge || foot.z1 > z1 - TOL.edge)
        err("bounds", p.name, `stands off the paper: foot x ${f2(foot.x0)}…${f2(foot.x1)}, z ${f2(foot.z0)}…${f2(foot.z1)}`);
      else if (b.x0 < x0 - TOL.overhang || b.x1 > x1 + TOL.overhang || b.z0 < z0 - TOL.overhang || b.z1 > z1 + TOL.overhang)
        warn("bounds", p.name, `overhangs the paper's edge: x ${f2(b.x0)}…${f2(b.x1)}, z ${f2(b.z0)}…${f2(b.z1)}`);
      /* 6. through the book surface */
      if (b.y0 < -TOL.below) err("surface", p.name, `goes ${f2(-b.y0)} below the paper`);
      /* floating */
      if (b.y0 > TOL.floating && !p.float) warn("floating", p.name, `lowest point ${f2(b.y0)} above the paper`);
      /* 6. the spine: a piece's foot may not straddle the gutter, where the pages fold */
      const t = tris[i];
      let fx0 = Infinity, fx1 = -Infinity;
      for (let k = 0; k < t.length; k += 3) if (t[k + 1] < 0.06) {
        fx0 = Math.min(fx0, t[k]);
        fx1 = Math.max(fx1, t[k]);
      }
      if (fx0 < -TOL.gutter && fx1 > TOL.gutter) err("gutter", p.name, `its foot crosses the gutter (x ${f2(fx0)}…${f2(fx1)})`);
    });

    /* 2. intersections between different pieces */
    let pairs = 0;
    for (let i = 0; i < pieces.length; i++)
      for (let j = i + 1; j < pieces.length; j++) {
        const a = pieces[i], b = pieces[j];
        if (!overlaps(boxes[i], boxes[j], 0.005)) continue;
        if (allowed(a, b) || allowed(b, a)) continue;
        // a piece and one nested inside it are built as one
        if (a.pop.getObjectById(b.pop.id) || b.pop.getObjectById(a.pop.id)) continue;
        pairs++;
        // two single cards in parallel planes (a backdrop of hills in a row) are layers, not a cut: a problem only
        // when their faces share a plane and flicker through each other
        const layer = layered(a, b);
        if (layer === "layered") continue;
        if (layer === "z-fight") {
          err("z-fight", `${a.name} × ${b.name}`, "overlap in the same plane: they will flicker through each other");
          continue;
        }
        const bb: Box = {
          x0: Math.max(boxes[i].x0, boxes[j].x0), x1: Math.min(boxes[i].x1, boxes[j].x1),
          y0: Math.max(boxes[i].y0, boxes[j].y0), y1: Math.min(boxes[i].y1, boxes[j].y1),
          z0: Math.max(boxes[i].z0, boxes[j].z0), z1: Math.min(boxes[i].z1, boxes[j].z1),
        };
        const hit = intersection(tris[i], tris[j], bb);
        if (hit) err("intersection", `${a.name} × ${b.name}`, `cut through each other near (${hit.map(f2).join(", ")})`);
      }

    /* 5. visibility of the focal piece from the cover camera */
    if (opts.camera) {
      const cam = opts.camera;
      cam.updateMatrixWorld();
      const ray = new THREE.Raycaster();
      const ndc = new THREE.Vector3();
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        if (!p.focal) continue;
        const t = tris[i];
        const step = Math.max(3, Math.floor(t.length / 3 / 80) * 3);
        let n = 0, inFrame = 0, seen = 0;
        for (let k = 0; k < t.length; k += step) {
          const w = new THREE.Vector3(t[k], t[k + 1], t[k + 2]).applyMatrix4(root.matrixWorld);
          n++;
          ndc.copy(w).project(cam);
          if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1 || ndc.z > 1) continue;
          inFrame++;
          const from = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld);
          const dist = from.distanceTo(w);
          ray.set(from, w.clone().sub(from).normalize());
          ray.far = dist + 0.01;
          const hit = ray.intersectObject(root, true).find((h) => h.object.visible);
          let mine = !hit || hit.distance > dist - 0.06;
          for (let o: THREE.Object3D | null = hit?.object ?? null; o && !mine; o = o.parent) if (o === p.pop) mine = true;
          if (mine) seen++;
        }
        const fr = n ? inFrame / n : 0, vis = inFrame ? seen / inFrame : 0;
        if (fr < TOL.focalInFrame) err("focal", p.name, `only ${Math.round(fr * 100)}% in frame from the cover camera`);
        else if (vis < TOL.focalVisible) err("focal", p.name, `only ${Math.round(vis * 100)}% visible: something stands in front of it`);
      }
    }

    /* 7. the camera never comes inside the near plane of anything, nor below the paper */
    if (opts.cameraTrail?.length) {
      const surf = opts.surf ?? 0;
      let worst = Infinity, at = -1, who = "";
      const pts = opts.cameraTrail.map(([x, y, z]) => new THREE.Vector3(x, y - surf, z));
      pts.forEach((c, n) => {
        if (c.y < 0.3) err("camera", "camera", `dips to ${f2(c.y)} above the paper at sample ${n}`);
      });
      for (let i = 0; i < pieces.length; i++) {
        const b = boxes[i];
        for (let n = 0; n < pts.length; n++) {
          const c = pts[n];
          const dx = Math.max(b.x0 - c.x, 0, c.x - b.x1), dy = Math.max(b.y0 - c.y, 0, c.y - b.y1), dz = Math.max(b.z0 - c.z, 0, c.z - b.z1);
          const d = Math.hypot(dx, dy, dz);
          if (d < worst) {
            worst = d;
            at = n;
            who = pieces[i].name;
          }
        }
      }
      if (worst < TOL.near) err("camera", who, `the camera passes ${f2(worst)} from it (sample ${at}): the near plane cuts it`);
      (opts as { _cameraClearance?: number })._cameraClearance = worst;
    }

    /* ---- folded flat: 4. hinges at the base, nothing folds through the paper or off it ---- */
    pose(FLAT);
    const folded = pieces.map((p) => boxOf(triangles(p, inv)));
    pieces.forEach((p, i) => {
      const b = folded[i];
      if (!Number.isFinite(b.x0)) return;
      if (b.y0 < -TOL.foldedBelow) err("hinge", p.name, `folding flat takes it ${f2(-b.y0)} through the paper: its hinge isn't at its base`);
      if (b.y1 > TOL.flatHeight) err("hinge", p.name, `still stands ${f2(b.y1)} tall when folded: it won't close inside the book`);
      if (b.z0 < z0 + TOL.edge - 0.02 || b.z1 > z1 + 0.02 || b.x0 < x0 - TOL.overhang || b.x1 > x1 + TOL.overhang) err("fold-bounds", p.name, `folded flat it sticks out of the book (z ${f2(b.z0)}, x ${f2(b.x0)}…${f2(b.x1)})`);
      if (b.x0 < -TOL.gutter && b.x1 > TOL.gutter) err("fold-bounds", p.name, "folded flat it lies across the gutter");
    });

    /* 7. page turns: as the leaf closes over a spread, nothing may poke through it */
    const curves = new Map<string, { open: number; a: number }[]>();
    const curveOf = (p: Piece) => {
      const key = p.lo.toFixed(3);
      let c = curves.get(key);
      if (!c) curves.set(key, (c = closingCurve(p.lo)));
      return c;
    };
    const steps = curveOf(pieces[0] ?? ({ lo: STAND_LO } as Piece)).length;
    let worstT = { excess: -Infinity, piece: "", open: 0 };
    for (let s = 0; s < steps; s += 4) {
      const open = curveOf({ lo: STAND_LO } as Piece)[s].open;
      if (open >= Math.PI / 2 - 1e-3 || open < 0.1) continue;
      pose((p) => curveOf(p)[s].a);
      const tan = Math.tan(open);
      pieces.forEach((p) => {
        const t = triangles(p, inv);
        for (let k = 0; k < t.length; k += 3) {
          const x = t[k];
          if (x > PAGE_W + 0.01) continue; // fold-out panels fold away before the turn
          const ex = t[k + 1] - Math.abs(x) * tan - LEAF_T / 2;
          if (ex > worstT.excess) worstT = { excess: ex, piece: p.name, open };
        }
      });
    }
    if (worstT.excess > TOL.leaf)
      err("turn", worstT.piece, `pokes ${f2(worstT.excess)} through the closing page at ${Math.round((worstT.open * 180) / Math.PI)}°`);

    /* depth ordering when folded: overlapping flat layers (normal for paper, but a count worth watching) */
    let stacked = 0;
    for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) if (overlaps(folded[i], folded[j], 0.01)) stacked++;

    return {
      pieces: pieces.length,
      meshes: pieces.reduce((n, p) => n + p.meshes.length, 0),
      triangles: triangleCount,
      errors,
      warnings,
      info: {
        pairsTested: pairs,
        foldedOverlaps: stacked,
        turnClearance: Number((-worstT.excess).toFixed(3)),
        cameraClearance: Number(((opts as { _cameraClearance?: number })._cameraClearance ?? NaN).toFixed(3)),
        loose: loose.length,
        focal: pieces.filter((p) => p.focal).map((p) => p.name).join(", ") || "(none declared)",
      },
    };
  } finally {
    pieces.forEach((p, i) => {
      p.hinge.rotation.x = saved[i][0];
      p.hinge.scale.z = saved[i][1];
    });
    root.updateMatrixWorld(true);
  }
}
