"use client";

// The Portfolio Book: a closed book on a table that opens into a pop-up paper world, one spread per project.
// This component owns the state (phase, page, selected landmark, journey milestone) and the HTML layer: the cover
// call to action, the name tag, page chips, landmark labels, the journey progress bar and the reading panel.
// The 3D scene is loaded on demand.

import dynamic from "next/dynamic";
import Link from "next/link";
import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bookOwner, bookPages, type BookPage, type Panel } from "@/lib/book-content";
import type { Phase } from "./scene/book-scene";
import { FONTS, warmCanvasFonts } from "./scene/paper";
import { ChapterHero, DraftContext, Lightbox, PanelBody, ZoomContext } from "./panel";
import { ribbonBurst } from "./ribbons";
import { panelExit, trackPanel } from "./panel-exit";
import type { Media } from "@/lib/book-content";

const BookScene = dynamic(() => import("./scene/book-scene"), { ssr: false });

const pad = (n: number) => String(n).padStart(2, "0");

/** The journey page that belongs to a project page, if it has one. */
const journeyFor = (pages: BookPage[], i: number) => pages.findIndex((p) => p.parent === pages[i]?.id);

/** Every picture (still or video poster) referenced anywhere in these milestones, in reading order. */
function mediaSources(ms: unknown): string[] {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (!v || typeof v !== "object") return;
    if (Array.isArray(v)) return v.forEach(walk);
    const o = v as Record<string, unknown>;
    if (typeof o.src === "string" && typeof o.alt === "string") out.push(o.src);
    Object.values(o).forEach(walk);
  };
  walk(ms);
  return [...new Set(out)];
}

/** A tag line breaks only between its parts: each " · " stays with the part before it, and hyphenated words hold. */
const tagLine = (s: string) => s.replace(/ · /g, "\u00a0· ").replace(/-/g, "\u2011");

/** Landmark labels for a page: id → short label. */
function markersFor(pages: BookPage[], i: number): { id: string; label: string; n?: number }[] {
  const page = pages[i];
  if (page.scene === "hub") return page.panels.map((p) => ({ id: p.id, label: p.label ?? p.title }));
  // chapter covers carry their own paper sign and bookmark
  if (page.cover) return [];
  return [];
}

