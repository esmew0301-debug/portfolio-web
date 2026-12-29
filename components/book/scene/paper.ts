// Paper toolkit: outlines, layered-collage prints on canvas, die-cut card geometry and matte materials.
//
// One outline (points in scene units, base at y = 0) drives both the extruded card and its printed texture, so the
// printed ink line sits exactly on the cut edge. Prints are small collages: every layer drops a short warm shadow on
// what lies under it and shows a pale lip on its lit (upper-left) edges; a quiet fibre goes over the top.

import * as THREE from "three";

export type Pt = [number, number];

export const PAPER = {
  ivory: "#F5F0E6",
  cream: "#E9E0D2",
  kraft: "#CBB99B",
  brown: "#806B53",
  green: "#8A9A78",
  blue: "#9AABB8",
  terracotta: "#BD8065",
  ink: "#292722",
  edge: "#4A3626", // the card's printed outline and cut thickness
};

/* ------------------------------------------------------------------ random ------------------------------------------ */

export function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

/* ----------------------------------------------------------------- colour ------------------------------------------- */

export function shade(hex: string, amt: number) {
  // amt in [-1, 1]: mix toward black or toward a warm cream.
  const c = new THREE.Color(hex);
  const t = new THREE.Color(amt < 0 ? "#2a1d14" : "#fff6e6");
  c.lerp(t, Math.abs(amt));
  return `#${c.getHexString()}`;
}

/* ----------------------------------------------------------------- outlines ----------------------------------------- */

