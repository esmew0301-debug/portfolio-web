"use client";

// A fold-out panorama: an accordion of page-sized panels hinged to the book's right edge. Folded, the stack lies on
// the right page; unfolding, each panel swings over its crease in turn and lies flat, extending the world to the
// right. A flap under each panel's near edge swings down once it's flat, so the panorama reads as standing paper,
// not a floating sheet.

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PAGE_D, PAGE_W, SURF, pageGeometry } from "../book-body";
import { STRIP_STAGGER } from "../pieces";

const LAYER = 0.012;

export function FoldOut({ textures, progress }: { textures: THREE.Texture[]; progress: MutableRefObject<number> }) {
  const n = textures.length;
  const hinges = useRef<(THREE.Group | null)[]>([]);
  const flaps = useRef<(THREE.Group | null)[]>([]);

  const m = useMemo(() => {
    const top = pageGeometry(4, true, 0);
    const bottom = pageGeometry(4, false, -0.001);
    const under = new THREE.MeshLambertMaterial({ color: "#E6DCCB" });
    const flapGeo = new THREE.PlaneGeometry(PAGE_W, SURF).translate(PAGE_W / 2, -SURF / 2, 0);
    const flapMat = new THREE.MeshLambertMaterial({ color: "#E3D8C5", side: THREE.DoubleSide });
    const tops = textures.map((t) => new THREE.MeshLambertMaterial({ map: t }));
    return { top, bottom, under, flapGeo, flapMat, tops };
  }, [textures]);

  useFrame(() => {
    const p = progress.current;
    const stagger = STRIP_STAGGER;
    const span = 1 + (n - 1) * stagger;
    for (let i = 0; i < n; i++) {
      const f = Math.min(1, Math.max(0, p * span - i * stagger));
      const e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
      // alternate folds: the first panel lies face down on the page, the next face up on it, and so on
      const sign = i % 2 === 0 ? 1 : -1;
      const g = hinges.current[i];
      if (g) g.rotation.z = sign * Math.PI * (1 - e);
      const fl = flaps.current[i];
      if (fl) {
        // tucked flat under the panel until the panel is down, then it swings down to the table
        const k = Math.min(1, Math.max(0, (f - 0.85) / 0.15));
        fl.rotation.x = (Math.PI / 2) * (1 - k);
        fl.visible = f > 0.02;
      }
    }
  });

  // nested chain: each panel's hinge sits at the far edge of the previous one
  const build = (i: number): React.ReactNode => {
    if (i >= n) return null;
    const yOff = i === 0 ? 0 : i % 2 === 1 ? -LAYER : LAYER;
    return (
      <group key={i} ref={(g) => void (hinges.current[i] = g)} position={[i === 0 ? 0 : PAGE_W, yOff, 0]}>
        <mesh geometry={m.top} material={m.tops[i]} receiveShadow castShadow />
        <mesh geometry={m.bottom} material={m.under} />
        <group ref={(g) => void (flaps.current[i] = g)} position={[0, -0.004, PAGE_D / 2]}>
          <mesh geometry={m.flapGeo} material={m.flapMat} receiveShadow />
        </group>
        {build(i + 1)}
      </group>
    );
  };

  return <group position={[PAGE_W, SURF + 0.006, 0]}>{build(0)}</group>;
}
