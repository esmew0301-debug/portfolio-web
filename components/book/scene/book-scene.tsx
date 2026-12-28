"use client";

// The 3D book: lights, the camera rig, a tilt-shift lens, and the choreography that opens the cover and turns pages.
// UI state comes in as props; everything that moves runs on the frame loop so React only re-renders on page changes.

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import type { BookPage } from "@/lib/book-content";
import { BookBody, SURF, Table, spreadHalves, type BookHandle } from "./book-body";
import gsap from "gsap";
import { HotspotContext, LeafContext, RiseContext, newRise, type HotspotApi, type RiseState } from "./pieces";
import { canvasTexture } from "./paper";
import { WORLDS } from "./worlds";
import { FoldOut } from "./journey/fold-out";
import { JourneyContext, journeyCanvases, journeyEnd, newRuntime, type JourneyRuntime } from "./journey/engine";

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
};



export default function BookScene(props: SceneProps) {
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 1.75]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.5, far: 400, position: [4, 26, 22] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.0;
      }}
      onPointerMissed={() => props.setHovered(null)}
      aria-hidden
    >
      <color attach="background" args={["#CFC5B5"]} />
      <Lights />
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

function Lights() {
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
        shadow-mapSize={[4096, 4096]}
        shadow-radius={5}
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

/** A long macro lens: one sharp band across the middle, blur growing above and below. */
function TiltShift() {
  const { gl, scene, camera, size } = useThree();
  const composer = useRef<{ c: EffectComposer; h: ShaderPass; v: ShaderPass } | null>(null);
  useEffect(() => {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const c = new EffectComposer(gl, rt);
    c.addPass(new RenderPass(scene, camera));
    const h = new ShaderPass(tiltShader("x"));
    const v = new ShaderPass(tiltShader("y"));
    c.addPass(h);
    c.addPass(v);
    c.addPass(new OutputPass());
    composer.current = { c, h, v };
    return () => {
      composer.current = null;
      c.dispose();
    };
  }, [gl, scene, camera]);
  useEffect(() => {
    const k = composer.current;
    if (!k) return;
    k.c.setPixelRatio(gl.getPixelRatio());
    k.c.setSize(size.width, size.height);
    // ~14 px of blur at the frame edges, whatever the size
    k.h.uniforms.amount.value = 2.6 / size.width;
    k.v.uniforms.amount.value = 2.6 / size.height;
  }, [gl, size, scene, camera]);
  useFrame(() => {
    if (composer.current) composer.current.c.render();
    else gl.render(scene, camera);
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
};

/** One mounted spread with its own fold state. */
function WorldSlot({ index, page, register }: { index: number; page: BookPage; register: (i: number, r: RiseState) => () => void }) {
  const rise = useRef<RiseState>(newRise());
  useEffect(() => register(index, rise.current), [index, register]);
  const World = WORLDS[page.scene].Component;
  return (
    <RiseContext.Provider value={rise}>
      <World page={page} />
    </RiseContext.Provider>
  );
}

function Book({
  pages, phase, page, focus, hovered, setHovered, onSelect, onOpened, onSettled, markers, reduced, panelOpen, milestone, onArrive, onDepart,
}: SceneProps) {
  const book = useRef<BookHandle>(null);
  const hot = useRef<HotspotApi>({ hovered: null, setHover: setHovered, select: onSelect, enabled: false });
  // the spreads on the book: one at rest, two while a leaf turns between them
  const [mounted, setMounted] = useState<number[]>([page]);
  const slots = useRef(new Map<number, RiseState>());
  const register = useCallback((i: number, r: RiseState) => {
    slots.current.set(i, r);
    return () => {
      if (slots.current.get(i) === r) slots.current.delete(i);
    };
  }, []);
  const leafGet = useCallback(() => book.current?.leafCurve() ?? null, []);
  const ctl = useRef({ shown: page, openT0: -1, opened: false, turn: null as Turn | null, instantFrames: 0, cover: 0 });
  const cam = useRef({ target: new THREE.Vector3(4.6, 0.6, 0.4), dist: 34, pitch: 0.95, yaw: -0.26, init: false });
  const { camera, size } = useThree();

  // journeys: the shared rider state, the fold-out and its unfold progress
  const runtime = useRef<JourneyRuntime>(newRuntime());
  const [strip, setStrip] = useState<number | null>(null);
  const stripP = useRef(0);
  const jc = useRef({ t0: -1, mounted: null as number | null });
  const journeyOf = (i: number) => WORLDS[pages[i].scene].journey;
  const stripTextures = useMemo(() => {
    const jd = strip !== null ? WORLDS[pages[strip].scene].journey : undefined;
    return jd ? journeyCanvases(jd).panels.map((cv) => canvasTexture(cv, 8)) : null;
  }, [strip, pages]);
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

  // ground textures, printed once per page when first needed
  const grounds = useRef(new Map<number, { L: THREE.Texture; R: THREE.Texture }>());
  const tex = (i: number) => {
    let t = grounds.current.get(i);
    if (!t) {
      t = spreadHalves(WORLDS[pages[i].scene].paint(pages[i], i));
      grounds.current.set(i, t);
    }
    return t;
  };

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
      c.turn = { from: c.shown, to: page, dir: page > c.shown ? 1 : -1, t0: now, stage: leaving ? "fold" : "mount", leaving, leaf: { p: 0 }, tween: null };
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
        // the next spread already lies underneath, folded, before the leaf moves
        if (!mounted.includes(tr.to)) {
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
          setMounted([tr.from, tr.to]);
        }
        const from = slots.current.get(tr.from), to = slots.current.get(tr.to);
        if (from && to && to !== from) {
          from.onLeaf = tr.dir === 1 ? "R" : "L";
          to.onLeaf = tr.dir === 1 ? "L" : "R";
          to.open = 0;
          to.up = true;
          to.at = now;
          to.instant = false;
          tr.stage = "leaf";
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
    const panelFrac = size.width >= 1100 ? Math.min(960, size.width * 0.56) / size.width : Math.min(560, size.width * 0.5) / size.width;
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
      const view = world !== null ? WORLDS[pages[world].scene].view : undefined;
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
    if (process.env.NODE_ENV !== "production") {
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
    } else {
      k.target.lerp(want.target, f);
      k.dist += (want.dist - k.dist) * f;
      k.pitch += (want.pitch - k.pitch) * f;
      k.yaw += (want.yaw - k.yaw) * f;
    }
    camera.position.set(
      k.target.x + Math.sin(k.yaw) * Math.cos(k.pitch) * k.dist,
      k.target.y + Math.sin(k.pitch) * k.dist,
      k.target.z + Math.cos(k.yaw) * Math.cos(k.pitch) * k.dist,
    );
    camera.lookAt(k.target);

    /* ---- labels: project each landmark's anchor onto its HTML marker ---- */
    const anchors = world !== null ? WORLDS[pages[world].scene].anchors(pages[world]) : {};
    const v = new THREE.Vector3();
    markers.current.forEach((el, id) => {
      const a = anchors[id];
      const show = !!a && c.opened && !c.turn;
      if (!show) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        return;
      }
      v.set(a[0], a[1] + SURF, a[2]).project(camera);
      const rx = (v.x * 0.5 + 0.5) * size.width;
      const ry = (-v.y * 0.5 + 0.5) * size.height;
      // off-screen landmarks stay reachable: their label pins to the nearest edge
      const mx = Math.min(130, size.width * 0.22), top = portrait ? 120 : 44, bottom = size.height - 90;
      const x = Math.min(size.width - mx, Math.max(mx, rx));
      const y = Math.min(bottom, Math.max(top, ry));
      el.dataset.edge = String(x !== rx || y !== ry);
      el.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.opacity = "";
      el.style.pointerEvents = "";
    });
  });

  return (
    <HotspotContext.Provider value={hot}>
      <LeafContext.Provider value={leafGet}>
        <JourneyContext.Provider value={getRuntime}>
        <BookBody ref={book} />
        {stripTextures && <FoldOut textures={stripTextures} progress={stripP} />}
        <group position={[0, SURF, 0]}>
          {mounted.map((i) => (
            <WorldSlot key={i} index={i} page={pages[i]} register={register} />
          ))}
        </group>
        </JourneyContext.Provider>
      </LeafContext.Provider>
    </HotspotContext.Provider>
  );
}