/** Closed Catmull-Rom through the points, so lobed silhouettes stay round. */
export function smooth(pts: Pt[], samples = 6): Pt[] {
  const out: Pt[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < samples; k++) {
      const t = k / samples, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return out;
}

export const shape = {
  rect(w: number, h: number): Pt[] {
    return [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
  },
  /** Rectangle with rounded top corners. */
  roundTop(w: number, h: number, r: number): Pt[] {
    const pts: Pt[] = [[-w / 2, 0], [w / 2, 0]];
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * (Math.PI / 2);
      pts.push([w / 2 - r + r * Math.cos(a), h - r + r * Math.sin(a)]);
    }
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI / 2 + (i / 6) * (Math.PI / 2);
      pts.push([-w / 2 + r + r * Math.cos(a), h - r + r * Math.sin(a)]);
    }
    return pts;
  },
  /** House facade: walls of height h, gable rising g above. */
  gable(w: number, h: number, g: number, eave = 0): Pt[] {
    return [[-w / 2, 0], [w / 2, 0], [w / 2, h], [w / 2 + eave, h], [0, h + g], [-w / 2 - eave, h], [-w / 2, h]];
  },
  /** A soft lobed mound (bush, rock, hill): flat base, `lobes` bumps along the top. */
  mound(w: number, h: number, lobes: number, seed: number, jag = 0.18): Pt[] {
    const r = rng(seed);
    const ctrl: Pt[] = [[w / 2, 0]];
    for (let i = 0; i <= lobes; i++) {
      const t = i / lobes;
      const x = w / 2 - t * w;
      const env = Math.sin(Math.PI * (0.08 + 0.84 * t));
      const y = h * (0.35 + 0.65 * env) * (1 - jag / 2 + r() * jag);
      ctrl.push([x * 0.94, y]);
    }
    ctrl.push([-w / 2, 0]);
    const pts = smooth(ctrl, 5).filter((p) => p[1] >= -0.001);
    pts.push([-w / 2, 0], [w / 2, 0]);
    return dedupe(pts.map(([x, y]) => [x, Math.max(0, y)] as Pt));
  },
  /** A round tree crown on a trunk: one silhouette for a crossed tree card. */
  tree(w: number, h: number, trunkW: number, trunkH: number, seed: number): Pt[] {
    const r = rng(seed);
    const cy = trunkH + (h - trunkH) / 2;
    const rx = w / 2, ry = (h - trunkH) / 2;
    const n = 9;
    const crown: Pt[] = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + 0.2;
      const k = 0.9 + r() * 0.16;
      crown.push([Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    // sort the crown loop by angle from the bottom, going counter-clockwise, and drop what the trunk covers
    const ang = (p: Pt) => {
      let a = Math.atan2(p[1] - cy, p[0]);
      if (a <= -Math.PI / 2) a += Math.PI * 2;
      return a;
    };
    const ring = smooth(crown, 6)
      .filter(([x, y]) => !(Math.abs(x) < trunkW / 2 && y < cy))
      .sort((a, b) => ang(a) - ang(b));
    return dedupe([[trunkW / 2, 0], ...ring, [-trunkW / 2, 0]]);
  },
  /** A stepped pine: `tiers` triangles stacked on a trunk. */
  pine(w: number, h: number, tiers: number, trunkW: number, trunkH: number): Pt[] {
    const pts: Pt[] = [[trunkW / 2, 0], [trunkW / 2, trunkH]];
    const th = (h - trunkH) / (tiers * 0.78 + 0.22);
    const right: Pt[] = [];
    for (let i = 0; i < tiers; i++) {
      const y0 = trunkH + i * th * 0.78;
      const ww = (w / 2) * (1 - i / (tiers + 0.6));
      right.push([ww, y0], [ww * 0.45, y0 + th * 0.72]);
    }
    for (const p of right) pts.push(p);
    pts.push([0, h]);
    for (const p of right.slice().reverse()) pts.push([-p[0], p[1]]);
    pts.push([-trunkW / 2, trunkH], [-trunkW / 2, 0]);
    return dedupe(pts);
  },
  /** A post with a sign board or lamp on top. */
  post(postW: number, h: number, boardW: number, boardH: number): Pt[] {
    return [
      [postW / 2, 0], [postW / 2, h - boardH], [boardW / 2, h - boardH], [boardW / 2, h],
      [-boardW / 2, h], [-boardW / 2, h - boardH], [-postW / 2, h - boardH], [-postW / 2, 0],
    ];
  },
  /** Arrow board on a post (signpost arm). */
  arrowSign(len: number, bh: number, dir: 1 | -1, postW: number, h: number): Pt[] {
    const y0 = h - bh;
    const tip = len * dir;
    const base: Pt[] = [
      [postW / 2, 0], [postW / 2, y0],
      ...(dir === 1
        ? ([[tip - bh * 0.5, y0], [tip, y0 + bh / 2], [tip - bh * 0.5, y0 + bh], [-postW / 2, y0 + bh]] as Pt[])
        : ([[postW / 2, y0 + bh], [tip + bh * 0.5, y0 + bh], [tip, y0 + bh / 2], [tip + bh * 0.5, y0]] as Pt[])),
      [-postW / 2, y0], [-postW / 2, 0],
    ];
    return dedupe(base);
  },
};

function dedupe(pts: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (const p of pts) {
    const q = out[out.length - 1];
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4) out.push(p);
  }
  const a = out[0], b = out[out.length - 1];
  if (out.length > 2 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) out.pop();
  return out;
}

export function bbox(pts: Pt[]) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY };
}

/* ------------------------------------------------------------------ painter ----------------------------------------- */

export type Painter = {
  ctx: CanvasRenderingContext2D;
  /** Pixels per scene unit. */
  k: number;
  rand: () => number;
  /** Move to unit coordinates. */
  X: (x: number) => number;
  Y: (y: number) => number;
  /** A cut layer: soft warm shadow under it, pale lip on its lit edges. */
  layer: (path: Pt[] | ((c: CanvasRenderingContext2D) => void), fill: string, opts?: { lift?: number; lip?: number }) => void;
  rect: (x: number, y: number, w: number, h: number, fill: string, r?: number, opts?: { lift?: number }) => void;
  circle: (cx: number, cy: number, r: number, fill: string, opts?: { lift?: number }) => void;
  poly: (pts: Pt[], fill: string, opts?: { lift?: number }) => void;
  /** Printed (flat) ink: no shadow. */
  ink: (path: Pt[] | ((c: CanvasRenderingContext2D) => void), fill: string, alpha?: number) => void;
  line: (pts: Pt[], stroke: string, width: number, alpha?: number) => void;
  text: (s: string, x: number, y: number, size: number, color: string, opts?: { weight?: number; font?: string; align?: CanvasTextAlign; spacing?: number }) => void;
};

