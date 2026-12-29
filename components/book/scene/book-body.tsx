"use client";

// The physical book: boards with cloth and an embossed paper label, page blocks with printed edges, a spine, the
// cover hinge, the two printed page surfaces and a turning leaf that curls as it crosses the gutter.

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { bookOwner } from "@/lib/book-content";
import { FONTS, canvasTexture, fibre, mottle, rng, shade } from "./paper";

export const PAGE_W = 9;
export const PAGE_D = 12;
export const BOARD_T = 0.14;
export const BLOCK_T = 0.31;
/** Height of the printed page surface when the book is open. */
export const SURF = BOARD_T + BLOCK_T;
const OVER = 0.28; // board overhang
const COVER_W = PAGE_W + OVER;
const COVER_D = PAGE_D + OVER * 2;

const CLOTH = "#66765C";

/* ------------------------------------------------------------------ textures ---------------------------------------- */

function clothCanvas(w: number, h: number, base: string, seed: number) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  const r = rng(seed);
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  mottle(c, w, h, r, 0.08);
  // fine bookcloth grain
  for (let y = 0; y < h; y += 3) {
    c.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.025})`;
    c.fillRect(0, y, w, 1);
  }
  for (let x = 0; x < w; x += 3) {
    c.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.02})`;
    c.fillRect(x, 0, 1, h);
  }
  fibre(c, w, h, r, 0.5);
  return cv;
}

