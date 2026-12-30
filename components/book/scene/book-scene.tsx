"use client";

// The 3D book: lights, the camera rig, a tilt-shift lens, and the choreography that opens the cover and turns pages.
// UI state comes in as props; everything that moves runs on the frame loop so React only re-renders on page changes.

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { memo, startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import type { BookPage } from "@/lib/book-content";
import { BookBody, SURF, Table, spreadHalves, type BookHandle } from "./book-body";
import gsap from "gsap";
import { HotspotContext, LeafContext, RiseContext, StageContext, newRise, type HotspotApi, type RiseState, type Stager } from "./pieces";
import { canvasTexture } from "./paper";
import { WORLDS } from "./worlds";
import { FoldOut } from "./journey/fold-out";
import { JourneyContext, journeyEnd, journeyPanel, newRuntime, type JourneyDef, type JourneyRuntime } from "./journey/engine";

export type Phase = "closed" | "opening" | "open";

export type SceneProps = {
  pages: BookPage[];
  phase: Phase;
  page: number;
  focus: string | null;
  hovered: string | null;
  setHovered: (id: string | null) => void;
  onSelect: (id: string) => void;
  onOpened: () => void;
  onSettled: (page: number) => void;
  markers: MutableRefObject<Map<string, HTMLElement>>;
  reduced: boolean;
  /** Panel side: the camera shifts the focused landmark away from it. */
  panelOpen: boolean;
  /** Journey pages: the milestone the rider should ride to, and arrival / departure reports. */
  milestone: number;
  onArrive: (i: number) => void;
  onDepart: () => void;
  /** A turn to a page that wasn't built ahead of time: true while it is being built. */
  onPreparing?: (preparing: boolean) => void;
  /** Contents to NIO: the leaf has passed upright, so the arriving page is now the one in view. */
  onHalfway?: (page: number) => void;
};



/* ------------------------------------------------------------------ quality ----------------------------------------- */

/**
 * Rendering quality, measured on an M1 at 1440x900 (see tools/book_perf.mjs). The costly parts were fill-rate, not
 * geometry: the multisampled lens target and the pixel ratio. Paper edges keep 4x MSAA everywhere; the pixel ratio is
 * what adapts. Phones start lower (their screens are dense enough that 1.5x reads as sharp) and use a smaller shadow map.
 */
type Quality = { dprMax: number; dprMin: number; shadowMap: number; shadowRadius: number };
function pickQuality(): Quality {
  const touch = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
  const small = typeof screen !== "undefined" && Math.min(screen.width, screen.height) < 700;
  return touch || small
    ? { dprMax: 1.5, dprMin: 0.85, shadowMap: 1024, shadowRadius: 1.6 }
    : { dprMax: 1.75, dprMin: 1, shadowMap: 2048, shadowRadius: 2.5 };
}
const DPR_STEP = 0.25;

/**
 * Keeps the frame inside its budget by stepping the pixel ratio: down when the median frame over ~1.5 s runs long,
 * back up after a sustained stretch of headroom. The median ignores the one-off spikes of a page mounting.
 */
function AdaptiveResolution({ q }: { q: Quality }) {
  const setDpr = useThree((s) => s.setDpr);
  const st = useRef({ dpr: 0, buf: [] as number[], good: 0, cool: 0 });
  useFrame((state, dt) => {
    const k = st.current;
    if (!k.dpr) k.dpr = Math.min(q.dprMax, window.devicePixelRatio || 1);
    if (document.hidden || dt <= 0 || dt > 0.5) return;
    k.buf.push(dt * 1000);
    if (k.buf.length < 90) return;
    const sorted = [...k.buf].sort((a, b) => a - b);
    const med = sorted[sorted.length >> 1];
    k.buf.length = 0;
    if (k.cool > 0) return void k.cool--;
    let next = k.dpr;
    if (med > 21 && k.dpr > q.dprMin) next = Math.max(q.dprMin, k.dpr - DPR_STEP);
    else if (med < 12.5 && k.dpr < Math.min(q.dprMax, window.devicePixelRatio || 1)) {
      if (++k.good >= 3) next = Math.min(q.dprMax, k.dpr + DPR_STEP);
    } else k.good = 0;
    if (next !== k.dpr) {
      k.dpr = next;
      k.good = 0;
      k.cool = 1; // let the new size settle before judging it
      setDpr(next);
      state.invalidate();
    }
  });
  return null;
}

export default function BookScene(props: SceneProps) {
  const [q] = useState(pickQuality);
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[q.dprMin, q.dprMax]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.5, far: 400, position: [4, 26, 22] }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.0;
        // shader error checks query the driver on a program's first use, which on ANGLE/Metal waits for the native
        // shader build (1.5 s on first opening the book). The shaders are fixed; keep the checks in development only.
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
        // ?perf: expose the renderer to the profiling script (draw calls, triangles, live GPU objects)
        if (location.search.includes("perf")) Object.assign(window, { __bookGl: gl, __bookScene: scene });
      }}
      onPointerMissed={() => props.setHovered(null)}
      aria-hidden
    >
      <color attach="background" args={["#CFC5B5"]} />
      <AdaptiveResolution q={q} />
      <Lights q={q} />
      <Table />
      <Book {...props} />
      <TiltShift />
    </Canvas>
  );
}

/* ------------------------------------------------------------------ lights ------------------------------------------ */

const _dir = new THREE.Vector3();
const _focus = { target: new THREE.Vector3(), span: 15 };

/** Where the camera looks on the page, and how much it sees: the key light and its shadow follow it. */
function lightFocus(camera: THREE.Camera) {
  camera.getWorldDirection(_dir);
  const t = _dir.y < -0.05 ? (SURF - camera.position.y) / _dir.y : 30;
  _focus.target.copy(camera.position).addScaledVector(_dir, t);
  _focus.span = t > 45 ? Math.min(40, t * 0.45) : 15;
  return _focus;
}

