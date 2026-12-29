"use client";

// Low-level paper-craft primitives the cover worlds build from: outlines, a horizontal card (a table or counter
// top), printed ground polygons and two motions. They are geometry, not scenery: every world composes its own pieces.

import { useContext, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Card, RiseContext, type CardSpec } from "../pieces";
import { type Painter, type Pt } from "../paper";
import { prefersReduced, type Ground } from "../kit";

/** An ellipse outline centred on (cx, cy). */
export function ellipse(rx: number, ry: number, cx = 0, cy = 0, n = 24): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt;
  });
}

/** A rectangle standing on y = 0 (or from y0), centred on x. */
export const box = (w: number, h: number, y0 = 0, x0 = 0): Pt[] => [
  [x0 - w / 2, y0], [x0 + w / 2, y0], [x0 + w / 2, y0 + h], [x0 - w / 2, y0 + h],
];

/** A card lying flat at height y (a table top, a counter, a shelf board). Its outline's y runs toward the back. */
export function Slab({ spec, y, at = [0, 0] }: { spec: CardSpec; y: number; at?: [number, number] }) {
  return (
    <group position={[at[0], y, at[1]]} rotation={[-Math.PI / 2, 0, 0]}>
      <Card {...spec} />
    </group>
  );
}

/** Print a polygon on a page surface, in world units. */
export function fillPoly(g: Ground, pts: Pt[], color: string, alpha = 1) {
  const { ctx, gx, gz } = g;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  pts.forEach(([x, z], i) => (i ? ctx.lineTo(gx(x), gz(z)) : ctx.moveTo(gx(x), gz(z))));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Print a stroked line on a page surface, in world units (`dash` in world units too). */
export function strokeLine(g: Ground, pts: Pt[], color: string, width: number, dash?: [number, number]) {
  const { ctx, gx, gz, s } = g;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width * s;
  ctx.lineCap = dash ? "butt" : "round";
  if (dash) ctx.setLineDash([dash[0] * s, dash[1] * s]);
  ctx.beginPath();
  pts.forEach(([x, z], i) => (i ? ctx.lineTo(gx(x), gz(z)) : ctx.moveTo(gx(x), gz(z))));
  ctx.stroke();
  ctx.restore();
}

/**
 * Traffic: travel along a local axis and come round again. Its children move from `from` to `to` (local units),
 * growing from nothing at the start and shrinking away at the end, so the loop never jumps; scaling is about the
 * base, so the foot stays on the paper. Moving things aren't hinged to the page: like the birds, they are `free`
 * (validate.ts) and only shown while the page lies fully open, growing in as it settles. Reduced motion parks them.
 */
export function Travel({ at, y = 0, from, to, speed = 0.5, phase = 0, axis = "x", ease = 0.12, name, children }: { at: [number, number]; y?: number; from: number; to: number; speed?: number; phase?: number; axis?: "x" | "z"; ease?: number; name: string; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const rise = useContext(RiseContext);
  const shown = useRef(0);
  useFrame((state, dt) => {
    const o = g.current;
    if (!o) return;
    const r = rise.current;
    const open = r.cover > Math.PI * 0.97 && r.up && !r.onLeaf && r.open > Math.PI * 0.97;
    shown.current = open ? Math.min(1, shown.current + Math.min(dt, 0.05) / 0.5) : 0;
    o.visible = shown.current > 0;
    if (!o.visible) return;
    const u = prefersReduced() ? 0.5 : ((((state.clock.elapsedTime * speed) / Math.abs(to - from) + phase) % 1) + 1) % 1;
    o.position[axis] = from + (to - from) * u;
    const k = Math.min(1, u / ease, (1 - u) / ease, shown.current);
    o.scale.setScalar(Math.max(0.001, k * k * (3 - 2 * k)));
  });
  return (
    <group position={[at[0], y, at[1]]}>
      <group ref={g} visible={false} userData={{ free: name }}>
        {children}
      </group>
    </group>
  );
}

/** Bob up and down a little (above its rest, never below): a float on the swell, a steaming lid. */
export function Bob({ amp = 0.05, speed = 1.2, phase = 0, children }: { amp?: number; speed?: number; phase?: number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current || prefersReduced()) return;
    g.current.position.y = (Math.sin(state.clock.elapsedTime * speed + phase) * 0.5 + 0.5) * amp;
  });
  return <group ref={g}>{children}</group>;
}

/** Turn about one local axis, back and forth (`amp` radians) or round and round (`amp` 0). */
export function Rock({ amp = 0.2, speed = 1, phase = 0, axis = "z", children }: { amp?: number; speed?: number; phase?: number; axis?: "x" | "y" | "z"; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (!g.current || prefersReduced()) return;
    if (amp === 0) g.current.rotation[axis] += Math.min(dt, 0.05) * speed;
    else g.current.rotation[axis] = Math.sin(state.clock.elapsedTime * speed + phase) * amp;
  });
  return <group ref={g}>{children}</group>;
}

/** An oval on a stem (a hand mirror, a lollipop sign): stem `neck` wide from y = 0 up into an ellipse centred at cy. */
export function stemmed(rx: number, ry: number, cy: number, neck: number, n = 32): Pt[] {
  const d = Math.asin(Math.min(0.95, neck / 2 / rx));
  const arc: Pt[] = Array.from({ length: n + 1 }, (_, i) => {
    const a = -Math.PI / 2 + d + (i / n) * (Math.PI * 2 - 2 * d);
    return [Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt;
  });
  return [[-neck / 2, 0], [neck / 2, 0], ...arc];
}

/**
 * Flat printed ink, no cut-paper shadow. Every `p.rect` / `p.circle` is a cut layer with a blurred shadow, which is
 * costly to raster; repeated small details (tiles, rows of bottles, pixels) are printed flat instead.
 */
export function inkRect(p: Painter, x: number, y: number, w: number, h: number, fill: string, alpha = 1) {
  p.ink([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, alpha);
}
export function inkDot(p: Painter, cx: number, cy: number, r: number, fill: string, alpha = 1) {
  p.ink((c) => c.arc(p.X(cx), p.Y(cy), r * p.k, 0, Math.PI * 2), fill, alpha);
}