const SHADOW = "rgba(84, 46, 22, 0.38)";
const LIP = "rgba(255, 249, 236, 0.6)";

function tracePts(c: CanvasRenderingContext2D, pts: Pt[], X: (x: number) => number, Y: (y: number) => number) {
  c.moveTo(X(pts[0][0]), Y(pts[0][1]));
  for (let i = 1; i < pts.length; i++) c.lineTo(X(pts[i][0]), Y(pts[i][1]));
  c.closePath();
}

export type PrintFn = (p: Painter) => void;

/** Paint a print for an outline. Returns a canvas whose edges are the outline's bounding box. */
export function paintPrint(outline: Pt[], base: string, print: PrintFn | undefined, opts: { px?: number; seed?: number; fibre?: number } = {}) {
  const bb = bbox(outline);
  const maxPx = opts.px ?? 512;
  const k = maxPx / Math.max(bb.w, bb.h);
  const W = Math.max(8, Math.round(bb.w * k));
  const H = Math.max(8, Math.round(bb.h * k));
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d")!;
  const X = (x: number) => (x - bb.minX) * k;
  const Y = (y: number) => (bb.maxY - y) * k;
  const rand = rng(opts.seed ?? 7);
  const u = Math.max(1.2, Math.min(W, H) / 110); // one "paper step" in px

  const trace = (path: Pt[] | ((c: CanvasRenderingContext2D) => void)) => {
    ctx.beginPath();
    if (typeof path === "function") path(ctx);
    else tracePts(ctx, path, X, Y);
  };

  const layer: Painter["layer"] = (path, fill, o = {}) => {
    const lift = o.lift ?? 1;
    ctx.save();
    ctx.shadowColor = SHADOW;
    ctx.shadowBlur = u * 2.4 * lift;
    ctx.shadowOffsetX = u * 1.1 * lift;
    ctx.shadowOffsetY = u * 1.5 * lift;
    ctx.fillStyle = fill;
    trace(path);
    ctx.fill();
    ctx.restore();
    // lip: the path stroked a step down-right, clipped to the shape, leaves a pale line on the upper-left edges
    ctx.save();
    trace(path);
    ctx.clip();
    ctx.translate(u * 0.9, u * 0.9);
    ctx.strokeStyle = LIP;
    ctx.lineWidth = u * 1.3 * (o.lip ?? 1);
    trace(path);
    ctx.stroke();
    ctx.restore();
  };

  const roundRectPath = (x: number, y: number, w: number, h: number, r: number) => (c: CanvasRenderingContext2D) => {
    const x0 = X(x), y0 = Y(y + h), ww = w * k, hh = h * k, rr = Math.min(r * k, ww / 2, hh / 2);
    c.moveTo(x0 + rr, y0);
    c.arcTo(x0 + ww, y0, x0 + ww, y0 + hh, rr);
    c.arcTo(x0 + ww, y0 + hh, x0, y0 + hh, rr);
    c.arcTo(x0, y0 + hh, x0, y0, rr);
    c.arcTo(x0, y0, x0 + ww, y0, rr);
    c.closePath();
  };

  const p: Painter = {
    ctx,
    k,
    rand,
    X,
    Y,
    layer,
    rect: (x, y, w, h, fill, r = 0, o) => layer(roundRectPath(x, y, w, h, r), fill, o),
    circle: (cx, cy, r, fill, o) => layer((c) => c.arc(X(cx), Y(cy), r * k, 0, Math.PI * 2), fill, o),
    poly: (pts, fill, o) => layer(pts, fill, o),
    ink: (path, fill, alpha = 1) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fill;
      trace(path);
      ctx.fill();
      ctx.restore();
    },
    line: (pts, stroke, width, alpha = 1) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width * k;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(X(pts[0][0]), Y(pts[0][1]));
      for (let i = 1; i < pts.length; i++) ctx.lineTo(X(pts[i][0]), Y(pts[i][1]));
      ctx.stroke();
      ctx.restore();
    },
    text: (s, x, y, size, color, o = {}) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.textAlign = o.align ?? "center";
      ctx.textBaseline = "middle";
      ctx.font = `${o.weight ?? 600} ${size * k}px ${o.font ?? FONTS.serif}`;
      if (o.spacing) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${o.spacing * k}px`;
      ctx.fillText(s, X(x), Y(y));
      ctx.restore();
    },
  };

  // base sheet
  ctx.save();
  trace(outline);
  ctx.clip();
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  mottle(ctx, W, H, rand, 0.05);
  print?.(p);
  fibre(ctx, W, H, rand, opts.fibre ?? 1);
  ctx.restore();

  // the printed outline at the cut: a thin dark-brown line, and a pale highlight just inside on the lit side
  ctx.save();
  trace(outline);
  ctx.clip();
  ctx.lineJoin = "round";
  ctx.strokeStyle = PAPER.edge;
  ctx.lineWidth = Math.max(2, Math.min(W, H) / 70);
  trace(outline);
  ctx.stroke();
  ctx.translate(u * 1.6, u * 1.6);
  ctx.strokeStyle = "rgba(255,248,232,0.35)";
  ctx.lineWidth = u * 1.1;
  trace(outline);
  ctx.stroke();
  ctx.restore();
  return cv;
}

/** Large-scale value drift so a fill never reads as flat vector colour. */
export function mottle(ctx: CanvasRenderingContext2D, W: number, H: number, rand: () => number, amt: number) {
  const n = 7;
  for (let i = 0; i < n; i++) {
    const x = rand() * W, y = rand() * H, r = (0.3 + rand() * 0.5) * Math.max(W, H);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const light = rand() > 0.5;
    g.addColorStop(0, light ? `rgba(255,250,238,${amt})` : `rgba(90,60,30,${amt * 0.8})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}