/** Cover art: cloth, a blind-stamped frame, a layered papercut panel and an ivory label with debossed type. */
function coverCanvases() {
  const W = 1300, H = Math.round((W * COVER_D) / COVER_W);
  const cv = clothCanvas(W, H, CLOTH, 11);
  const c = cv.getContext("2d")!;
  // grey bump canvas: 0.5 = flat, lighter = raised
  const bump = document.createElement("canvas");
  bump.width = W;
  bump.height = H;
  const b = bump.getContext("2d")!;
  b.fillStyle = "#808080";
  b.fillRect(0, 0, W, H);

  const both = (fn: (x: CanvasRenderingContext2D, isBump: boolean) => void) => {
    fn(c, false);
    fn(b, true);
  };

  // spine-side hinge groove and blind-stamped frame
  both((x, isBump) => {
    x.strokeStyle = isBump ? "#5a5a5a" : "rgba(30,38,28,0.35)";
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(52, 0);
    x.lineTo(52, H);
    x.stroke();
    x.lineWidth = 3;
    x.strokeRect(110, 70, W - 180, H - 140);
    x.strokeRect(126, 86, W - 212, H - 172);
  });

  // papercut panel (terracotta, a lattice of window cut-outs), then the ivory label on top
  const px = 210, py = 250, pw = W - 380, ph = 640;
  c.save();
  c.shadowColor = "rgba(20,24,16,0.45)";
  c.shadowBlur = 14;
  c.shadowOffsetX = 5;
  c.shadowOffsetY = 7;
  c.fillStyle = "#B87A5F";
  c.fillRect(px, py, pw, ph);
  c.restore();
  fibre(c, W, H, rng(4), 0.15);
  // lattice cut-outs: cloth shows through
  c.save();
  c.beginPath();
  c.rect(px, py, pw, ph);
  c.clip();
  c.fillStyle = shade(CLOTH, -0.15);
  const cell = 46;
  for (let yy = py + 18; yy < py + ph - 18; yy += cell) {
    for (let xx = px + 18; xx < px + pw - 18; xx += cell) {
      const edge = yy < py + 70 || yy > py + ph - 90 || xx < px + 60 || xx > px + pw - 90;
      if (!edge) continue;
      c.beginPath();
      c.moveTo(xx + cell / 2, yy + 6);
      c.lineTo(xx + cell - 6, yy + cell / 2);
      c.lineTo(xx + cell / 2, yy + cell - 6);
      c.lineTo(xx + 6, yy + cell / 2);
      c.closePath();
      c.fill();
    }
  }
  c.restore();
  b.fillStyle = "#9a9a9a";
  b.fillRect(px, py, pw, ph);

  // ivory label
  const lx = px + 78, ly = py + 78, lw = pw - 156, lh = ph - 156;
  c.save();
  c.shadowColor = "rgba(60,36,20,0.45)";
  c.shadowBlur = 10;
  c.shadowOffsetX = 4;
  c.shadowOffsetY = 5;
  c.fillStyle = "#F3EDE1";
  c.fillRect(lx, ly, lw, lh);
  c.restore();
  mottle(c, W, H, rng(5), 0);
  c.save();
  c.beginPath();
  c.rect(lx, ly, lw, lh);
  c.clip();
  fibre(c, W, H, rng(6), 0.6);
  c.restore();
  b.fillStyle = "#b4b4b4";
  b.fillRect(lx, ly, lw, lh);

  // type: debossed, so a light lip below-right and a dark lip above-left
  const cx = W / 2;
  const type = (s: string, y: number, size: number, weight: number, style = "", spacing = 0, color = "#292722") => {
    for (const [x, isBump] of [[c, false], [b, true]] as const) {
      x.save();
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.font = `${style} ${weight} ${size}px ${FONTS.serif}`;
      (x as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${spacing}px`;
      if (isBump) {
        x.fillStyle = "#6a6a6a";
        x.fillText(s, cx, y);
      } else {
        x.fillStyle = "rgba(255,252,244,0.9)";
        x.fillText(s, cx + 1.6, y + 2);
        x.fillStyle = color;
        x.fillText(s, cx, y);
      }
      x.restore();
    }
  };
  type(bookOwner.name.toUpperCase(), ly + 128, 84, 600, "", 9);
  c.fillStyle = "#B87A5F";
  c.fillRect(cx - 90, ly + 205, 180, 3);
  type(bookOwner.tagline, ly + 262, 40, 400, "italic", 0.5, "#3c3a33");
  type(bookOwner.role.toUpperCase(), ly + 340, 24, 600, "", 6, "#806B53");

  // a small papercut skyline under the label (the world inside, in silhouette)
  const sy = py + ph + 210;
  c.save();
  c.shadowColor = "rgba(20,24,16,0.4)";
  c.shadowBlur = 8;
  c.shadowOffsetX = 3;
  c.shadowOffsetY = 4;
  c.fillStyle = "#EFE6D3";
  c.beginPath();
  const sk: [number, number][] = [[-330, 0], [-330, -60], [-270, -110], [-210, -60], [-210, -40], [-160, -40], [-160, -150], [-100, -150], [-100, -90], [-50, -90], [-50, -190], [10, -190], [10, -120], [60, -120], [60, -70], [110, -70], [110, -130], [150, -170], [190, -130], [190, -60], [250, -60], [250, -100], [300, -100], [300, 0]];
  sk.forEach(([dx, dy], i) => (i ? c.lineTo(cx + dx, sy + dy) : c.moveTo(cx + dx, sy + dy)));
  c.closePath();
  c.fill();
  c.restore();
  // windows cut into the skyline
  c.fillStyle = CLOTH;
  for (const [dx, dy] of [[-280, -55], [-140, -120], [-140, -80], [-30, -160], [-30, -120], [-10, -160], [130, -120], [270, -70]]) c.fillRect(cx + dx, sy + dy, 14, 18);
  b.fillStyle = "#a0a0a0";
  b.fillRect(cx - 330, sy - 190, 630, 190);

  type("A POP-UP PORTFOLIO", H - 170, 22, 600, "", 8, "rgba(243,237,225,0.85)");

  return { map: canvasTexture(cv, 8), bump: canvasTexture(bump, 8) };
}

function pageEdgeCanvas() {
  const cv = document.createElement("canvas");
  cv.width = 64;
  cv.height = 256;
  const c = cv.getContext("2d")!;
  const r = rng(3);
  c.fillStyle = "#EDE4D3";
  c.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 2 + Math.floor(r() * 2)) {
    c.fillStyle = `rgba(120,95,65,${0.12 + r() * 0.12})`;
    c.fillRect(0, y, 64, 1);
  }
  return cv;
}

/* ------------------------------------------------------------------ page planes ------------------------------------- */

/** A page-sized grid from the gutter (s = 0) to the outer edge (s = PAGE_W), uv u = s / PAGE_W, v = far→near. */
export function pageGeometry(segS: number, faceUp: boolean, y: number) {
  const g = new THREE.BufferGeometry();
  const nz = 2;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= segS; i++) {
      const s = (i / segS) * PAGE_W, z = -PAGE_D / 2 + (j / nz) * PAGE_D;
      pos.push(s, y, z);
      uv.push(s / PAGE_W, (PAGE_D / 2 - z) / PAGE_D);
    }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < segS; i++) {
      const a = j * (segS + 1) + i, b = a + 1, c2 = a + segS + 1, d = c2 + 1;
      if (faceUp) idx.push(a, c2, b, b, c2, d);
      else idx.push(a, b, c2, b, d, c2);
    }
  g.setIndex(idx);
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/** Left half reversed (u = 0 at the gutter) and right half, from one printed spread. */
export function spreadHalves(cv: HTMLCanvasElement) {
  const base = canvasTexture(cv, 8);
  const L = base.clone();
  L.repeat.set(-0.5, 1);
  L.offset.set(0.5, 0);
  L.needsUpdate = true;
  const R = base.clone();
  R.repeat.set(0.5, 1);
  R.offset.set(0.5, 0);
  R.needsUpdate = true;
  return { L, R };
}

/* ------------------------------------------------------------------ the book ---------------------------------------- */

/** The turning leaf is a board, not a sheet: pop-up books are printed on card. */
export const LEAF_T = 0.05;
/** Leaf centre line relative to the page surface: lying flat, its top face sits just above the page it covers
 * (the rest of its thickness is hidden in the page block), so a turn starts and lands without a jump. */
const LEAF_LIFT = 0.004 - LEAF_T / 2;

/** The leaf's centre line, gutter (s = 0) to free edge (s = PAGE_W): x, y and the surface angle at each sample. */
export type LeafCurve = { xs: number[]; ys: number[]; phis: number[]; ds: number };

/** Sample the leaf curve at arc length s. Returns the centre point and the surface angle. */
export function sampleLeaf(c: LeafCurve, s: number) {
  const f = Math.min(Math.max(s / c.ds, 0), c.xs.length - 1.0001);
  const i = Math.floor(f), t = f - i;
  return {
    x: c.xs[i] + (c.xs[i + 1] - c.xs[i]) * t,
    y: c.ys[i] + (c.ys[i + 1] - c.ys[i]) * t,
    phi: c.phis[i] + (c.phis[i + 1] - c.phis[i]) * t,
  };
}

/**
 * A thick leaf: front face (group 0), back face (group 1) and the cut edges (group 2), all following one centre line.
 * Front and back share uvs (u = s / PAGE_W), so the reversed left-half texture reads correctly on the back.
 */
function leafSlab(seg: number) {
  const nz = 2;
  const g = new THREE.BufferGeometry();
  const row = seg + 1;
  const faceN = row * (nz + 1);
  // vertices: front grid, back grid, then edge strips (outer edge, near edge, far edge), each with own vertices
  const edgeOuter = 2 * (nz + 1);
  const edgeSide = 2 * row;
  const total = faceN * 2 + edgeOuter + edgeSide * 2;
  g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(total * 3), 3));
  const uv = new Float32Array(total * 2);
  for (let f = 0; f < 2; f++)
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= seg; i++) {
        const k = f * faceN + j * row + i;
        uv[k * 2] = i / seg;
        uv[k * 2 + 1] = 1 - j / nz;
      }
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  const idx: number[] = [];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < seg; i++) {
      const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const frontCount = idx.length;
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < seg; i++) {
      const a = faceN + j * row + i, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  const backCount = idx.length - frontCount;
  const e0 = faceN * 2;
  for (let j = 0; j < nz; j++) {
    const a = e0 + j * 2, b = a + 1, c = a + 2, d = a + 3; // (front, back) pairs down the outer edge
    idx.push(a, c, b, b, c, d);
  }
  for (let side = 0; side < 2; side++) {
    const base = e0 + edgeOuter + side * edgeSide;
    for (let i = 0; i < seg; i++) {
      const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3;
      if (side === 0) idx.push(a, b, c, b, d, c);
      else idx.push(a, c, b, b, c, d);
    }
  }
  g.setIndex(idx);
  g.addGroup(0, frontCount, 0);
  g.addGroup(frontCount, backCount, 1);
  g.addGroup(frontCount + backCount, idx.length - frontCount - backCount, 2);
  return { g, seg, nz, row, faceN, e0, edgeOuter, edgeSide };
}

export type BookHandle = {
  setCover: (angle: number) => void;
  setGround: (side: "L" | "R", tex: THREE.Texture) => void;
  /** Leaf: progress 0 (lying right) … PI (lying left); null hides it. */
  setLeaf: (theta: number | null, dir?: 1 | -1) => void;
  setLeafTextures: (right: THREE.Texture, left: THREE.Texture) => void;
  /** The leaf's current centre line (null while it is hidden). */
  leafCurve: () => LeafCurve | null;
};

const LEAF_SEG = 36;

export const BookBody = forwardRef<BookHandle>(function BookBody(_, ref) {
  const cover = useRef<THREE.Group>(null);
  const spine = useRef<THREE.Group>(null);
  const leaf = useRef<THREE.Group>(null);
  const curve = useRef<LeafCurve | null>(null);

  const m = useMemo(() => {
    const art = coverCanvases();
    const cloth = new THREE.MeshLambertMaterial({ map: canvasTexture(clothCanvas(512, 512, CLOTH, 2)) });
    const coverTop = new THREE.MeshLambertMaterial({ map: art.map, bumpMap: art.bump, bumpScale: 1.6 });
    const edgeTex = canvasTexture(pageEdgeCanvas());
    const edges = new THREE.MeshLambertMaterial({ map: edgeTex });
    const endpaper = new THREE.MeshLambertMaterial({ color: "#E6DCCB" });
    const groundL = new THREE.MeshLambertMaterial({ color: "#ffffff" });
    const groundR = new THREE.MeshLambertMaterial({ color: "#ffffff" });
    const leafA = new THREE.MeshLambertMaterial({ color: "#ffffff" });
    const leafB = new THREE.MeshLambertMaterial({ color: "#ffffff" });
    const leafEdge = new THREE.MeshLambertMaterial({ color: "#E9DFCB" });
    const slab = leafSlab(LEAF_SEG);
    if (typeof location !== "undefined" && location.search.includes("perf")) Object.assign(window, { __bookMats: { groundL, groundR, leafA, leafB } });
    return { cloth, coverTop, edges, endpaper, groundL, groundR, leafA, leafB, leafEdge, slab };
  }, []);

  const geos = useMemo(
    () => ({
      groundR: pageGeometry(1, true, SURF + 0.002),
      // lives in the cover group: faces down while closed, up once the cover has turned over
      groundL: pageGeometry(1, false, SURF - 0.002),
    }),
    [],
  );

  useImperativeHandle(ref, () => ({
    setCover(a) {
      if (cover.current) cover.current.rotation.z = a;
      if (spine.current) spine.current.rotation.z = a / 2;
    },
    setGround(side, tex) {
      const mat = side === "L" ? m.groundL : m.groundR;
      if (mat.map !== tex) {
        mat.map = tex;
        mat.needsUpdate = true;
      }
    },
    setLeafTextures(right, left) {
      if (m.leafA.map !== right) {
        m.leafA.map = right;
        m.leafA.needsUpdate = true;
      }
      if (m.leafB.map !== left) {
        m.leafB.map = left;
        m.leafB.needsUpdate = true;
      }
    },
    setLeaf(theta, dir = 1) {
      if (!leaf.current) return;
      leaf.current.visible = theta !== null;
      if (theta === null) {
        curve.current = null;
        return;
      }
      // curl: the free edge lifts ahead of the gutter going over, lags coming back
      const bend = 0.9 * Math.sin(theta) * dir;
      const ds = PAGE_W / LEAF_SEG;
      const xs: number[] = [0], ys: number[] = [LEAF_LIFT], phis: number[] = [theta];
      for (let i = 1; i <= LEAF_SEG; i++) {
        const u = (i - 0.5) / LEAF_SEG;
        const phi = Math.min(Math.PI, Math.max(0, theta + bend * Math.pow(u, 1.4)));
        xs.push(xs[i - 1] + Math.cos(phi) * ds);
        ys.push(ys[i - 1] + Math.sin(phi) * ds);
        phis.push(phi);
      }
      phis[0] = phis[1];
      curve.current = { xs, ys, phis, ds };
      // the board: each face offset half a thickness along the surface normal
      const { g, seg, nz, row, faceN, e0, edgeOuter, edgeSide } = m.slab;
      const pos = g.getAttribute("position") as THREE.BufferAttribute;
      const h = LEAF_T / 2;
      const zAt = (j: number) => -PAGE_D / 2 + (j / nz) * PAGE_D;
      const surf = (i: number, f: 1 | -1) => [xs[i] - Math.sin(phis[i]) * h * f, ys[i] + Math.cos(phis[i]) * h * f] as const;
      for (let f = 0; f < 2; f++)
        for (let j = 0; j <= nz; j++)
          for (let i = 0; i <= seg; i++) {
            const [x, y] = surf(i, f === 0 ? 1 : -1);
            pos.setXYZ(f * faceN + j * row + i, x, y, zAt(j));
          }
      for (let j = 0; j <= nz; j++) {
        const [fx, fy] = surf(seg, 1), [bx, by] = surf(seg, -1);
        pos.setXYZ(e0 + j * 2, fx, fy, zAt(j));
        pos.setXYZ(e0 + j * 2 + 1, bx, by, zAt(j));
      }
      for (let side = 0; side < 2; side++) {
        const base = e0 + edgeOuter + side * edgeSide;
        const z = side === 0 ? PAGE_D / 2 : -PAGE_D / 2;
        for (let i = 0; i <= seg; i++) {
          const [fx, fy] = surf(i, 1), [bx, by] = surf(i, -1);
          pos.setXYZ(base + i * 2, fx, fy, z);
          pos.setXYZ(base + i * 2 + 1, bx, by, z);
        }
      }
      pos.needsUpdate = true;
      g.computeVertexNormals();
      g.computeBoundingSphere();
    },
    leafCurve: () => curve.current,
  }));

  const coverMats = [m.cloth, m.cloth, m.coverTop, m.endpaper, m.cloth, m.cloth];
  const backMats = [m.cloth, m.cloth, m.endpaper, m.cloth, m.cloth, m.cloth];
  const blockMats = [m.edges, m.endpaper, m.endpaper, m.endpaper, m.edges, m.edges];

  return (
    <group>
      {/* back board and right block */}
      <mesh position={[COVER_W / 2, BOARD_T / 2, 0]} material={backMats} castShadow receiveShadow>
        <boxGeometry args={[COVER_W, BOARD_T, COVER_D]} />
      </mesh>
      <mesh position={[PAGE_W / 2 + 0.04, BOARD_T + BLOCK_T / 2, 0]} material={blockMats} castShadow receiveShadow>
        <boxGeometry args={[PAGE_W - 0.08, BLOCK_T - 0.004, PAGE_D]} />
      </mesh>
      <mesh geometry={geos.groundR} material={m.groundR} receiveShadow />

      {/* the spine folds under the gutter as the cover opens */}
      <group ref={spine} position={[0, 0, 0]}>
        <mesh position={[-0.07, SURF * 1.0, 0]} material={m.cloth} castShadow receiveShadow>
          <boxGeometry args={[0.14, SURF * 2, COVER_D]} />
        </mesh>
      </group>

      {/* cover: front board, left block and the left page, hinged at the gutter */}
      <group position={[0, SURF, 0]}>
        <group ref={cover}>
          <group position={[0, -SURF, 0]}>
            <mesh position={[PAGE_W / 2 + 0.04, SURF + BLOCK_T / 2, 0]} material={blockMats} castShadow receiveShadow>
              <boxGeometry args={[PAGE_W - 0.08, BLOCK_T - 0.004, PAGE_D]} />
            </mesh>
            <mesh position={[COVER_W / 2, SURF + BLOCK_T + BOARD_T / 2, 0]} material={coverMats} castShadow receiveShadow>
              <boxGeometry args={[COVER_W, BOARD_T, COVER_D]} />
            </mesh>
            <mesh geometry={geos.groundL} material={m.groundL} receiveShadow />
          </group>
        </group>
      </group>

      {/* the turning leaf */}
      <group ref={leaf} position={[0, SURF, 0]} visible={false}>
        <mesh geometry={m.slab.g} material={[m.leafA, m.leafB, m.leafEdge]} castShadow receiveShadow />
      </group>
    </group>
  );
});

/** The table the book rests on: warm, neutral, out of focus. */
export function Table() {
  const mat = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1024;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#CFC5B5";
    c.fillRect(0, 0, 1024, 1024);
    // seamless: every soft blotch is drawn on all nine tiles so the repeat has no edges
    const r = rng(21);
    for (let i = 0; i < 10; i++) {
      const x = r() * 1024, y = r() * 1024, rad = 150 + r() * 300, light = r() > 0.5;
      for (const ox of [-1024, 0, 1024])
        for (const oy of [-1024, 0, 1024]) {
          const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
          g.addColorStop(0, light ? "rgba(255,250,238,0.06)" : "rgba(90,60,30,0.05)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          c.fillStyle = g;
          c.fillRect(0, 0, 1024, 1024);
        }
    }
    fibre(c, 1024, 1024, rng(22), 1.2);
    const t = canvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 6);
    return new THREE.MeshLambertMaterial({ map: t });
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} material={mat} receiveShadow>
      <planeGeometry args={[160, 160]} />
    </mesh>
  );
}
