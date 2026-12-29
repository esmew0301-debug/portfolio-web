# The 3D book: performance rules

This guide covers the rules that keep `/book` at 60 fps, and how to check them. Read it before adding a world, a
journey or a cover. Every rule comes from a stall we measured. The budgets at the end are what each new environment
must meet.

## 1. What already does the work (don't bypass it)

| Mechanism | Where | What it protects |
|---|---|---|
| Quality tiers: phone (coarse pointer or small screen) gets DPR 0.85–1.5, a 1024 shadow map and shadow radius 1.6; desktop gets DPR 1–1.75, 2048 and 2.5 | `pickQuality`, `book-scene.tsx` | GPU fill rate on phones |
| Adaptive resolution: median frame time over 90 frames; above 21 ms, step DPR down by 0.25; below 12.5 ms for 3 windows in a row, step back up | `AdaptiveResolution` | Sustained frame rate on slow GPUs |
| Tilt-shift chain: scene target with 4× MSAA, half-float blur targets with no MSAA or depth, passes called directly | `TiltShift` | EffectComposer copied MSAA to every pass. Never put EffectComposer back |
| One material per card: front, edge and back selected by the geometry's `face` attribute | `paperMaterial`, `cardGeometry` (`paper.ts`) | Draw calls: 1130 → 418 on the contents page |
| Prints are reference-counted, with an idle LRU (360 on desktop, 120 on phones) that disposes texture, material and cache | `retainPrint` / `releasePrint` | GPU memory over a long visit |
| Grounds: LRU of 6, plus the current page and its neighbours | `Book` prewarm effect | ~20 MB of GPU memory per page |
| Neighbours are pre-built while idle: ground painted, then uploaded, then fold-out panels, then the spread built dormant and staged (6 pieces per idle moment) | `neighbours`, `WorldSlot`, `makeStager` | Turns never build a page on the turn |
| Far jumps rush-build hidden: the turn waits, with "Preparing your next chapter…", until the page is built | Turn `mount` stage, `stager.hurry()` | One 90–116 ms stall became 0 long tasks (wait: ~20 ms desktop, 30–80 ms phone) |
| Each built page is prepared in idle time: shaders compiled against the offscreen target, textures uploaded, one draw of each kind warmed | `onBuilt` prep queue | Shader and texture stalls on first appearance |
| Dormant pages: hidden, `matrixWorldAutoUpdate` off, hotspots ignore the pointer, the rider is skipped | `RiseState.dormant` | Per-frame CPU for the hidden neighbours |
| `WorldSlot` is `memo`: a page re-renders only when its own props change | `book-scene.tsx` | A hover or an arrival used to re-render every page |
| Project photos decode off-thread (`createImageBitmap`), flipped by their UV transform | `photo()`, `journey/engine.tsx` | Uploading a 2400 px photo: 104 → 26 ms on the phone profile |
| Canvas fonts and glyphs (✓ ★ → …) are warmed in idle time after the fonts load | `warmCanvasFonts` | A glyph fallback once cost 110–125 ms mid-turn |
| Videos play only while visible; images use `decoding="async"` | `MediaView`, `panel.tsx` | Decode and memory cost of the reading panel |

## 2. Rules for new environments

1. **Use `Card` / `Flat` / `Solid` with `paperMaterial`.** Never create `new THREE.Mesh*Material` per piece. A new
   material type is a new shader program and a new draw kind: add one only if nothing existing can print it.
2. **Wrap every piece that rises in `Pop`.** That is what lets a dormant page build in slices. A big subtree placed
   outside a `Pop` is built in a single task.
3. **No expensive work in render.** Scatter, path distances and route sampling belong in `useMemo` over the page's
   definition, not in the JSX. (`JourneyWorld` recomputed `distToPath` for every fill piece on every render.)
4. **Prints are static.** Anything that changes over time animates a transform, not a print. Keep `px` at what the
   piece needs on screen: 256–384 for scenery, 512 for boards with text.
5. **Use project photos only through `ImageBoard` / `photo()`.** Don't use `TextureLoader` or `new Image()` for
   textures.
6. **Grounds and fold-out panels go through `paint` / `journeySpread` / `journeyPanel`.** They are painted lazily
   and cached, so the prewarm can split painting and uploading into separate idle tasks.
7. **Hand-written `useFrame` loops** must return early when the page is dormant (read `RiseContext`) and must not
   allocate (no `new Vector3` per frame).
8. **No layout reads in animation.** Marker positions write styles only when they change. DOM measurement runs in
   idle time (see `NoWidows`).
9. **New text glyphs printed on canvas** (symbols, arrows) go in the `warmCanvasFonts` string.
10. **Characters and landmarks** may be as detailed as the design needs. The budgets below are per resting view,
    not per object.

## 3. Budgets (production build, measured with the method below)

| Measure | Desktop (1440×900 @2×) | Phone profile (390×844 @3×, 4× CPU) |
|---|---|---|
| Frame rate in every segment (vsync) | ≥ 59 fps | ≥ 58.5 fps |
| Long tasks (> 50 ms) per turn, entry or ride | 0 | ≤ 1, ≤ 70 ms |
| Draw calls, resting view | ≤ 450 | same scene |
| Shader programs, whole visit | ≤ 12 | ≤ 12 |
| Any single idle or prep step | ≤ 30 ms | ≤ 60 ms |
| JS heap, after a full tour | ≤ 65 MB, no upward trend | same |

These are today's numbers for contents, NIO and End of an Era. With the current build, everything outside the
initial page load is within them, apart from an occasional single 55–70 ms task (about one per 100 s run) that the
profiler can't reproduce.

## 4. How to measure

- Profile a **production** build: `next build && next start -p 3001`, then open `/book?perf`. `?perf` exposes
  `window.__bookGl` and `__bookScene`, plus `performance.measure` entries for warm, prep, print and ground steps
  over 8 ms.
- Use `tools/book_perf.mjs`, outside the repo (usage is in its header). Use `--vsync 1` for transitions. Uncapped
  mode creates fake multi-second GPU stalls whenever load jumps, so use it only for steady-state headroom. Headless
  Chrome without either flag is capped at 30 fps.
- Phone profile: `--w 390 --h 844 --dpr 3 --mobile 1 --cpu 4 --vsync 1`.
- Read **frame numbers from runs without `prof:`**. The profiler's own overhead inflates the worst frames to
  600 ms or more. Use `prof:` with `--runs 1` (attribution per busy stretch) and `--callers <fn>` only to find
  causes.
- Check visuals with a pixel diff against the `ref-*` shots in `.tmp/book` (mean difference ≤ 0.05).

## 5. Real devices (pending, once all ten environments exist)

- **iPhone Safari:**
  - Safari has no `requestIdleCallback`, so idle work falls back to `setTimeout` (200 ms for prewarm and prep,
    120 ms for fonts, 60 ms for widow fixes). Pre-building takes longer, but no single step gets bigger.
  - Safari has no `KHR_parallel_shader_compile`, so `compileAsync` compiles synchronously, one page per idle step.
    Watch for the first turn into each page.
  - `createImageBitmap` from a blob is supported (Safari 15+). Photos fall back to `ImageLoader` otherwise.
- **Desktop Safari and Firefox:** the same tour, measured with each browser's own profiler. Then check DPR
  stepping, memory after a full tour, and video autoplay policy.
- **How:** run `next start -H 0.0.0.0` on the LAN and use Safari Web Inspector over USB. Record the 21-segment tour
  from `perf.sh`.