/** Quiet paper fibre: specks and short curved hairs, light and dark. */
export function fibre(ctx: CanvasRenderingContext2D, W: number, H: number, rand: () => number, amount = 1) {
  // batched: one path per colour instead of a fill (and a colour parse) per speck. Same random sequence, so the
  // same specks and hairs land in the same places.
  const area = W * H;
  const specks = Math.round((area / 900) * amount);
  const sLight = new Path2D(), sDark = new Path2D();
  for (let i = 0; i < specks; i++) {
    const light = rand() > 0.45;
    const s = 0.6 + rand() * 1.4;
    (light ? sLight : sDark).rect(rand() * W, rand() * H, s, s);
  }
  ctx.fillStyle = "rgba(255,252,242,0.10)";
  ctx.fill(sLight);
  ctx.fillStyle = "rgba(70,45,25,0.07)";
  ctx.fill(sDark);
  const hairs = Math.round((area / 5200) * amount);
  const hLight = new Path2D(), hDark = new Path2D();
  for (let i = 0; i < hairs; i++) {
    const light = rand() > 0.4;
    const x = rand() * W, y = rand() * H, a = rand() * Math.PI, l = 3 + rand() * 9;
    const h = light ? hLight : hDark;
    h.moveTo(x, y);
    h.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
  }
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = "rgba(255,252,240,0.16)";
  ctx.stroke(hLight);
  ctx.strokeStyle = "rgba(80,52,28,0.09)";
  ctx.stroke(hDark);
}

