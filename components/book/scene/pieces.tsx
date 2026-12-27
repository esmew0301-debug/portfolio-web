"use client";

// Pop-up pieces. Everything stands on a hinge at its base and rotates about that crease: it starts folded back flat
// on the page, rises with a springy overshoot (~12 %) and settles within about a second. Nothing scales or fades.

import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { cardGeometry, cardMaterials, printTexture, type PrintFn, type Pt } from "./paper";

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
};

export const RiseContext = createContext<{ current: RiseState }>({ current: { up: true, at: 0, instant: true, cover: Math.PI } });

/** Hover lift shared by a hotspot's pieces. */
export const HoverContext = createContext<{ current: number }>({ current: 0 });

const FLAT = -Math.PI / 2 + 0.012;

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
  children: ReactNode;
};

/** A hinged piece: folds back about its base crease and rises with a spring. */
export function Pop({ at, rotY = 0, delay = 0, pivotZ = 0, y = 0, children }: PopProps) {
  const rise = useContext(RiseContext);
  const hover = useContext(HoverContext);
  const outer = useRef<THREE.Group>(null);
  const hinge = useRef<THREE.Group>(null);
  const s = useRef({ a: FLAT, v: 0, init: false });
  // Nearest pieces lie on top when folded, so they rise first; closing is the reverse.
  const upDelay = delay + ((6 - at[1]) / 12) * 0.75;
  const downDelay = ((at[1] + 6) / 12) * 0.25;

  useFrame((state, dtRaw) => {
    const dt = Math.min(Math.max(dtRaw, 0), 0.05);
    const r = rise.current;
    const t = state.clock.elapsedTime - r.at;
    const target = r.up ? (t > upDelay ? 0 : FLAT) : t > downDelay ? FLAT : 0;
    const st = s.current;
    if (r.instant || !st.init) {
      st.a = r.instant ? target : FLAT;
      st.v = 0;
      st.init = true;
    } else {
      // rising: underdamped (one overshoot, a short quiver); falling: softer
      const w = r.up ? 11 : 13;
      const z = r.up ? 0.52 : 0.9;
      const acc = -w * w * (st.a - target) - 2 * z * w * st.v;
      st.v += acc * dt;
      st.a += st.v * dt;
      if (st.a < FLAT) {
        st.a = FLAT; // the page stops it
        st.v = Math.abs(st.v) * 0.18;
      }
    }
    if (hinge.current) hinge.current.rotation.x = st.a;
    if (outer.current) {
      outer.current.position.y = y + 0.002 + hover.current * 0.16;
      // left-page pieces are between the leaves until the cover has landed
      outer.current.visible = at[0] > 0 ? r.cover > 1.0 : r.cover > Math.PI * 0.965;
    }
  });

  return (
    <group ref={outer} position={[at[0], y, at[1]]} rotation={[0, rotY, 0]}>
      <group position={[0, 0, pivotZ]}>
        <group ref={hinge}>
          <group position={[0, 0, -pivotZ]}>{children}</group>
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
    return cardMaterials(front, backPrint ? front : undefined);
    // the cache key identifies the print
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  return <mesh geometry={geo} material={mats} position={position} rotation={rotation} castShadow receiveShadow />;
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
          if (!api.current.enabled) return;
          e.stopPropagation();
          api.current.setHover(id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (api.current.hovered === id) api.current.setHover(null);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          if (!api.current.enabled) return;
          e.stopPropagation();
          api.current.select(id);
        }}
      >
        {children}
      </group>
    </HoverContext.Provider>
  );
}
