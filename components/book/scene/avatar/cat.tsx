"use client";

// A small white cat in the same folded paper as Esme: white stock with fibre, the book's dark cut-paper line, pink
// ears and nose, a red collar with a little gold bell (the leash clips on there). It stands, breathes, looks about,
// blinks and swishes its tail; every motion is periodic, so the loop never jumps. Sizes are in scene units at size 1
// (about 0.26 to the tips of the ears); it faces +z.

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Part, g, lambert, limb, weldRigid } from "./avatar";

const C = {
  fur: "#F7F3EC",
  pink: "#E9A3A0",
  eye: "#2A2320",
  collar: "#C2533F",
  bell: "#D7B56D",
};

const TAIL = 4;
const TAIL_LEN = 0.052;

/** A tail segment, rising from its joint. */
const up = (rTop: number, rBot: number, len: number) =>
  g(`up|${rTop}|${rBot}|${len}`, () => {
    const c = new THREE.CylinderGeometry(rTop, rBot, len, 6, 1);
    c.translate(0, len / 2, 0);
    return c;
  });

const ellipsoid = (key: string, sx: number, sy: number, sz: number, w = 12, h = 9) =>
  g(`cat-${key}`, () => {
    const s = new THREE.SphereGeometry(1, w, h);
    s.scale(sx, sy, sz);
    return s;
  });