export function BookExperience({ serif }: { serif: string }) {
  const pages = bookPages;
  const [ready, setReady] = useState<"wait" | "ok" | "nogl">("wait");
  const [phase, setPhase] = useState<Phase>("closed");
  const [page, setPage] = useState(0);
  const [shown, setShown] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState<Media | null>(null);
  // /book?draft shows the content gaps (todo notes, empty fields) for the owner's review; visitors never see them
  const [draft] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("draft"));
  const [hovered, setHovered] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  // journey state: where the rider is headed, where it has stopped, what has been seen
  const [milestone, setMilestone] = useState(0);
  const [arrived, setArrived] = useState<number | null>(null);
  const [visited, setVisited] = useState<number[]>([]);
  const [panelClosed, setPanelClosed] = useState(false);
  const [interacted, setInteracted] = useState(false);
  // a turn to a page that could not be built ahead of time (a far jump): say so while it is cut and printed
  const [preparing, setPreparing] = useState(false);
  // contents to NIO: the page the leaf has already brought into view, so the label changes with it
  const [halfway, setHalfway] = useState<number | null>(null);
  const markers = useRef(new Map<string, HTMLElement>());
  const drag = useRef<{ x: number; y: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  // the panel slides out as a frozen copy when React removes it (panel-exit.ts)
  const panelRef = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const untrack = trackPanel(el);
    return () => {
      untrack();
      panelExit(el, root.current);
    };
  }, []);
  const wheel = useRef({ acc: 0, last: 0 });
  const chipRow = useRef<HTMLDivElement>(null);

  // fonts first (the prints use them), then WebGL check, deep link and returning visitors
  useEffect(() => {
    FONTS.serif = `${serif}, "Iowan Old Style", Palatino, Georgia, serif`;
    // Browser-only state (reduced motion, deep link, returning visitor) can only be read after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const [rawId, hashStop] = decodeURIComponent(location.hash.slice(1)).split("/");
    // NIO's journey became a scrolling case study on its chapter: old links to it land on the chapter
    const hashId = rawId === "nio-journey" ? "nio" : rawId === "end-of-an-era-journey" ? "end-of-an-era" : rawId;
    const deep = pages.findIndex((p) => p.id === hashId);
    if (deep > 0) {
      setPage(deep);
      setShown(deep);
      const n = Number(hashStop);
      const stops = pages[deep].journey?.length ?? 0;
      if (n >= 1 && n <= stops) setMilestone(n - 1);
    }
    let opened = false;
    try {
      opened = sessionStorage.getItem("book-opened") === "1";
    } catch {}
    if (deep > 0 || opened || new URLSearchParams(location.search).has("open")) setPhase("open");
    const gl = (() => {
      try {
        return !!document.createElement("canvas").getContext("webgl2");
      } catch {
        return false;
      }
    })();
    const fam = serif.split(",")[0];
    Promise.all([document.fonts.load(`600 40px ${fam}`), document.fonts.load(`italic 400 40px ${fam}`)])
      .catch(() => {})
      .then(() => {
        setReady(gl ? "ok" : "nogl");
        // every weight and style the prints use, drawn once in idle moments (see warmCanvasFonts)
        if (gl)
          warmCanvasFonts((fn) =>
            typeof requestIdleCallback !== "undefined" ? requestIdleCallback(fn, { timeout: 2000 }) : window.setTimeout(fn, 120),
          );
      });
  }, [pages, serif]);

  const current = pages[shown];
  const turning = page !== shown;
  const isOpen = phase === "open";
  const journey = !turning ? current.journey : undefined;
  const headingToJourney = !!pages[page].journey;

  /** The page a visitor thinks they're on: a journey counts as its project's page. */
  const homeOf = useCallback((i: number) => (pages[i].parent ? pages.findIndex((p) => p.id === pages[i].parent) : i), [pages]);
  const visible = useMemo(() => pages.map((p, i) => ({ p, i })).filter(({ p }) => !p.hidden), [pages]);
  const visIndex = visible.findIndex(({ i }) => i === homeOf(page));

  const lastStop = useRef<number | null>(null);
  /** Turn to page i; a journey page starts at `stop` (its first by default). */
  const go = useCallback(
    (i: number, stop = 0) => {
      if (i < 0 || i >= pages.length) return;
      setSelected(null);
      setArrived(null);
      setPanelClosed(false);
      if (pages[i].journey) {
        setMilestone(stop);
        setVisited([]);
        lastStop.current = null;
      }
      setPage(i);
    },
    [pages],
  );
  /** Previous / next page in reading order, skipping journey pages. */
  const step = useCallback(
    (dir: 1 | -1) => {
      const k = visIndex + dir;
      if (k >= 0 && k < visible.length) go(visible[k].i);
    },
    [go, visIndex, visible],
  );

  const enterJourney = useCallback(
    (from: number, stop: number) => {
      const j = journeyFor(pages, from);
      if (j < 0) return;
      go(j, stop);
    },
    [go, pages],
  );

  const ride = useCallback(
    (i: number) => {
      if (!journey) return;
      // past either end of a project's own journey: on to the neighbouring project
      if (i < 0) return current.parent ? go(homeOf(shown)) : step(-1);
      if (i >= journey.length) return step(1);
      const n = Math.min(journey.length - 1, Math.max(0, i));
      setInteracted(true);
      setPanelClosed(false);
      setMilestone(n);
    },
    [current.parent, go, homeOf, journey, shown, step],
  );

  // a chapter opens only once its cover has settled, so the click that turned to it can't open it too
  const settledAt = useRef(0);
  const onSettled = useCallback(
    (i: number) => {
      settledAt.current = performance.now();
      setShown(i);
      setHalfway(null);
      try {
        history.replaceState(null, "", i === 0 ? location.pathname + location.search : `#${pages[i].id}`);
      } catch {}
    },
    [pages],
  );

  const onOpened = useCallback(() => {
    setPhase("open");
    try {
      sessionStorage.setItem("book-opened", "1");
    } catch {}
  }, []);

  const onArrive = useCallback((i: number) => {
    const prev = lastStop.current;
    lastStop.current = i;
    // the reading panel is a large mount: let React build it in slices between frames as the camera settles
    startTransition(() => {
      setArrived(i);
      setVisited((v) => {
        const out = new Set(v);
        // the stops ridden past count as seen too
        const a = prev ?? i;
        for (let k = Math.min(a, i); k <= Math.max(a, i); k++) out.add(k);
        return [...out];
      });
    });
  }, []);
  const onDepart = useCallback(() => setArrived(null), []);

  /** Step 2: from a chapter cover into the full project (its journey, or the case study for pages without one). */
  const openChapter = useCallback(() => {
    if (page !== shown || !current.cover || performance.now() - settledAt.current < 450) return;
    // a few paper ribbons in the project's colours, once per entry
    ribbonBurst(root.current, current.id);
    if (journeyFor(pages, shown) >= 0) enterJourney(shown, 0);
    else setSelected("summary");
  }, [current.cover, current.id, enterJourney, page, pages, shown]);

  const onSelect = useCallback(
    (id: string) => {
      // on a chapter cover, every part of the scene opens the chapter
      if (current.cover && !current.journey) return openChapter();
      if (current.journey && /^m\d+$/.test(id)) return ride(Number(id.slice(1)));
      setSelected(id);
    },
    [current, openChapter, ride],
  );

  // a journey reached from its project page goes back to it; a project's own journey goes back to the contents
  const backToBook = useCallback(() => go(pages[shown].parent ? homeOf(shown) : 0), [go, homeOf, pages, shown]);

  // keyboard: arrows turn pages (or ride between milestones), Escape closes the panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /input|textarea/i.test(e.target.tagName)) return;
      if (zoomed) {
        if (e.key === "Escape") setZoomed(null);
        return;
      }
      if (phase === "closed" && (e.key === "Enter" || e.key === " ") && document.activeElement === document.body) {
        e.preventDefault();
        setPhase(reduced ? "open" : "opening");
        return;
      }
      if (!isOpen) return;
      if (journey) {
        if (e.key === "ArrowRight") ride(milestone + 1);
        else if (e.key === "ArrowLeft") ride(milestone - 1);
        else if (e.key === "Escape") setPanelClosed(true);
        else if (e.key === "Enter" && arrived !== null && document.activeElement === document.body) setPanelClosed(false);
        return;
      }
      if (e.key === "Enter" && current.cover && !selected && document.activeElement === document.body) openChapter();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [arrived, current.cover, isOpen, journey, milestone, openChapter, phase, reduced, ride, selected, step, zoomed]);

  const marks = useMemo(() => markersFor(pages, shown), [pages, shown]);

  // the chip strip scrolls on narrow screens: keep the current page's chip in view (centred, no animation)
  useEffect(() => {
    const row = chipRow.current;
    const el = row?.querySelector<HTMLElement>('[data-active="true"]');
    if (!row || !el || row.scrollWidth <= row.clientWidth) return;
    const r = row.getBoundingClientRect();
    const e = el.getBoundingClientRect();
    row.scrollLeft += e.left + e.width / 2 - (r.left + r.width / 2);
  }, [page, phase]);

  // on a chapter cover, fetch the first pictures of the chapter behind it while the visitor reads the cover
  useEffect(() => {
    if (turning || !current.cover || current.journey) return;
    const j = journeyFor(pages, shown);
    const first = j >= 0 ? pages[j].journey?.slice(0, 2) : current.story?.slice(0, 2);
    const srcs = mediaSources(first ?? []).slice(0, 8);
    if (!srcs.length) return;
    // fetched and decoded ahead, so opening the chapter doesn't decode them all on the panel's first frames. The images
    // aren't held: the browser keeps the decodes while it has room, and can drop them under memory pressure
    const go = () =>
      srcs.forEach((src) => {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
        img.decode().catch(() => {});
      });
    const h = typeof requestIdleCallback !== "undefined" ? requestIdleCallback(go, { timeout: 4000 }) : window.setTimeout(go, 1500);
    return () => (typeof cancelIdleCallback !== "undefined" ? cancelIdleCallback(h) : clearTimeout(h));
  }, [current, pages, shown, turning]);

  const panel: Panel | null = useMemo(() => {
    if (turning) return null;
    if (journey) {
      if (arrived === null || panelClosed) return null;
      const m = journey[arrived];
      return { id: m.id, kicker: `Milestone ${arrived + 1} of ${journey.length} · ${m.kicker}`, title: m.title, blocks: m.blocks };
    }
    if (!selected) return null;
    if (current.summary && !current.panels.length) {
      return { id: "summary", kicker: current.summary.role ?? "Project", title: current.summary.title ?? current.title, blocks: [] };
    }
    return current.panels.find((p) => p.id === selected) ?? null;
  }, [arrived, current, journey, panelClosed, selected, turning]);

  // gestures: horizontal drag / swipe and the wheel. In a journey they ride between stops; elsewhere they turn pages.
  const fromUi = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest(".book-panel, .lightbox, button, a, nav");
  const onPointerDown = (e: React.PointerEvent) => {
    if (fromUi(e.target)) return;
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = drag.current;
    drag.current = null;
    if (!s || !isOpen) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (journey) ride(milestone + (dx < 0 ? 1 : -1));
    else if (!selected) step(dx < 0 ? 1 : -1);
  };
  const onWheel = (e: React.WheelEvent) => {
    if (!journey || fromUi(e.target)) return;
    const w = wheel.current;
    const now = performance.now();
    if (now - w.last < 700) return;
    w.acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(w.acc) > 40) {
      ride(milestone + (w.acc > 0 ? 1 : -1));
      w.acc = 0;
      w.last = now;
    }
  };

  if (ready === "nogl") return <Fallback />;

  const nextProject = visIndex + 1 < visible.length ? visible[visIndex + 1] : null;
  const prevProject = visIndex > 0 ? visible[visIndex - 1] : null;
  // the label names the page in view: from the contents to NIO it changes as the leaf passes upright
  const tagPage = turning && pages[shown].id === "contents" && pages[page].id === "nio" && halfway !== page ? shown : page;
  const tagIndex = visible.findIndex(({ i }) => i === homeOf(tagPage));
  const pageTag = pages[homeOf(tagPage)];

  return (
    <div className="book-root" ref={root} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onWheel={onWheel}>
      <h1 className="sr-only">
        {bookOwner.name}, {bookOwner.role}. {bookOwner.tagline}
      </h1>

      <div className="book-canvas" data-ready={ready === "ok"}>
        {ready === "ok" && (
          <BookScene
            pages={pages}
            phase={phase}
            page={page}
            focus={selected}
            hovered={hovered}
            setHovered={setHovered}
            onSelect={onSelect}
            onOpened={onOpened}
            onSettled={onSettled}
            markers={markers}
            reduced={reduced}
            panelOpen={!!panel}
            milestone={milestone}
            onArrive={onArrive}
            onDepart={onDepart}
            onPreparing={setPreparing}
            onHalfway={setHalfway}
          />
        )}
      </div>

      {ready === "wait" && <div className="book-loading">Unfolding the pages…</div>}
      {preparing && (
        <p className="book-preparing" role="status">
          Preparing your next chapter…
        </p>
      )}

      {/* ---- the closed book ---- */}
      {phase === "closed" && ready === "ok" && (
        <div className="book-cta">
          <p className="book-cta-intro">{bookOwner.intro}</p>
          <button className="paper-btn paper-btn-lg" onClick={() => setPhase(reduced ? "open" : "opening")} autoFocus>
            Open the book <span aria-hidden>→</span>
          </button>
        </div>
      )}
      {phase === "opening" && (
        <button className="paper-btn book-skip" onClick={() => setPhase("open")}>
          Skip <span aria-hidden>»</span>
        </button>
      )}

      {/* ---- open: where am I ---- */}
      {isOpen && (
        <>
          <div className="book-tags">
            <div className="paper-tag paper-tag-name">
              <span className="paper-tag-title">{bookOwner.name}</span>
              <span className="paper-tag-sub">
                {bookOwner.role}
                <span className="hide-sm"> · UC San Diego · Cognitive Science</span>
              </span>
            </div>
            <div className="paper-tag paper-tag-page" aria-live="polite">
              <span className="paper-tag-folio">
                {tagIndex === 0 ? `${visible.length - 1} chapters` : `${pad(tagIndex)} / ${pad(visible.length - 1)}`}
              </span>
              <span className="paper-tag-title">{pageTag.chip}</span>
              <span className="paper-tag-sub">
                {journey
                  ? `The journey · stop ${milestone + 1} of ${journey.length}`
                  : headingToJourney
                    ? "Opening the journey…"
                    : tagLine(pages[tagPage].subtitle)}
              </span>
            </div>
            {journey && (
              <button className="paper-btn paper-btn-sm journey-back" onClick={backToBook}>
                <span aria-hidden>←</span> {current.parent ? "Chapter cover" : "Contents"}
              </button>
            )}
          </div>

          <nav className="book-top-links" aria-label="Elsewhere">
            <a href="/files/Sihan-Wang-Resume.pdf" className="paper-btn paper-btn-sm hide-sm" download>
              Resume
            </a>
            <Link href="/classic" className="paper-btn paper-btn-sm">
              Classic site
            </Link>
          </nav>

          {/* landmark labels: positioned every frame by the scene */}
          <div className="book-markers" aria-label="Places on this page">
            {!turning &&
              marks.map((m) => (
                <button
                  key={`${current.id}-${m.id}`}
                  ref={(el) => {
                    if (el) markers.current.set(m.id, el);
                    else markers.current.delete(m.id);
                  }}
                  className="paper-flag"
                  data-active={selected === m.id || hovered === m.id}
                  style={{ opacity: 0 }}
                  onClick={() => onSelect(m.id)}
                  onMouseEnter={() => setHovered(m.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(m.id)}
                  onBlur={() => setHovered(null)}
                >
                  {m.n ? <span className="paper-flag-n">{m.n}</span> : null}
                  {m.label}
                </button>
              ))}
          </div>

          {/* page chips (not on a journey: the road has its own progress bar) */}
          {!journey && !headingToJourney && (
            <nav className="book-chips" aria-label="Pages">
              <button className="chip-arrow" onClick={() => step(-1)} disabled={visIndex <= 0} aria-label="Previous page">
                ‹
              </button>
              <div className="chip-row" ref={chipRow}>
                {visible.map(({ p, i }) => (
                  <button key={p.id} className="chip" data-active={i === page} aria-current={i === page ? "page" : undefined} onClick={() => go(i)}>
                    {p.chip}
                  </button>
                ))}
              </div>
              <button className="chip-arrow" onClick={() => step(1)} disabled={visIndex >= visible.length - 1} aria-label="Next page">
                ›
              </button>
            </nav>
          )}

          {/* ---- step 1: the chapter cover ---- */}
          {current.cover && !current.journey && !turning && !selected && (
            <div className="chapter-cover" key={current.id}>
              <div className="chapter-card">
                <p className="chapter-card-n">Chapter {pad(visIndex)}</p>
                <h2 className="chapter-card-title">{current.title}</h2>
                <p className="chapter-card-cat">{current.cover.category}</p>
                <p className="chapter-card-desc">{current.cover.description}</p>
              </div>
              <button className="chapter-tab" onClick={openChapter}>
                <span className="chapter-tab-main">
                  Open this chapter <span aria-hidden>→</span>
                </span>
                <span className="chapter-tab-sub">
                  <span className="only-hover">Click to explore this project</span>
                  <span className="only-touch">Tap here or the scene to explore</span>
                </span>
              </button>
            </div>
          )}

          {current.scene === "eoe" && !selected && !turning && (
            <button className="paper-btn paper-btn-lg book-start" onClick={() => enterJourney(shown, 0)}>
              Begin the journey <span aria-hidden>→</span>
            </button>
          )}

          {/* ---- journey: milestone progress ---- */}
          {journey && (
            <nav className="journey-bar" aria-label="Milestones">
              {current.parent && milestone === 0 ? (
                <button className="paper-btn paper-btn-sm" onClick={backToBook}>
                  ← <span className="hide-sm">Cover</span>
                </button>
              ) : milestone > 0 || !prevProject || current.parent ? (
                <button className="paper-btn paper-btn-sm" onClick={() => ride(milestone - 1)} disabled={milestone === 0} aria-label="Previous milestone">
                  ‹ <span className="hide-sm">Prev</span>
                </button>
              ) : (
                <button className="paper-btn paper-btn-sm" onClick={() => go(prevProject.i)}>
                  ← <span className="hide-sm">{prevProject.p.chip}</span>
                </button>
              )}
              <ol className="journey-dots">
                {journey.map((m, i) => {
                  const state = arrived === i ? "active" : milestone === i ? "selected" : visited.includes(i) ? "completed" : "upcoming";
                  return (
                    <li key={m.id}>
                      <button
                        className="journey-dot"
                        data-state={state}
                        aria-current={arrived === i ? "step" : undefined}
                        aria-label={`Milestone ${i + 1}: ${m.kicker}${state === "completed" ? " (visited)" : ""}`}
                        onClick={() => ride(i)}
                      >
                        <span className="journey-dot-n">{i + 1}</span>
                        <span className="journey-dot-label">{m.kicker}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              {milestone < journey.length - 1 || !nextProject ? (
                <button className="paper-btn paper-btn-sm" onClick={() => ride(milestone + 1)} disabled={milestone === journey.length - 1} aria-label="Next milestone">
                  <span className="hide-sm">Next</span> ›
                </button>
              ) : (
                <button className="paper-btn paper-btn-sm" onClick={() => go(nextProject.i)}>
                  <span className="hide-sm">Next project:</span> {nextProject.p.chip} →
                </button>
              )}
            </nav>
          )}
          {journey && !interacted && arrived !== null && !panelClosed && (
            <p className="journey-hint" aria-hidden>
              Swipe to explore <span>→</span>
            </p>
          )}
          {journey && arrived !== null && panelClosed && (
            <button className="paper-btn book-start journey-reopen" onClick={() => setPanelClosed(false)}>
              Read stop {arrived + 1}: {journey[arrived].kicker}
            </button>
          )}
        </>
      )}

      {/* ---- the reading panel ---- */}
      {panel && (
        <aside ref={panelRef} className="book-panel" data-journey={!!journey} data-panel={journey ? undefined : panel.id} aria-label={panel.title} key={`${current.id}-${panel.id}`}>
          <div className="panel-sheet">
            <button
              className="panel-close"
              onClick={() => (journey ? setPanelClosed(true) : setSelected(null))}
              aria-label="Close panel (Esc)"
            >
              ×
            </button>
            <DraftContext.Provider value={draft}>
              <ZoomContext.Provider value={setZoomed}>
                {current.hero && panel.id === "summary" ? (
                  <ChapterHero hero={current.hero} kicker={tagLine(current.subtitle)} title={panel.title} />
                ) : (
                  <>
                    <p className="panel-kicker">{panel.kicker}</p>
                    <h2 className="panel-title">{panel.title}</h2>
                  </>
                )}
                {current.summary && !current.panels.length ? <DraftSummary page={current} /> : <PanelBody blocks={panel.blocks} />}
              </ZoomContext.Provider>
            </DraftContext.Provider>
            {current.scene === "hub" && panel.id === "projects" && (
              <ol className="panel-projects">
                {visible.slice(1).map(({ p, i }, k) => (
                  <li key={p.id}>
                    <button onClick={() => go(i)}>
                      <span className="panel-projects-n">{pad(k + 1)}</span>
                      <span>
                        <strong>{p.chip}</strong>
                        <em>{p.blurb ?? tagLine(p.subtitle)}</em>
                      </span>
                      <span aria-hidden>→</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
            {journey && arrived !== null && (
              <div className="panel-pager">
                {arrived === 0 && current.parent ? (
                  <button className="paper-btn paper-btn-sm" onClick={backToBook}>
                    ← Chapter cover
                  </button>
                ) : (
                  <button className="paper-btn paper-btn-sm" disabled={arrived === 0} onClick={() => ride(arrived - 1)}>
                    ← Previous stop
                  </button>
                )}
                <span>
                  {arrived + 1} / {journey.length}
                </span>
                {arrived < journey.length - 1 ? (
                  <button className="paper-btn paper-btn-sm" onClick={() => ride(arrived + 1)} title={journey[arrived + 1].kicker}>
                    Next stop →
                  </button>
                ) : nextProject ? (
                  <button className="paper-btn paper-btn-sm" onClick={() => go(nextProject.i)}>
                    Next project: {nextProject.p.chip} →
                  </button>
                ) : (
                  <button className="paper-btn paper-btn-sm" onClick={backToBook}>
                    Back to the cover
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>
      )}
      {zoomed && <Lightbox m={zoomed} onClose={() => setZoomed(null)} />}
    </div>
  );
}

function DraftSummary({ page }: { page: BookPage }) {
  const s = page.summary!;
  const facts = [
    ...(s.role ? [{ label: "Role", value: s.role }] : []),
    ...(s.when ? [{ label: "When", value: s.when }] : []),
    ...(s.facts ?? []),
  ];
  // a full case study: every milestone in order, under its own heading
  if (page.story)
    return (
      <>
        <SectionNav items={page.story.map((m) => ({ id: m.id, label: m.nav ?? NAV[m.kicker] ?? m.kicker }))} />
        <PanelBody
          blocks={[
            ...page.story.flatMap((m) => [{ kind: "section" as const, kicker: m.kicker, title: m.title, id: m.id, bare: m.bare }, ...m.blocks]),
            ...(s.links.length ? [{ kind: "links" as const, items: s.links }] : []),
          ]}
        />
      </>
    );
  return (
    <PanelBody
      blocks={[
        ...(facts.length ? [{ kind: "facts" as const, items: facts }] : []),
        { kind: "lead" as const, text: s.text },
        ...(s.image ? [{ kind: "media" as const, items: [{ ...s.image, wide: true }] }] : []),
        ...(s.more ?? []).map((text) => ({ kind: "text" as const, text })),
        { kind: "links" as const, items: s.links },
      ]}
    />
  );
}

/** Short jump-bar names for the section kickers the case studies share. */
const NAV: Record<string, string> = {
  "Project Overview": "Overview",
  "Background & Context": "Context",
  "Brief & Research": "Brief",
  "Brief, Research & Insight": "Research",
  "Problem & Research": "Problem",
  "Research & Insight": "Research",
  "Research & Insights": "Research",
  "Product Strategy & Decisions": "Decisions",
  "Execution & Collaboration": "Execution",
  "Execution & Iteration": "Execution",
  "Flows & Interaction Design": "Flows",
  "Prototype & Testing": "Testing",
  "Final Product & Outcome": "Outcome",
  "Final Product": "Outcome",
  "Who Plays": "Who Plays",
  "Game Design": "How It Plays",
};

/** A jump bar over a long case study: one button per section, the one being read marked. Sticks to the top of the sheet. */
function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const sheet = nav.current?.closest<HTMLElement>(".panel-sheet");
    if (!sheet) return;
    const onScroll = () => {
      const edge = sheet.getBoundingClientRect().top + (nav.current?.offsetHeight ?? 0) + 24;
      let id = items[0]?.id;
      for (const it of items) {
        const el = sheet.querySelector(`#section-${it.id}`);
        if (el && el.getBoundingClientRect().top <= edge) id = it.id;
      }
      setActive(id);
    };
    sheet.addEventListener("scroll", onScroll, { passive: true });
    return () => sheet.removeEventListener("scroll", onScroll);
  }, [items]);
  const jump = (id: string) => {
    const el = nav.current?.closest(".panel-sheet")?.querySelector(`#section-${id}`);
    if (!el) return;
    // an instant jump, aligned again once the sections it lands among have been laid out: blocks off screen skip
    // layout (content-visibility) and are measured only as they come near, which can move the target
    const align = () => el.scrollIntoView({ block: "start" });
    align();
    requestAnimationFrame(() => requestAnimationFrame(align));
    window.setTimeout(align, 150);
    setActive(id);
  };
  return (
    <nav ref={nav} className="section-nav" aria-label="Sections">
      {items.map((it) => (
        <button key={it.id} onClick={() => jump(it.id)} aria-current={active === it.id ? "true" : undefined}>
          {it.label}
        </button>
      ))}
    </nav>
  );
}

/** Without WebGL: the same book as a plain, readable table of contents. */
function Fallback() {
  return (
    <main className="book-fallback">
      <p className="panel-kicker">The Portfolio Book</p>
      <h1 className="panel-title">
        {bookOwner.name} · {bookOwner.role}
      </h1>
      <p>{bookOwner.tagline}</p>
      <p className="book-fallback-note">Your browser can&apos;t show the 3D book, so here is its table of contents.</p>
      <ol>
        {bookPages
          .slice(1)
          .filter((p) => !p.hidden)
          .map((p) => (
            <li key={p.id}>
              <strong>{p.title}</strong> — {p.blurb ?? p.subtitle}
              {p.summary?.links[0] && (
                <>
                  {" "}
                  · <a href={p.summary.links[0].href}>{p.summary.links[0].label}</a>
                </>
              )}
              {p.scene === "eoe" && (
                <>
                  {" "}
                  · <a href="/work/end-of-an-era">Full case study</a>
                </>
              )}
            </li>
          ))}
      </ol>
      <p>
        <Link href="/classic">Classic site</Link>
      </p>
    </main>
  );
}
