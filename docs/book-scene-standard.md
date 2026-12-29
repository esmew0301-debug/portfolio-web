# Scene layout standard for the 3D book

Every world in `/book` follows these rules, whether it is a cover, a journey or the contents. `components/book/scene/validate.ts` checks them. `tools/book_validate.mjs` runs that check against every page, in the live app, from several camera angles and during transitions. A new world is done only when it passes (see the last section).

## Coordinates

| Thing | Value |
|---|---|
| Spread | x ∈ [-9, 9], z ∈ [-6, 6] (z < 0 is the back edge, away from the reader) |
| Gutter | x = 0. Nothing may cross it: the left page and the right page fold separately |
| Fold-out panels (journeys) | x ∈ [9, 18], [18, 27], …; creases at every multiple of 9 |
| Page surface | y = 0 inside the page slot (the slot group sits at `SURF`) |
| Card thickness | `THICK` = 0.035. Turning leaf: `LEAF_T` = 0.05 |

## Pieces

Everything that stands up is a **piece**: a `<Pop>` from `scene/pieces.tsx`. The piece is hinged where its foot meets the paper. When the page closes it folds flat, and when the page opens it rises with a spring.

- **Foot on the paper.** The lowest point sits at y = 0. Posts drawn with `Bar` have rounded ends, so start them at `y ≥ w/2`.
- **Fold direction.** This is automatic: `foldPlan` folds a piece backwards, or forwards when folding back would carry it past the back edge. A folded piece also collapses in depth (`foldDepth`), the way a real parallel fold flattens.
- **Rise timing.** This is automatic too: tall pieces near the gutter rise later (`lo`), so the closing leaf never catches them.
- **Animation goes inside the piece,** under its hinge: `Sway`, `Swell`, `Drift`, `Spin` (`scene/kit.tsx`). Animations must keep the foot on the paper. `Swell` scales up from the base, and `Drift` moves sideways only.
- **Things that fly** (birds) are not hinged. Mark the group `userData={{ free: "…" }}` and hide it whenever the page is not fully open, as `Birds` does.
- **Things that travel** (traffic, fish) use `Travel` from `worlds/craft.tsx`: a free object on a loop that only shows on a fully open page. Never hinge a moving car: it would cross its own hinge.
- **Where the hinge goes.** A deep piece that folds forward (its back would pass the back edge) must be hinged at its **front** edge (`pivotZ` = its front z), or everything in front of the hinge folds under the paper. A piece that folds back is hinged at its back edge. Don't lift a piece with `Pop y`; offset inside the Pop instead.
- **Cover pieces are hidden while the spread is nearly closed** (`COVERED`), so nothing shows through the closing leaf.

### Pop props used by the validator

| Prop | Meaning |
|---|---|
| `name` | A stable id used in reports, e.g. `vegan-chef`. Without one, the first card's key and position are used |
| `focal` | The world's main subject. It must be unobstructed and in frame from the cover camera |
| `float` | Deliberately raised off the paper (a hanging sign). Suppresses the floating warning |
| `allow` | Names of pieces it may touch (wildcards with a trailing `*`, e.g. `nio-gw-*`), such as wall segments joining at towers |

## Layout rules

- **Panel margins.** Keep footprints 0.12 inside their panel. Use `onPanel(x, halfWidth)` to clamp a position, and `panelOf(x)` to find a panel's bounds.
- **Gutter and crease bands.** Keep a 0.85 band each side of the gutter clear of fill, and 0.35 each side of a fold-out crease. The journey engine's fill already does this.
- **Back and front edges.** Feet stay within z ±5.95. Overhang beyond the paper is allowed up to 0.3, as a warning.
- **No overlaps.** Two pieces may not intersect unless listed in `allow`. For scattered fill, use `declutter(items, solids, { gap })` (or `fillReach` in a journey def). It drops items that collide with each other, with solids, or with the margins.
- **Backdrops in rows.** Parallel flats sharing a plane flicker (z-fighting). `Flat` adds a fixed 4 mm depth step by position. Rows of the same kind (like the ocean's swell strips) should also be staggered in depth.
- **Repeated small details are ink, not cards.** `p.rect`/`p.circle`/`p.poly` each paint a blurred shadow, a clip and a lip; hundreds of them make a print the GPU takes 40 ms to rasterize, a stall on the turn. Bottles on a shelf, tiles and dots use `inkRect`/`inkDot` (`worlds/craft.tsx`).
- **Text spacing is in scene units** (`p.text(..., { spacing: 0.02 })`), not pixels.
- **Each world is its own.** Do not reuse another world's houses, trees, roads or ground layout. Build its pieces in its own file (`worlds/<name>.tsx`) and export only what other worlds genuinely share, such as `OpenSign`.

## What the validator checks

| Check | Fails when | Tolerance |
|---|---|---|
| bounds | a foot is off the paper (error); an overhang is too large (warn) | edge 0.05, overhang 0.3 |
| surface | any vertex is below the paper | 0.045 |
| floating | the lowest point is above the paper without `float` (warn) | 0.08 |
| gutter | a foot crosses x = 0 | 0.05 |
| intersection | triangles of two different pieces cut each other | exact (segment–triangle) |
| z-fight | coplanar faces within one card are under 1 mm apart | 0.001 |
| focal | the focal piece is hidden or out of frame from the cover camera | 55% visible, 90% in frame |
| camera | the recorded camera path comes within 0.6 of a piece, or within 0.3 of the paper | 0.6 / 0.3 |
| hinge | a folded piece goes below the paper, or stays taller than 0.45 | 0.035 / 0.45 |
| fold-bounds | a folded piece lies past the paper's edges or across the gutter | as for bounds |
| turn | while a page turns, a piece (simulated with its own spring) pokes through the turning leaf | 0.06 |

## Running it

Measure on a production build: `next build`, then `next start -p 3001`.

```
node tools/book_validate.mjs                  # every page
node tools/book_validate.mjs --pages vegan    # one page (ids from the URL hash)
node tools/book_validate.mjs --update 1       # accept the current shots as the new baseline
```

For each page, the runner:
1. turns to the page from the contents, shooting frames at 450–1800 ms;
2. waits for the camera to settle, then validates with the camera path it recorded;
3. shoots the cover and six fixed angles (top, front, left, right, gutter, back);
4. on a chapter cover, enters the chapter, shooting 500–4000 ms, then validates the journey page as well.

Shots go to `.tmp/validate/<page>/`. Each is compared with `.tmp/validate/baseline/`: still frames fail above a mean difference of 2.5 (out of 255), and motion frames above 6. The summary is written to `.tmp/validate/report.md`.

In the browser, `/book?validate` exposes `window.__bookValidate({ trail })` and `window.__bookCam = { target, dist, pitch, yaw }`.

## Done means

1. 0 errors on the page and on its journey page, if it has one.
2. A `focal` piece declared, and passing the focal check.
3. Warnings reviewed. Each one is either fixed or deliberate.
4. The new shots looked at, from every angle and the mid-turn frames, then accepted with `--update 1`.