export function Cat({ size = 1, phase = 0 }: { size?: number; phase?: number }) {
  const root = useRef<THREE.Group>(null);
  const parts = useRef<{ head?: THREE.Object3D; body?: THREE.Object3D; eyes: THREE.Object3D[]; tail: THREE.Object3D[] } | null>(null);
  const welded = useRef<THREE.BufferGeometry[]>([]);
  useEffect(() => () => welded.current.forEach((x) => x.dispose()), []);
  const m = useMemo(
    () => ({
      fur: lambert(C.fur, { lift: 0.06 }),
      pink: lambert(C.pink),
      eye: lambert(C.eye),
      collar: lambert(C.collar),
      bell: lambert(C.bell),
    }),
    [],
  );

  useFrame((state) => {
    if (!root.current) return;
    if (!parts.current) {
      const r = root.current;
      parts.current = {
        head: r.getObjectByName("cat-head"),
        body: r.getObjectByName("cat-body"),
        eyes: ["cat-eye-l", "cat-eye-r"].map((n) => r.getObjectByName(n)!).filter(Boolean),
        tail: Array.from({ length: TAIL }, (_, i) => r.getObjectByName(`cat-tail-${i}`)!).filter(Boolean),
      };
      welded.current = weldRigid(r);
    }
    const t = state.clock.elapsedTime + phase;
    const { head, body, eyes, tail } = parts.current;
    // looks about: up at her, out at the reader, and back (a smooth 8 s loop)
    if (head) head.rotation.set(-0.12 + 0.1 * Math.sin((t * Math.PI * 2) / 8), 0.45 * Math.sin((t * Math.PI * 2) / 8 + 0.6), 0.08 * Math.sin((t * Math.PI * 2) / 4));
    if (body) body.scale.set(1, 1 + 0.025 * Math.sin(t * 2.6), 1);
    const shut = t % 4.3 < 0.12;
    for (const e of eyes) e.scale.y = shut ? 0.15 : 1;
    tail.forEach((seg, i) => {
      seg.rotation.set(i === 0 ? -0.75 : 0.22, 0, 0.32 * Math.sin(t * 2.2 - i * 0.55));
    });
  });

  return (
    <group ref={root} scale={size}>
      {/* four short legs */}
      {[
        [0.042, 0.075],
        [-0.042, 0.075],
        [0.042, -0.07],
        [-0.042, -0.07],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0.1, z]}>
          <Part geometry={limb(0.019, 0.016, 0.1)} material={m.fur} />
        </group>
      ))}
      <group name="cat-body" position={[0, 0.135, 0]}>
        <Part geometry={ellipsoid("body", 0.068, 0.062, 0.125)} material={m.fur} />
      </group>
      {/* the tail: five segments curling up behind */}
      <group position={[0, 0.15, -0.11]}>
        <TailSeg i={0} m={m.fur} />
      </group>
      {/* head on a short neck, with the collar at its base */}
      <group position={[0, 0.175, 0.1]}>
        <Part geometry={ellipsoid("collar", 0.048, 0.014, 0.044, 10, 4)} material={m.collar} position={[0, -0.005, 0.005]} shadow={false} />
        <Part geometry={g("cat-bell", () => new THREE.IcosahedronGeometry(0.011, 0))} material={m.bell} position={[0, -0.016, 0.05]} ink={false} shadow={false} />
        <group name="leash-collar" position={[0, -0.016, 0.05]} />
        <group name="cat-head" position={[0, 0.045, 0.03]}>
          <Part geometry={ellipsoid("head", 0.066, 0.06, 0.06)} material={m.fur} />
          {[1, -1].map((s) => (
            <group key={s} position={[s * 0.036, 0.045, -0.006]} rotation={[0, 0, -s * 0.28]}>
              <Part geometry={g("cat-ear", () => { const c = new THREE.ConeGeometry(0.024, 0.05, 4); c.rotateY(Math.PI / 4); c.translate(0, 0.022, 0); return c; })} material={m.fur} />
              <Part geometry={g("cat-ear-in", () => { const c = new THREE.ConeGeometry(0.013, 0.032, 3); c.translate(0, 0.016, 0); return c; })} material={m.pink} position={[0, 0.002, 0.012]} ink={false} shadow={false} />
            </group>
          ))}
          {/* muzzle, nose and eyes */}
          <Part geometry={ellipsoid("muzzle", 0.032, 0.022, 0.022, 10, 6)} material={m.fur} position={[0, -0.02, 0.05]} shadow={false} />
          <Part geometry={g("cat-nose", () => { const o = new THREE.OctahedronGeometry(0.008, 0); o.scale(1.2, 0.8, 0.8); return o; })} material={m.pink} position={[0, -0.009, 0.071]} ink={false} shadow={false} />
          {[1, -1].map((s) => (
            <group key={s} name={s > 0 ? "cat-eye-l" : "cat-eye-r"} position={[s * 0.026, 0.006, 0.053]}>
              <Part geometry={ellipsoid("eye", 0.0085, 0.011, 0.006, 8, 6)} material={m.eye} ink={false} shadow={false} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

/** One tail segment and, inside it, the rest of the tail (each joint bends a little more). */
function TailSeg({ i, m }: { i: number; m: THREE.Material }) {
  const r0 = 0.014 - i * 0.0019;
  return (
    <group name={`cat-tail-${i}`}>
      <Part geometry={up(r0 - 0.0015, r0, TAIL_LEN)} material={m} shadow={false} />
      {i + 1 < TAIL && (
        <group position={[0, TAIL_LEN, 0]}>
          <TailSeg i={i + 1} m={m} />
        </group>
      )}
    </group>
  );
}

/**
 * A leash: a slack cord from one named anchor to another, both inside `scope`, re-hung every frame so it follows the
 * hand and the collar. The cord sags like a light rope.
 */
export function Leash({ from, to, color = C.collar, radius = 0.0055, sag = 0.3 }: { from: string; to: string; color?: string; radius?: number; sag?: number }) {
  const group = useRef<THREE.Group>(null);
  const ends = useRef<{ a: THREE.Object3D; b: THREE.Object3D } | null>(null);
  const N = 22;
  const SIDES = 5;
  const { geom, mat } = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array((N + 1) * SIDES * 3), 3));
    const idx: number[] = [];
    for (let i = 0; i < N; i++)
      for (let k = 0; k < SIDES; k++) {
        const a = i * SIDES + k, b = i * SIDES + ((k + 1) % SIDES), c = a + SIDES, d = b + SIDES;
        idx.push(a, c, b, b, c, d);
      }
    geom.setIndex(idx);
    return { geom, mat: new THREE.MeshLambertMaterial({ color }) };
  }, [color]);
  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), p: new THREE.Vector3(), q: new THREE.Vector3(), t: new THREE.Vector3(), n: new THREE.Vector3(), bn: new THREE.Vector3() }), []);

  useFrame(() => {
    const grp = group.current;
    if (!grp) return;
    if (!ends.current) {
      // the anchors live in the same figure group as the leash
      const scope = grp.parent;
      const a = scope?.getObjectByName(from), b = scope?.getObjectByName(to);
      if (!a || !b) return;
      ends.current = { a, b };
    }
    const { a, b, p, q, t, n, bn } = tmp;
    ends.current.a.getWorldPosition(a);
    ends.current.b.getWorldPosition(b);
    grp.worldToLocal(a);
    grp.worldToLocal(b);
    const dist = a.distanceTo(b);
    // a quadratic curve whose middle hangs below the straight line
    const mid = p.addVectors(a, b).multiplyScalar(0.5);
    mid.y -= dist * sag;
    const pos = geom.getAttribute("position") as THREE.BufferAttribute;
    const at = (u: number, out: THREE.Vector3) =>
      out.set(
        (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * mid.x + u * u * b.x,
        (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * mid.y + u * u * b.y,
        (1 - u) * (1 - u) * a.z + 2 * (1 - u) * u * mid.z + u * u * b.z,
      );
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      at(u, q);
      at(Math.min(1, u + 0.01), t);
      t.sub(at(Math.max(0, u - 0.01), n)).normalize();
      n.set(0, 1, 0).cross(t).normalize();
      if (n.lengthSq() < 1e-6) n.set(1, 0, 0);
      bn.crossVectors(t, n).normalize();
      for (let k = 0; k < SIDES; k++) {
        const ang = (k / SIDES) * Math.PI * 2;
        const c = Math.cos(ang) * radius, s = Math.sin(ang) * radius;
        pos.setXYZ(i * SIDES + k, q.x + n.x * c + bn.x * s, q.y + n.y * c + bn.y * s, q.z + n.z * c + bn.z * s);
      }
    }
    pos.needsUpdate = true;
    geom.computeVertexNormals();
  });

  return (
    <group ref={group}>
      <mesh geometry={geom} material={mat} frustumCulled={false} castShadow />
    </group>
  );
}