/**
 * Canvas text pays one-off costs the first time each weight and style of the variable serif is drawn, and the first
 * time a glyph needs a fallback font. Draw each one the book uses once, one per idle moment.
 */
export function warmCanvasFonts(idle: (fn: () => void) => void) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const ctx = cv.getContext("2d")!;
  const styles = ["600", "700", "500", "400", "italic 400", "italic 500", "italic 600"];
  const step = () => {
    const st = styles.shift();
    if (!st) return;
    ctx.font = `${st} 40px ${FONTS.serif}`;
    // symbols the serif lacks (✓ on visited signs, ★, arrows) send the browser on a slow system-font fallback search
    // the first time: 111 ms for the first ✓ on a phone-class CPU
    ctx.fillText("Aa✓★→←↗·–—×", 4, 44);
    ctx.font = `${st} 40px Georgia, serif`;
    ctx.fillText("Aa", 4, 44);
    idle(step);
  };
  idle(step);
}

/** The serif used for printed lettering; set from next/font before any print is painted. */
export const FONTS = { serif: `"Fraunces", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif` };

/* ------------------------------------------------------------------ geometry ---------------------------------------- */

/** Extruded die-cut card, centred on its thickness, with groups 0 front (print), 1 cut edge, 2 back. */
export function cardGeometry(outline: Pt[], thickness: number) {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: false, curveSegments: 1, steps: 1 });
  g.translate(0, 0, -thickness / 2);
  const src = g.index ? g.toNonIndexed() : g;
  const pos = src.getAttribute("position") as THREE.BufferAttribute;
  const bb = bbox(outline);
  const front: number[] = [], side: number[] = [], back: number[] = [];
  const zf = thickness / 2 - 1e-5, zb = -thickness / 2 + 1e-5;
  for (let t = 0; t < pos.count / 3; t++) {
    const z0 = pos.getZ(t * 3), z1 = pos.getZ(t * 3 + 1), z2 = pos.getZ(t * 3 + 2);
    const tri = [t * 3, t * 3 + 1, t * 3 + 2];
    if (z0 > zf && z1 > zf && z2 > zf) front.push(...tri);
    else if (z0 < zb && z1 < zb && z2 < zb) back.push(...tri);
    else side.push(...tri);
  }
  const order = [...front, ...side, ...back];
  const P = new Float32Array(order.length * 3);
  const UV = new Float32Array(order.length * 2);
  // which face each vertex belongs to (0 printed front, 1 cut edge, 2 back): one material draws all three
  const F = new Float32Array(order.length);
  F.fill(1, front.length, front.length + side.length);
  F.fill(2, front.length + side.length);
  order.forEach((vi, i) => {
    const x = pos.getX(vi), y = pos.getY(vi), z = pos.getZ(vi);
    P[i * 3] = x;
    P[i * 3 + 1] = y;
    P[i * 3 + 2] = z;
    UV[i * 2] = (x - bb.minX) / bb.w;
    UV[i * 2 + 1] = (y - bb.minY) / bb.h;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(P, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(UV, 2));
  out.setAttribute("face", new THREE.BufferAttribute(F, 1));
  out.addGroup(0, front.length, 0);
  out.addGroup(front.length, side.length, 1);
  out.addGroup(front.length + side.length, back.length, 2);
  out.computeVertexNormals();
  g.dispose();
  if (src !== g) src.dispose();
  return out;
}

/* ------------------------------------------------------------------ materials --------------------------------------- */

const texCache = new Map<string, THREE.Texture>();

export function canvasTexture(cv: HTMLCanvasElement, anisotropy = 4) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
}

/** Cached print texture for a card kind/variant. */
export function printTexture(key: string, outline: Pt[], base: string, print?: PrintFn, opts?: { px?: number; seed?: number; fibre?: number }) {
  let t = texCache.get(key);
  if (!t) {
    const t0 = performance.now();
    t = canvasTexture(paintPrint(outline, base, print, opts));
    texCache.set(key, t);
    if (PERF && performance.now() - t0 > 8) performance.measure(`print:${key}`, { start: t0 });
  }
  return t;
}
const PERF = typeof location !== "undefined" && location.search.includes("perf");