function Lights({ q }: { q: Quality }) {
  const key = useRef<THREE.DirectionalLight>(null);
  const span = useRef(15);
  const { scene, camera } = useThree();
  useFrame(() => {
    const l = key.current;
    if (!l) return;
    const f = lightFocus(camera);
    // same direction, re-centred on what the camera sees; shadow texels snap so edges don't shimmer
    const snap = (v: number) => Math.round(v * 8) / 8;
    l.position.set(snap(f.target.x) - 26, 30, snap(f.target.z) + 14);
    l.target.position.set(snap(f.target.x), 0, snap(f.target.z));
    l.target.updateMatrixWorld();
    const want = Math.max(15, Math.round(f.span));
    if (want !== span.current) {
      span.current = want;
      const cam = l.shadow.camera as THREE.OrthographicCamera;
      cam.left = -want;
      cam.right = want;
      cam.top = want * 0.8;
      cam.bottom = -want * 0.8;
      cam.updateProjectionMatrix();
    }
  });
  useEffect(() => {
    const l = key.current!;
    l.target.position.set(0, 0, 0);
    scene.add(l.target);
    const cam = l.shadow.camera as THREE.OrthographicCamera;
    cam.left = -15;
    cam.right = 15;
    cam.top = 12;
    cam.bottom = -12;
    cam.near = 1;
    cam.far = 90;
    cam.updateProjectionMatrix();
    return () => void scene.remove(l.target);
  }, [scene]);
  return (
    <>
      {/* shaded paper is lit only by this: a lilac sky and a warm bounce, so shadows take colour instead of grey */}
      <hemisphereLight args={["#D3C6DE", "#B8946C", 1.25]} />
      {/* warm key, 60 degrees off the camera axis and 48 degrees up, a little toward the camera */}
      <directionalLight
        ref={key}
        color="#FFE6C4"
        intensity={2.5}
        position={[-26, 30, 14]}
        castShadow
        shadow-mapSize={[q.shadowMap, q.shadowMap]}
        shadow-radius={q.shadowRadius}
        shadow-bias={-0.0003}
        shadow-normalBias={0.012}
      />
      {/* frontal fill keeps camera-facing cards from going grey */}
      <directionalLight color="#FFF3E2" intensity={0.55} position={[2, 14, 30]} />
    </>
  );
}

/* ------------------------------------------------------------------ lens -------------------------------------------- */