/*
 * Print lifetimes. Every mounted card holds its print; a print no page uses moves to a recently-used pool so turning
 * back is free, and beyond the pool's size the oldest are freed (GPU texture, canvas and its materials). Without this
 * every page ever visited stayed in GPU memory: ~600 textures after one tour of the book.
 */
const refs = new Map<string, number>();
const idle = new Set<string>(); // insertion order = least recently released first
const IDLE_MAX = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches ? 120 : 360;
export function retainPrint(key: string) {
  refs.set(key, (refs.get(key) ?? 0) + 1);
  idle.delete(key);
}
export function releasePrint(key: string) {
  const n = (refs.get(key) ?? 1) - 1;
  if (n > 0) return void refs.set(key, n);
  refs.delete(key);
  idle.delete(key);
  idle.add(key);
  while (idle.size > IDLE_MAX) {
    const old = idle.values().next().value as string;
    idle.delete(old);
    const t = texCache.get(old);
    if (!t) continue;
    texCache.delete(old);
    for (const [mk, m] of paperCache) {
      if (m.map !== t) continue;
      m.dispose();
      paperCache.delete(mk);
    }
    const m = matCache.get(t);
    if (m) {
      m.dispose();
      matCache.delete(t);
    }
    t.dispose();
  }
}

let edgeMat: THREE.MeshLambertMaterial | null = null;
let backMat: THREE.MeshLambertMaterial | null = null;
export function edgeMaterial() {
  return (edgeMat ??= new THREE.MeshLambertMaterial({ color: "#5b4331" }));
}
export function backMaterial() {
  return (backMat ??= new THREE.MeshLambertMaterial({ color: "#e4d8c2" }));
}

const matCache = new Map<THREE.Texture, THREE.MeshLambertMaterial>();
export function printMaterial(t: THREE.Texture) {
  let m = matCache.get(t);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ map: t });
    matCache.set(t, m);
  }
  return m;
}

/**
 * One material for a whole card: the printed front, the cut edge and the back, told apart by the geometry's `face`
 * attribute. A card is then one draw call in the colour pass and one in the shadow pass instead of three each, and
 * every card shares one shader program. Looks identical to the three-material version (same Lambert shading).
 */
const paperCache = new Map<string, THREE.MeshLambertMaterial>();
export function paperMaterial(front: THREE.Texture, edge = "#5b4331", back: string | "print" = "#e4d8c2") {
  const key = `${front.uuid}|${edge}|${back}`;
  let m = paperCache.get(key);
  if (m) return m;
  m = new THREE.MeshLambertMaterial({ map: front });
  const edgeColor = { value: new THREE.Color(edge) };
  const backColor = { value: new THREE.Color(back === "print" ? "#ffffff" : back) };
  const backPrint = back === "print";
  m.onBeforeCompile = (sh) => {
    sh.uniforms.edgeColor = edgeColor;
    sh.uniforms.backColor = backColor;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float face;\nvarying float vFace;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFace = face;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 edgeColor;\nuniform vec3 backColor;\nvarying float vFace;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        if (vFace > 0.5 && vFace < 1.5) diffuseColor.rgb = edgeColor;
        ${backPrint ? "" : "else if (vFace >= 1.5) diffuseColor.rgb = backColor;"}`,
      );
  };
  m.customProgramCacheKey = () => (backPrint ? "paper-bp" : "paper");
  paperCache.set(key, m);
  return m;
}

/** Card materials: printed front, dark cut edge, plain (or printed) back. */
export function cardMaterials(front: THREE.Texture, back?: THREE.Texture) {
  return [printMaterial(front), edgeMaterial(), back ? printMaterial(back) : backMaterial()];
}