const tiltShader = (axis: "x" | "y") => ({
  uniforms: { tDiffuse: { value: null }, amount: { value: 0.004 }, focus: { value: 0.48 }, band: { value: 0.17 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float amount; uniform float focus; uniform float band; varying vec2 vUv;
    void main(){
      float d = clamp((abs(vUv.y - focus) - band) / (0.5 - band), 0.0, 1.0);
      float o = amount * d * d;
      vec2 dir = ${axis === "x" ? "vec2(o, 0.0)" : "vec2(0.0, o)"};
      vec4 s = texture2D(tDiffuse, vUv) * 0.1964825501511404;
      s += texture2D(tDiffuse, vUv + dir * 1.411764705882353) * 0.2969069646728344;
      s += texture2D(tDiffuse, vUv - dir * 1.411764705882353) * 0.2969069646728344;
      s += texture2D(tDiffuse, vUv + dir * 3.2941176470588234) * 0.09447039785044732;
      s += texture2D(tDiffuse, vUv - dir * 3.2941176470588234) * 0.09447039785044732;
      s += texture2D(tDiffuse, vUv + dir * 5.176470588235294) * 0.010381362401148057;
      s += texture2D(tDiffuse, vUv - dir * 5.176470588235294) * 0.010381362401148057;
      gl_FragColor = s;
    }`,
});

/**
 * A long macro lens: one sharp band across the middle, blur growing above and below.
 * Only the scene render is multisampled; the two blur passes and the output pass run on plain targets. (Three's
 * EffectComposer clones its MSAA target for ping-pong, which made every blur pass resolve 4x MSAA too: it cost
 * more than the whole scene.)
 */
function TiltShift() {
  const { gl, scene, camera, size } = useThree();
  const dpr = useThree((s) => s.viewport.dpr);
  const chain = useRef<{ scene: THREE.WebGLRenderTarget; a: THREE.WebGLRenderTarget; b: THREE.WebGLRenderTarget; h: ShaderPass; v: ShaderPass; out: OutputPass } | null>(null);
  useEffect(() => {
    const opts = { type: THREE.HalfFloatType, depthBuffer: false };
    const c = {
      // 8-bit sRGB storage: half the bandwidth of half-float, no banding (sRGB-encoded) and no visible clipping
      // before tone mapping (mean difference 0.2/255 against half-float on the LA cover)
      scene: new THREE.WebGLRenderTarget(1, 1, { type: THREE.UnsignedByteType, colorSpace: THREE.SRGBColorSpace, samples: 4 }),
      a: new THREE.WebGLRenderTarget(1, 1, opts),
      b: new THREE.WebGLRenderTarget(1, 1, opts),
      h: new ShaderPass(tiltShader("x")),
      v: new ShaderPass(tiltShader("y")),
      out: new OutputPass(),
    };
    c.out.renderToScreen = true;
    chain.current = c;
    liveSceneTarget = c.scene;
    return () => {
      chain.current = null;
      liveSceneTarget = null;
      [c.scene, c.a, c.b].forEach((t) => t.dispose());
      [c.h, c.v, c.out].forEach((p) => p.dispose());
    };
  }, []);
  useEffect(() => {
    const c = chain.current;
    if (!c) return;
    const w = Math.round(size.width * dpr), h = Math.round(size.height * dpr);
    [c.scene, c.a, c.b].forEach((t) => t.setSize(w, h));
    // ~14 px of blur at the frame edges, whatever the size
    c.h.uniforms.amount.value = 2.6 / size.width;
    c.v.uniforms.amount.value = 2.6 / size.height;
  }, [dpr, size]);
  useFrame(() => {
    const c = chain.current;
    if (!c) return void gl.render(scene, camera);
    gl.setRenderTarget(c.scene);
    gl.render(scene, camera);
    if (VALIDATE) logDrawn(scene);
    c.h.render(gl, c.a, c.scene, 0, false);
    c.v.render(gl, c.b, c.a, 0, false);
    c.out.render(gl, null as unknown as THREE.WebGLRenderTarget, c.b, 0, false);
    gl.setRenderTarget(null);
  }, 1);
  return null;
}

/* ------------------------------------------------------------------ book controller ---------------------------------- */

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/**
 * A page turn. "fold": leaving a journey, its pieces fold and the panorama folds back first. "mount": the next
 * spread is mounted underneath (folded). "leaf": the leaf turns on a GSAP tween while both spreads stay mounted;
 * the closing spread folds flat, the opening one unfolds, and pieces printed on the leaf ride on it.
 */
type Turn = {
  from: number;
  to: number;
  dir: 1 | -1;
  t0: number;
  stage: "fold" | "mount" | "leaf";
  leaving: boolean;
  leaf: { p: number };
  tween: gsap.core.Tween | null;
  /** When the turn started waiting for a page that wasn't built ahead (-1: the page was ready). */
  cold: number;
  /** Contents to NIO: the town folds down as the leaf lifts, and the camera and label cross over with the leaf. */
  toNio: boolean;
  /** The "preparing" notice is up. */
  told: boolean;
  half: boolean;
};

/**
 * One mounted spread with its own fold state. A dormant spread is a neighbouring page built ahead of time: it lies
 * hidden under the current one, so turning to it never waits for its pieces to be cut and printed.
 */
type PrepStep = (() => boolean | void) & { label: string };

const WorldSlot = memo(function WorldSlot({ index, page, dormant, rush, register, onBuilt }: {
  index: number;
  page: BookPage;
  dormant: boolean;
  /** Being built for a turn that is waiting on it. */
  rush: boolean;
  register: (i: number, r: RiseState) => () => void;
  /** Called once the page's pieces all exist: its shaders and textures can then be prepared. */
  onBuilt: (index: number, root: THREE.Object3D) => void;
}) {
  const rise = useRef<RiseState>(newRise({ dormant }));
  const root = useRef<THREE.Group>(null);
  // built while hidden: a few pieces per idle moment; built while visible: all at once
  const [stager] = useState(() => makeStager(dormant));
  useLayoutEffect(() => {
    rise.current.dormant = dormant;
    // turned to before it finished building: build the rest now
    if (!dormant) stager.flush();
    // a hidden page needs no world matrices: three would otherwise update every object in it every frame
    const g = root.current;
    if (g) {
      g.matrixWorldAutoUpdate = !dormant;
      if (!dormant) g.updateMatrixWorld(true);
    }
  }, [dormant, stager]);
  useEffect(() => {
    if (rush) stager.hurry();
  }, [rush, stager]);
  useEffect(() => register(index, rise.current), [index, register]);
  useEffect(() => {
    const g = root.current;
    if (!g) return;
    slotRoots.set(index, g);
    return () => {
      if (slotRoots.get(index) === g) slotRoots.delete(index);
    };
  }, [index]);
  useEffect(() => {
    stager.onDone(() => root.current && onBuilt(index, root.current));
    if (!stager.staged && root.current) onBuilt(index, root.current);
    // once, for a page built in one go
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const World = WORLDS[page.scene].Component;
  return (
    <RiseContext.Provider value={rise}>
      <StageContext.Provider value={stager}>
        <group ref={root} visible={!dormant}>
          <World page={page} />
        </group>
      </StageContext.Provider>
    </RiseContext.Provider>
  );
});

/**
 * Fills a hidden page's pieces a few per idle moment, each batch in a transition (React renders it in slices and
 * commits only those pieces). When the queue runs dry for a moment, the page is built.
 */
const STAGE_BATCH = 6;
/** While hurried (the reader is waiting for this page): bigger batches, straight after each other. */
const RUSH_BATCH = 24;
function makeStager(staged: boolean): Stager & { flush: () => void; hurry: () => void; onDone: (f: () => void) => void } {
  let done = () => {};
  const queue: (() => void)[] = [];
  let scheduled = 0;
  let finished = !staged;
  let rush = false;
  // pieces filled whose render hasn't landed yet: they may still queue children of their own
  let inflight = 0;
  const later = (f: () => void) => (rush ? (setTimeout(f, 0) as unknown as number) : idle(f));
  const cancel = (h: number) => (rush ? clearTimeout(h) : cancelIdle(h));
  const pump = () => {
    scheduled = 0;
    if (!queue.length) {
      if (inflight > 0) return;
      if (!finished) {
        finished = true;
        done();
      }
      return;
    }
    const batch = queue.splice(0, rush ? RUSH_BATCH : STAGE_BATCH);
    inflight += batch.length;
    // a transition: React renders the new pieces in short slices between frames
    startTransition(() => batch.forEach((f) => f()));
    // newly filled pieces enqueue their own children; look again at the next idle moment
    scheduled = later(pump);
  };
  const st = {
    staged,
    onDone(f: () => void) {
      done = f;
    },
    enqueue(fill: () => void) {
      queue.push(fill);
      if (!scheduled) scheduled = later(pump);
      return () => {
        const i = queue.indexOf(fill);
        if (i >= 0) queue.splice(i, 1);
      };
    },
    landed() {
      inflight = Math.max(0, inflight - 1);
      if (!inflight && !scheduled && !finished) scheduled = later(pump);
    },
    hurry() {
      if (rush || finished) return;
      if (scheduled) cancel(scheduled);
      rush = true;
      scheduled = later(pump);
    },
    flush() {
      st.staged = false;
      if (scheduled) cancel(scheduled);
      scheduled = 0;
      queue.splice(0).forEach((f) => f());
      if (!finished) {
        finished = true;
        // after this commit
        setTimeout(() => done(), 0);
      }
    },
  };
  return st;
}

/** Fold-out panel textures, one set per journey for the whole visit (they used to be re-created on every entry). */
const stripCache = new Map<string, THREE.Texture[]>();
function panelTexture(jd: JourneyDef, k: number) {
  let arr = stripCache.get(jd.key);
  if (!arr) stripCache.set(jd.key, (arr = []));
  return (arr[k] ??= canvasTexture(journeyPanel(jd, k), 8));
}
function stripTexturesFor(page: BookPage) {
  const jd = WORLDS[page.scene].journey;
  return jd ? Array.from({ length: jd.panels }, (_, k) => panelTexture(jd, k)) : null;
}

/** The pages worth having ready from page i: its neighbours in reading order, its journey, or the cover it belongs to. */
function neighbours(pages: BookPage[], i: number) {
  const home = pages[i].parent ? pages.findIndex((p) => p.id === pages[i].parent) : i;
  const out: number[] = [];
  const child = pages.findIndex((p) => p.parent === pages[home].id);
  if (pages[i].parent) out.push(home);
  else if (child >= 0) out.push(child);
  for (const d of [1, -1]) {
    for (let k = home + d; k >= 0 && k < pages.length; k += d) {
      if (!pages[k].hidden) {
        out.push(k);
        break;
      }
    }
  }
  return out.filter((k) => k !== i);
}

const PERF = typeof location !== "undefined" && location.search.includes("perf");
/** ?validate: the spatial checks (validate.ts) and the review camera, also in a production build. */
const VALIDATE = typeof location !== "undefined" && location.search.includes("validate");
/** The root group of each mounted spread, for the validator. */
const slotRoots = new Map<number, THREE.Object3D>();
/** The spread at rest on screen, for the validator. */
let liveShown = 0;
let _compileTarget: THREE.WebGLRenderTarget | null = null;
const compileTarget = () => (_compileTarget ??= new THREE.WebGLRenderTarget(1, 1));

/**
 * Draw-state warm-up. On ANGLE/Metal the native pipeline for a shader is built on its first *draw* with a given vertex
 * layout and target (not at compile time), ~100-200 ms each. While the book is closed every pop-up is hidden, so all of
 * those first draws used to land in the second the cover swings open. This draws one representative of each kind,
 * alone and unculled, into the live scene target (which also renders it into the shadow map), one kind per idle moment.
 */
let liveSceneTarget: THREE.WebGLRenderTarget | null = null;
const warmedKinds = new Set<string>();
function kindOf(o: THREE.Mesh) {
  const mats = Array.isArray(o.material) ? o.material : [o.material];
  const m = mats.map((x) => `${x.type}:${x.customProgramCacheKey()}:${"map" in x && x.map ? 1 : 0}:${"bumpMap" in x && x.bumpMap ? 1 : 0}:${x.side}:${x.transparent ? 1 : 0}`).join("/");
  const g = o.geometry;
  return `${m}|${Object.keys(g.attributes).sort().join(",")}|${g.index ? 1 : 0}|${o.castShadow ? 1 : 0}${o.receiveShadow ? 1 : 0}|${(o as THREE.InstancedMesh).isInstancedMesh ? 1 : 0}`;
}
function warmOne(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, within: THREE.Object3D = scene) {
  if (!liveSceneTarget) return false;
  let rep: THREE.Mesh | null = null;
  within.traverse((o) => {
    if (rep || !(o as THREE.Mesh).isMesh) return;
    const k = kindOf(o as THREE.Mesh);
    if (warmedKinds.has(k)) return;
    warmedKinds.add(k);
    rep = o as THREE.Mesh;
  });
  if (!rep) return false;
  const r = rep as THREE.Mesh;
  // show only the representative (and its ancestors, and the lights), draw it once, put everything back
  const saved: [THREE.Object3D, boolean][] = [];
  scene.traverse((o) => {
    saved.push([o, o.visible]);
    if (!(o as THREE.Light).isLight) o.visible = false;
  });
  for (let p: THREE.Object3D | null = r; p; p = p.parent) p.visible = true;
  const culled = r.frustumCulled;
  r.frustumCulled = false;
  const prev = gl.getRenderTarget();
  gl.setRenderTarget(liveSceneTarget);
  gl.render(scene, camera);
  gl.setRenderTarget(prev);
  r.frustumCulled = culled;
  saved.forEach(([o, v]) => (o.visible = v));
  return true;
}

/** ?validate: what was actually drawn this frame, per page: pieces whose hinge stands (world up), and which. */
function logDrawn(scene: THREE.Scene) {
  const w = window as unknown as { __bookDrawLog?: unknown[] };
  if (!w.__bookDrawLog || w.__bookDrawLog.length > 20000) return;
  const shown = (o: THREE.Object3D) => {
    for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) return false;
    return true;
  };
  const out: [number, number, string[]][] = [];
  slotRoots.forEach((root, i) => {
    let up = 0;
    const names: string[] = [];
    root.traverse((o) => {
      if (o.name !== "hinge" || !shown(o)) return;
      const e = o.matrixWorld.elements;
      if (Math.abs(e[5]) / Math.hypot(e[4], e[5], e[6]) > 0.5) {
        up++;
        if (names.length < 4) {
          const pop = o.parent?.parent?.parent;
          names.push(`${pop?.userData.piece ?? ""}@${(pop?.userData.at ?? []).join(",")}`);
        }
      }
    });
    out.push([i, up, names]);
  });
  void scene;
  w.__bookDrawLog.push([+performance.now().toFixed(1), out]);
}

/** Textures already sent to the GPU (weak: a texture freed by the print cache simply drops out). */
const uploaded = new WeakSet<THREE.Texture>();

const idle = (fn: (d?: IdleDeadline) => void) =>
  typeof requestIdleCallback !== "undefined" ? requestIdleCallback(fn, { timeout: 1500 }) : (setTimeout(fn, 200) as unknown as number);
const cancelIdle = (h: number) => (typeof cancelIdleCallback !== "undefined" ? cancelIdleCallback(h) : clearTimeout(h));

function Book({
  pages, phase, page, focus, hovered, setHovered, onSelect, onOpened, onSettled, markers, reduced, panelOpen, milestone, onArrive, onDepart, onPreparing, onHalfway,
}: SceneProps) {
  const book = useRef<BookHandle>(null);
  const hot = useRef<HotspotApi>({ hovered: null, setHover: setHovered, select: onSelect, enabled: false });
  // the spreads on the book: one at rest, two while a leaf turns between them; plus the dormant neighbours
  const [mounted, setMounted] = useState<number[]>([page]);
  const [warm, setWarm] = useState<number[]>([]);
  // a page turned to that wasn't built ahead (a jump from the contents): built hidden, quickly, before the turn
  const [rush, setRush] = useState<number | null>(null);
  const built = useRef(new Set<number>());
  // built, and its shaders, textures and draw states are on the GPU too
  const prepared = useRef(new Set<number>());
  const slots = useRef(new Map<number, RiseState>());
  const register = useCallback((i: number, r: RiseState) => {
    slots.current.set(i, r);
    return () => {
      if (slots.current.get(i) !== r) return;
      slots.current.delete(i);
      built.current.delete(i);
      prepared.current.delete(i);
    };
  }, []);
  const leafGet = useCallback(() => book.current?.leafCurve() ?? null, []);
  const r3f = useThree((s) => s.get);
  useEffect(() => {
    if (!VALIDATE) return;
    Object.assign(window, {
      __bookCamTrail: [] as [number, number, number][],
      __bookTurnLog: [] as unknown[],
      __bookDrawLog: [] as unknown[],
      /** Checks the page on screen against the scene standard; see validate.ts. */
      __bookValidate: async (o: { trail?: boolean } = {}) => {
        const { validateWorld } = await import("./validate");
        const st = r3f();
        const i = liveShown;
        const root = slotRoots.get(i);
        if (!root) return { error: `page ${i} is not mounted` };
        const jd = WORLDS[pages[i].scene].journey;
        const trail = (window as unknown as { __bookCamTrail: [number, number, number][] }).__bookCamTrail;
        // validateWorld runs synchronously and restores every pose before returning, so no frame can show a posed
        // piece. (Pausing the frameloop instead would restart R3F's clock at 0 and replay every timed pop-up.)
        return {
          page: pages[i].id,
          ...validateWorld(root, { x1: jd ? journeyEnd(jd) : undefined, camera: st.camera, cameraTrail: o.trail ? trail : undefined, surf: SURF }),
        };
      },
    });
  }, [pages, r3f]);
  const ctl = useRef({ shown: page, openT0: -1, opened: false, turn: null as Turn | null, instantFrames: 0, cover: 0 });
  const cam = useRef({ target: new THREE.Vector3(4.6, 0.6, 0.4), dist: 34, pitch: 0.95, yaw: -0.26, init: false, v: { target: new THREE.Vector3(), dist: 0, pitch: 0, yaw: 0 }, g: null as null | { target: THREE.Vector3; dist: number; pitch: number; yaw: number } });
  const { camera, size, gl, scene } = useThree();

  // journeys: the shared rider state, the fold-out and its unfold progress
  const runtime = useRef<JourneyRuntime>(newRuntime());
  const [strip, setStrip] = useState<number | null>(null);
  const stripP = useRef(0);
  const jc = useRef({ t0: -1, mounted: null as number | null });
  const journeyOf = (i: number) => WORLDS[pages[i].scene].journey;
  const stripTextures = useMemo(() => (strip !== null ? stripTexturesFor(pages[strip]) : null), [strip, pages]);
  const getRuntime = useCallback(() => runtime.current, []);
  const mountStrip = (i: number | null) => {
    if (jc.current.mounted === i) return;
    jc.current.mounted = i;
    setStrip(i);
  };

  useEffect(() => {
    const r = runtime.current;
    r.want = milestone;
    r.onArrive = onArrive;
    r.onDepart = onDepart;
    r.reduced = reduced;
  }, [milestone, onArrive, onDepart, reduced]);

  // ground textures, printed once per page when first needed (or ahead of time, for the neighbours)
  const grounds = useRef(new Map<number, { L: THREE.Texture; R: THREE.Texture }>());
  const tex = (i: number) => {
    let t = grounds.current.get(i);
    if (!t) {
      t = spreadHalves(WORLDS[pages[i].scene].paint(pages[i], i));
      grounds.current.set(i, t);
    } else {
      // most recently used last
      grounds.current.delete(i);
      grounds.current.set(i, t);
    }
    return t;
  };

  /*
   * At rest, get the next turn ready: once the pop-ups have risen, and only when the browser is idle, print the
   * neighbours' grounds and upload them, then build their spreads in a transition (React slices the work, so the
   * current page keeps animating). Shaders compile in parallel straight after.
   */
  useEffect(() => {
    if (mounted.length !== 1) return;
    const here = mounted[0];
    const want = neighbours(pages, here);
    const handles: number[] = [];
    let cancelled = false;
    // one neighbour at a time, the likeliest next page first (a cover's journey, then the next page, then the
    // previous): its ground, its fold-out, then its spread. Each is its own idle task, so none blocks for long.
    const steps: (() => void)[] = [() => setWarm((w) => w.filter((i) => want.includes(i)))];
    for (const i of want) {
      steps.push(
        // print the ground, then upload it, as two separate idle tasks
        () => void tex(i),
        () => {
          const t = tex(i);
          gl.initTexture(t.L);
          gl.initTexture(t.R);
        },
        // a journey's fold-out panels: each printed and uploaded on its own
        ...Array.from({ length: WORLDS[pages[i].scene].journey?.panels ?? 0 }, (_, k) => () => gl.initTexture(panelTexture(WORLDS[pages[i].scene].journey!, k))),
        () => startTransition(() => setWarm((w) => (w.includes(i) ? w : [...w, i]))),
      );
    }
    const run = () => {
      const f = steps.shift();
      if (cancelled || !f) return;
      const t = performance.now();
      f();
      if (PERF) performance.measure(`warm-step:${here}:${steps.length}`, { start: t });
      handles.push(idle(run));
    };
    // the contents page gets NIO ready at once, while the cover is still closed: it is the likeliest first turn
    const t0 = setTimeout(() => handles.push(idle(run)), pages[here].scene === "hub" ? 0 : 1200);
    // free the grounds of pages far behind (each is a 2400 x 1600 print, ~20 MB of GPU memory)
    const keep = new Set([here, ...want]);
    for (const [i, t] of grounds.current) {
      if (grounds.current.size <= 6) break;
      if (keep.has(i)) continue;
      t.L.dispose();
      t.R.dispose();
      grounds.current.delete(i);
    }
    return () => {
      cancelled = true;
      clearTimeout(t0);
      handles.forEach(cancelIdle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, pages, gl]);

  /*
   * Each page, once built: compile its shaders (in parallel where the browser supports it) against an offscreen target
   * (the scene renders into the lens's target, and three builds different variants for the screen and for a target),
   * then upload its textures and draw one piece of each new kind, one step per idle moment. Hidden pieces would
   * otherwise upload, and build their GPU pipelines, on the very frames they first appear: the opening and the turns.
   */
  const prep = useRef({ pages: [] as { index: number; root: THREE.Object3D }[], steps: [] as PrepStep[], handle: 0, now: null as null | { index: number; compiled: boolean } });
  const onBuilt = useCallback(
    (index: number, root: THREE.Object3D) => {
      built.current.add(index);
      const p = prep.current;
      p.pages.push({ index, root });
      const pump = () => {
        p.handle = 0;
        if (!p.steps.length) {
          if (p.now) {
            // its shaders still compile in parallel: look again shortly
            if (!p.now.compiled) return void (p.handle = idle(pump));
            if (built.current.has(p.now.index)) prepared.current.add(p.now.index);
            p.now = null;
          }
          const job = p.pages.shift();
          if (!job) return;
          const next = job.root;
          const mine = { index: job.index, compiled: false };
          p.now = mine;
          p.steps.push(Object.assign(() => {
            const prev = gl.getRenderTarget();
            gl.setRenderTarget(compileTarget());
            gl.compileAsync(next, camera, scene).catch(() => {}).finally(() => (mine.compiled = true));
            gl.setRenderTarget(prev);
          }, { label: "compile" }));
          const pending = new Set<THREE.Texture>();
          next.traverse((o) => {
            const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | THREE.MeshLambertMaterial[] | undefined;
            if (m) (Array.isArray(m) ? m : [m]).forEach((x) => x.map && !uploaded.has(x.map) && pending.add(x.map));
          });
          pending.forEach((t) =>
            p.steps.push(
              Object.assign(
                () => {
                  // a photo still on its way is uploaded by its first draw instead
                  if (!t.image) return;
                  gl.initTexture(t);
                  uploaded.add(t);
                },
                { label: `upload ${(t.image as { width?: number })?.width ?? 0}x${(t.image as { height?: number })?.height ?? 0} ${t.name}` },
              ),
            ),
          );
          // keeps returning true while it finds new kinds of draw in this page
          p.steps.push(Object.assign(() => warmOne(gl, scene, camera, next), { label: "warm" }));
        }
        const step = p.steps[0];
        const t0 = performance.now();
        if (step() !== true) p.steps.shift();
        if (PERF && performance.now() - t0 > 8) performance.measure(`prep-step:${step.label}`, { start: t0 });
        p.handle = idle(pump);
      };
      if (!p.handle) p.handle = idle(pump);
    },
    [gl, scene, camera],
  );
  useEffect(() => () => cancelIdle(prep.current.handle), []);

  useEffect(() => {
    hot.current.hovered = hovered;
    hot.current.setHover = setHovered;
    hot.current.select = onSelect;
  }, [hovered, setHovered, onSelect]);

  useEffect(() => {
    const t = tex(ctl.current.shown);
    book.current?.setGround("L", t.L);
    book.current?.setGround("R", t.R);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      ctl.current.turn?.tween?.kill();
    },
    [],
  );

  useFrame((state, dtRaw) => {
    const dt = Math.min(Math.max(dtRaw, 0), 0.05);
    const now = state.clock.elapsedTime;
    const c = ctl.current;
    const r = slots.current.get(c.shown);
    if (!r) return; // the first spread mounts on the next frame
    liveShown = c.shown;
    if (c.instantFrames > 0 && --c.instantFrames === 0) slots.current.forEach((x) => (x.instant = false));

    /* ---- opening ---- */
    if (phase === "open" && !c.opened) {
      // skipped, or a returning visitor: land open with everything standing
      c.opened = true;
      c.cover = Math.PI;
      r.up = true;
      r.at = now;
      r.instant = true;
      c.instantFrames = 3;
      onOpened();
    } else if (phase === "opening" && !c.opened) {
      if (c.openT0 < 0) c.openT0 = now;
      const t = now - c.openT0;
      c.cover = ease(clamp01((t - 0.2) / 1.9)) * Math.PI;
      if (!r.up && c.cover > Math.PI * 0.62) {
        r.up = true;
        r.at = now;
      }
      if (t > 2.3) {
        c.opened = true;
        onOpened();
      }
    }
    book.current?.setCover(c.cover);

    /* ---- page turns ---- */
    if (c.opened && !c.turn && page !== c.shown) {
      const leaving = !!journeyOf(c.shown);
      c.turn = { from: c.shown, to: page, dir: page > c.shown ? 1 : -1, t0: now, stage: leaving ? "fold" : "mount", leaving, leaf: { p: 0 }, tween: null, cold: -1, toNio: pages[c.shown].scene === "hub" && pages[page].scene === "nio-preview", told: false, half: false };
      if (leaving) {
        r.up = false;
        r.at = now;
      }
      setHovered(null);
    }
    const tr = c.turn;
    if (tr) {
      const t = now - tr.t0;
      // leaving a journey: the pieces fold, then the panorama folds back onto the page before the leaf turns
      if (tr.stage === "fold") {
        stripP.current = reduced ? 0 : 1 - clamp01((t - 0.55) / 1.35);
        if (t >= (reduced ? 0 : 2.0)) {
          mountStrip(null);
          stripP.current = 0;
          jc.current.t0 = -1;
          tr.stage = "mount";
        }
      }
      if (tr.stage === "mount") {
        // the next spread already lies underneath, folded, before the leaf moves. If it wasn't built ahead of time,
        // put up the "preparing" notice and build it hidden, in slices between frames, and only then turn: building it
        // in one go stalled the book for over 100ms on a phone. (A neighbour still finishing its build is completed
        // at once instead; only a few pieces are left by then.)
        // (NIO from the contents always waits until it is complete and on the GPU: this is most visitors' first turn.
        // Clicked while the town is still springing up, it lets it finish.)
        const waiting =
          !mounted.includes(tr.to) &&
          (tr.toNio ? !(prepared.current.has(tr.to) && grounds.current.has(tr.to) && now - r.at > 1.5) : tr.cold < 0 ? !slots.current.has(tr.to) : !(built.current.has(tr.to) && grounds.current.has(tr.to))) &&
          !(tr.cold >= 0 && now - tr.cold > 6);
        if (waiting) {
          if (tr.cold < 0) {
            tr.cold = now;
            if (!tr.toNio) {
              tr.told = true;
              onPreparing?.(true);
            }
            const i = tr.to;
            startTransition(() => setRush(i));
            // its ground: printed, then uploaded, each its own task
            setTimeout(() => {
              const g = tex(i);
              setTimeout(() => {
                gl.initTexture(g.L);
                gl.initTexture(g.R);
              }, 0);
            }, 0);
          }
          // a wait too short to notice doesn't flash a notice
          if (!tr.told && now - tr.cold > 0.9) {
            tr.told = true;
            onPreparing?.(true);
          }
        } else if (!mounted.includes(tr.to)) {
          const a = tex(tr.from), b = tex(tr.to);
          if (tr.dir === 1) {
            book.current?.setLeafTextures(a.R, b.L);
            book.current?.setLeaf(0, 1);
            book.current?.setGround("R", b.R);
          } else {
            book.current?.setLeafTextures(b.R, a.L);
            book.current?.setLeaf(Math.PI, -1);
            book.current?.setGround("L", b.L);
          }
          // uploaded now, not on the leaf's first frame
          gl.initTexture(b.L);
          gl.initTexture(b.R);
          gl.initTexture(a.L);
          gl.initTexture(a.R);
          setMounted([tr.from, tr.to]);
        }
        // the leaf only moves once the next spread is really there: committed, built and awake (React commits the
        // mount a frame or so later; turning before that showed a blank leaf over the old page, then a pop)
        const from = slots.current.get(tr.from), to = slots.current.get(tr.to);
        if (!waiting && mounted.includes(tr.to) && from && to && to !== from && !to.dormant && (built.current.has(tr.to) || t > 8)) {
          from.onLeaf = tr.dir === 1 ? "R" : "L";
          to.onLeaf = tr.dir === 1 ? "L" : "R";
          to.open = 0;
          to.up = true;
          to.at = now;
          to.instant = false;
          if (tr.toNio) {
            // the town folds down, near rows first, while the leaf is only starting to lift
            from.up = false;
            from.at = now;
          }
          from.snug = to.snug = tr.toNio;
          tr.stage = "leaf";
          if (tr.told) onPreparing?.(false);
          tr.tween = gsap.to(tr.leaf, { p: 1, duration: reduced ? 0.01 : 1.55, ease: "power2.inOut" });
        }
      }
      if (tr.stage === "leaf") {
        const p = tr.leaf.p;
        const theta = tr.dir === 1 ? p * Math.PI : (1 - p) * Math.PI;
        book.current?.setLeaf(theta, tr.dir);
        const from = slots.current.get(tr.from), to = slots.current.get(tr.to);
        // each spread's opening angle: the one being closed and the one being opened
        if (from) from.open = tr.dir === 1 ? Math.PI - theta : theta;
        if (to) to.open = tr.dir === 1 ? theta : Math.PI - theta;
        if (tr.toNio && !tr.half && p >= 0.5) {
          tr.half = true;
          onHalfway?.(tr.to);
        }
        // the arriving page's fold-out is revealed under the lifting leaf, still folded
        const jdTo = journeyOf(tr.to);
        if (jdTo && (p > 0.35 || reduced) && jc.current.mounted !== tr.to) {
          stripP.current = 0;
          mountStrip(tr.to);
        }
        if (p >= 1) {
          const b = tex(tr.to);
          book.current?.setGround("L", b.L);
          book.current?.setGround("R", b.R);
          book.current?.setLeaf(null);
          if (to) {
            to.onLeaf = null;
            to.open = Math.PI;
            if (reduced) {
              to.instant = true;
              c.instantFrames = 3;
            }
          }
          c.shown = tr.to;
          c.turn = null;
          setMounted([tr.to]);
          // a page built in a hurry is now the one shown
          setRush(null);
          if (jdTo) {
            jc.current.t0 = now;
            Object.assign(runtime.current, { s: -1, ready: false, at: -1, moving: false, visited: [], dir: 1 });
          }
          onSettled(tr.to);
        }
      }
    }
    hot.current.enabled = c.opened && !c.turn;
    const world = c.turn ? null : c.shown;

    /* ---- journey: unfold the panorama, then hand the road to the rider ---- */
    const jd = !c.turn ? journeyOf(c.shown) : undefined;
    const rt = runtime.current;
    if (jd && c.opened) {
      // arrived by deep link: the page is already open
      if (jc.current.mounted !== c.shown) mountStrip(c.shown);
      if (jc.current.t0 < 0) jc.current.t0 = now;
      const jt = now - jc.current.t0;
      stripP.current = reduced ? 1 : clamp01((jt - 0.35) / 2.3);
      if (!rt.ready && jt > (reduced ? 0.3 : 3.0)) rt.ready = true;
    }
    // shared state every mounted spread reads: the cover, and its fold-out if it has one
    slots.current.forEach((x, i) => {
      x.cover = c.cover;
      const j = journeyOf(i);
      x.stripN = j && jc.current.mounted === i ? j.panels : 0;
      x.strip = stripP.current;
    });

    /* ---- camera ---- */
    const aspect = size.width / size.height;
    const portrait = aspect < 0.9;
    // share of the screen the reading panel covers (matches .book-panel widths in book.css)
    const panelFrac = size.width >= 1100 ? Math.min(1040, size.width * 0.6) / size.width : Math.min(560, size.width * 0.5) / size.width;
    const k = cam.current;
    const want = { target: new THREE.Vector3(), dist: 0, pitch: 0, yaw: 0 };
    if (!c.opened && phase === "closed") {
      want.target.set(portrait ? 4.9 : 4.6, 0.6, portrait ? 1.4 : 1.9);
      want.dist = portrait ? 50 : 33;
      want.pitch = portrait ? 1.08 : 0.98;
      want.yaw = portrait ? -0.06 : -0.24;
    } else {
      const tanV = Math.tan(THREE.MathUtils.degToRad(15));
      // portrait screens see the middle of the spread from higher up; edge labels reach the rest
      const halfW = portrait ? 5.4 : 11.0;
      want.dist = Math.max(halfW / (tanV * aspect), portrait ? 21 : 19.5);
      want.target.set(0, SURF, portrait ? 0.4 : 0.15);
      want.pitch = portrait ? 1.16 : 0.9;
      want.yaw = 0;
      const anchors = world !== null ? WORLDS[pages[world].scene].anchors(pages[world]) : {};
      const a = focus ? anchors[focus] : undefined;
      // a chapter cover: a lower, closer look at its pop-up landmark
      // (to NIO, the camera sets off as the leaf comes over, and arrives with the page instead of after it)
      const seen = world ?? (c.turn?.toNio && c.turn.leaf.p > 0.35 ? c.turn.to : null);
      const view = seen !== null ? WORLDS[pages[seen].scene].view : undefined;
      const v = portrait ? view?.portrait : view;
      if (v && !a && !jd) {
        want.target.set(...v.target);
        want.dist = v.dist * (portrait ? Math.max(1, 0.5 / aspect) : Math.max(1, 1.6 / aspect));
        want.pitch = v.pitch;
        want.yaw = v.yaw;
      }
      if (jd && c.opened) {
        if (!rt.ready && !portrait) {
          // the whole panorama while it unfolds
          const x0 = -9, x1 = journeyEnd(jd);
          const half = (x1 - x0) / 2 + 0.5;
          want.target.set((x0 + x1) / 2, SURF, 0.6);
          want.dist = Math.min(Math.max(half / (tanV * aspect), 22), 95);
          want.pitch = 1.0;
        } else if (!rt.ready) {
          want.target.set(5, SURF, 0.4);
          want.dist = 34;
          want.pitch = 1.1;
        } else {
          // follow the rider, a little ahead of the bike, low enough to see the landmarks stand
          const [px, pz] = rt.pos;
          const lift = jd.lift?.(px) ?? 0;
          want.target.set(px + rt.dir * (rt.moving ? 1.1 : 0.3), SURF + 0.5 + lift, pz - 1.4 - lift * 0.8);
          want.dist = (portrait ? 18.5 : 13.5) + lift * 2.2;
          want.pitch = (portrait ? 0.86 : 0.62) - lift * 0.06;
          // the focus sits in the middle of the strip the panel leaves free
          if (panelOpen && !portrait) want.target.x += want.dist * tanV * aspect * panelFrac;
          if (panelOpen && portrait) want.target.z += 4.6;
          // never look past either end of the paper
          const halfView = want.dist * tanV * aspect * 0.9;
          want.target.x = Math.min(Math.max(want.target.x, -9 + halfView * 0.6), journeyEnd(jd) - halfView * 0.75);
        }
      } else if (a && !c.turn) {
        want.target.set(a[0], Math.max(SURF, a[1] * 0.42), a[2]);
        want.dist = portrait ? 19 : 12.5;
        want.pitch = portrait ? 0.95 : 0.74;
        if (panelOpen && !portrait) want.target.x += want.dist * tanV * aspect * panelFrac;
        if (panelOpen && portrait) want.target.z += 3.2;
      }
    }
    // development only: a review camera (window.__bookCam = {target:[x,y,z], dist, pitch, yaw}) for overview shots
    if (process.env.NODE_ENV !== "production" || VALIDATE) {
      const ov = (window as unknown as { __bookCam?: { target: [number, number, number]; dist: number; pitch: number; yaw: number } }).__bookCam;
      if (ov) {
        want.target.set(...ov.target);
        want.dist = ov.dist;
        want.pitch = ov.pitch;
        want.yaw = ov.yaw;
      }
    }
    // gentle parallax from the pointer
    want.yaw += state.pointer.x * 0.035;
    want.pitch += state.pointer.y * 0.02;
    const following = !!jd && c.opened && rt.ready;
    const rate = !k.init ? 1 : following ? 3.6 : c.opened ? 2.4 : phase === "opening" ? 1.35 : 3;
    const f = 1 - Math.exp(-dt * rate * (reduced ? 4 : 1));
    if (!k.init) {
      k.target.copy(want.target);
      k.dist = want.dist;
      k.pitch = want.pitch;
      k.yaw = want.yaw;
      k.init = true;
      k.g = null;
    } else if (reduced) {
      k.target.lerp(want.target, f);
      k.dist += (want.dist - k.dist) * f;
      k.pitch += (want.pitch - k.pitch) * f;
      k.yaw += (want.yaw - k.yaw) * f;
      k.g = null;
    } else {
      // a critically damped spring: every move eases in from rest and settles without overshoot (plain exponential
      // smoothing starts at full speed the moment the target changes, which reads as a jolt). w ~ 1.7x the old rate
      // keeps the same overall settling time.
      const w = rate * 1.7;
      const v = k.v;
      // the spring chases a softened goal, not the goal itself: a new goal (a panel opening, a new page) then starts
      // the camera at zero acceleration instead of its hardest pull on the very first frame
      const g = (k.g ??= { target: k.target.clone(), dist: k.dist, pitch: k.pitch, yaw: k.yaw });
      const wg = w * 2.2;
      const n = Math.max(1, Math.ceil(dt / (0.5 / wg)));
      const h = dt / n;
      const a = 1 - Math.exp(-wg * h);
      for (let s = 0; s < n; s++) {
        g.target.lerp(want.target, a);
        g.dist += (want.dist - g.dist) * a;
        g.pitch += (want.pitch - g.pitch) * a;
        g.yaw += (want.yaw - g.yaw) * a;
        v.target.x += (w * w * (g.target.x - k.target.x) - 2 * w * v.target.x) * h;
        v.target.y += (w * w * (g.target.y - k.target.y) - 2 * w * v.target.y) * h;
        v.target.z += (w * w * (g.target.z - k.target.z) - 2 * w * v.target.z) * h;
        v.dist += (w * w * (g.dist - k.dist) - 2 * w * v.dist) * h;
        v.pitch += (w * w * (g.pitch - k.pitch) - 2 * w * v.pitch) * h;
        v.yaw += (w * w * (g.yaw - k.yaw) - 2 * w * v.yaw) * h;
        k.target.addScaledVector(v.target, h);
        k.dist += v.dist * h;
        k.pitch += v.pitch * h;
        k.yaw += v.yaw * h;
      }
    }
    camera.position.set(
      k.target.x + Math.sin(k.yaw) * Math.cos(k.pitch) * k.dist,
      k.target.y + Math.sin(k.pitch) * k.dist,
      k.target.z + Math.cos(k.yaw) * Math.cos(k.pitch) * k.dist,
    );
    camera.lookAt(k.target);
    if (VALIDATE) {
      const w = window as unknown as { __bookCamTrail?: [number, number, number][] };
      if (w.__bookCamTrail && w.__bookCamTrail.length < 20000) w.__bookCamTrail.push([camera.position.x, camera.position.y, camera.position.z]);
      // the turn, frame by frame: leaf progress, each mounted spread's opening, and how many of its pieces stand
      const tl = (window as unknown as { __bookTurnLog?: unknown[] }).__bookTurnLog;
      if (tl && tl.length < 20000) {
        const spreads: [number, number, number, number, string | null, boolean, number, boolean, number][] = [];
        slots.current.forEach((x, i) => {
          const root = slotRoots.get(i);
          let up = 0, all = 0, drawnUp = 0;
          // drawn standing: the hinge's world up axis as last rendered, for pieces that would be drawn
          const shown = (o: THREE.Object3D) => {
            for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) return false;
            return true;
          };
          let high = 0;
          root?.traverse((o) => {
            if ((o as THREE.Mesh).isMesh && shown(o) && o.matrixWorld.elements[13] > SURF + 0.6) high++;
            if (o.name !== "hinge") return;
            all++;
            if (Math.abs(o.rotation.x) < 1.2) up++;
            const e = o.matrixWorld.elements;
            if (shown(o) && Math.abs(e[5]) / Math.hypot(e[4], e[5], e[6]) > 0.5) drawnUp++;
          });
          spreads.push([i, +x.open.toFixed(3), up, all, x.onLeaf, x.dormant, drawnUp, !!root && shown(root), high]);
        });
        tl.push([+now.toFixed(3), c.shown, +performance.now().toFixed(1), c.turn ? c.turn.stage : "", c.turn ? +c.turn.leaf.p.toFixed(3) : -1, spreads]);
      }
    }

    /* ---- labels: project each landmark's anchor onto its HTML marker ---- */
    const anchors = world !== null ? WORLDS[pages[world].scene].anchors(pages[world]) : {};
    const v = new THREE.Vector3();
    markers.current.forEach((el, id) => {
      const a = anchors[id];
      const show = !!a && c.opened && !c.turn;
      if (!show) {
        if (el.style.opacity !== "0") {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
        }
        return;
      }
      v.set(a[0], a[1] + SURF, a[2]).project(camera);
      const rx = (v.x * 0.5 + 0.5) * size.width;
      const ry = (-v.y * 0.5 + 0.5) * size.height;
      // off-screen landmarks stay reachable: their label pins to the nearest edge
      const mx = Math.min(130, size.width * 0.22), top = portrait ? 120 : 44, bottom = size.height - 90;
      const x = Math.min(size.width - mx, Math.max(mx, rx));
      const y = Math.min(bottom, Math.max(top, ry));
      // write only what changed: an attribute or style write every frame forces a style recalculation
      const edge = String(x !== rx || y !== ry);
      if (el.dataset.edge !== edge) el.dataset.edge = edge;
      const tf = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      if (el.style.transform !== tf) el.style.transform = tf;
      if (el.style.opacity !== "") {
        el.style.opacity = "";
        el.style.pointerEvents = "";
      }
    });
  // before every piece's own frame (they subscribe first, being children): the pieces on the turning leaf must ride where
  // it is now. One frame behind, a fast leaf left them up to a unit out of place, through the page.
  }, -1);

  return (
    <HotspotContext.Provider value={hot}>
      <LeafContext.Provider value={leafGet}>
        <JourneyContext.Provider value={getRuntime}>
        <BookBody ref={book} />
        {stripTextures && <FoldOut textures={stripTextures} progress={stripP} />}
        <group position={[0, SURF, 0]}>
          {[...new Set([...mounted, ...warm, ...(rush === null ? [] : [rush])])].map((i) => (
            <WorldSlot key={i} index={i} page={pages[i]} dormant={!mounted.includes(i)} rush={i === rush} register={register} onBuilt={onBuilt} />
          ))}
        </group>
        </JourneyContext.Provider>
      </LeafContext.Provider>
    </HotspotContext.Provider>
  );
}
