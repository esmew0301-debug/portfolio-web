"use client";

// The Portfolio Book: a closed book on a table that opens into a pop-up paper world, one spread per project.
// This component owns the state (phase, page, selected landmark, chapter) and the HTML layer: the cover call to
// action, the name tag, page chips, landmark labels and the reading panel. The 3D scene is loaded on demand.

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CHAPTERS, bookOwner, bookPages, type BookPage, type ChapterId, type Panel } from "@/lib/book-content";
import type { Phase } from "./scene/book-scene";
import { FONTS } from "./scene/paper";
import { PanelBody } from "./panel";

const BookScene = dynamic(() => import("./scene/book-scene"), { ssr: false });

const pad = (n: number) => String(n).padStart(2, "0");

/** Landmark labels for a page: id → short label. */
function markersFor(page: BookPage): { id: string; label: string; n?: number }[] {
  if (page.scene === "hub") return page.panels.map((p) => ({ id: p.id, label: p.title }));
  if (page.scene === "draft") return [{ id: "summary", label: "Read the summary" }];
  return CHAPTERS.map((c, i) => ({ id: c.id, label: c.title, n: i + 1 }));
}

export function BookExperience({ serif }: { serif: string }) {
  const pages = bookPages;
  const [ready, setReady] = useState<"wait" | "ok" | "nogl">("wait");
  const [phase, setPhase] = useState<Phase>("closed");
  const [page, setPage] = useState(0);
  const [shown, setShown] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  const markers = useRef(new Map<string, HTMLElement>());
  const swipe = useRef<{ x: number; y: number } | null>(null);

  // fonts first (the prints use them), then WebGL check, deep link and returning visitors
  useEffect(() => {
    FONTS.serif = `${serif}, "Iowan Old Style", Palatino, Georgia, serif`;
    // Browser-only state (reduced motion, deep link, returning visitor) can only be read after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const hash = decodeURIComponent(location.hash.slice(1));
    const deep = pages.findIndex((p) => p.id === hash);
    if (deep > 0) {
      setPage(deep);
      setShown(deep);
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
      .then(() => setReady(gl ? "ok" : "nogl"));
  }, [pages, serif]);

  const current = pages[shown];
  const turning = page !== shown;
  const isOpen = phase === "open";

  const go = useCallback(
    (i: number) => {
      if (i < 0 || i >= pages.length) return;
      setSelected(null);
      setPage(i);
    },
    [pages.length],
  );

  const onSettled = useCallback(
    (i: number) => {
      setShown(i);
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

  const onSelect = useCallback((id: string) => setSelected(id), []);

  // keyboard: arrows turn pages, Escape closes the panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /input|textarea/i.test(e.target.tagName)) return;
      if (phase === "closed" && (e.key === "Enter" || e.key === " ") && document.activeElement === document.body) {
        e.preventDefault();
        setPhase(reduced ? "open" : "opening");
        return;
      }
      if (!isOpen) return;
      if (e.key === "ArrowRight") go(page + 1);
      else if (e.key === "ArrowLeft") go(page - 1);
      else if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, isOpen, page, phase, reduced]);

  const marks = useMemo(() => markersFor(current), [current]);
  const chapterIndex = CHAPTERS.findIndex((c) => c.id === selected);

  const panel: Panel | null = useMemo(() => {
    if (!selected || turning) return null;
    if (current.scene === "draft" && current.summary) {
      return { id: "summary", kicker: current.summary.role ?? "Project", title: current.title, blocks: [] };
    }
    return current.panels.find((p) => p.id === selected) ?? null;
  }, [current, selected, turning]);

  if (ready === "nogl") return <Fallback />;

  return (
    <div
      className="book-root"
      onTouchStart={(e) => (swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        const s = swipe.current;
        swipe.current = null;
        if (!s || !isOpen || selected) return;
        const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(page + (dx < 0 ? 1 : -1));
      }}
    >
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
          />
        )}
      </div>

      {ready === "wait" && <div className="book-loading">Unfolding the pages…</div>}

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
                <span className="hide-sm"> · UC San Diego CogSci (HCI)</span>
              </span>
            </div>
            <div className="paper-tag paper-tag-page" aria-live="polite">
              <span className="paper-tag-folio">
                {pad(page + 1)} / {pad(pages.length)}
              </span>
              <span className="paper-tag-title">{pages[page].chip}</span>
              <span className="paper-tag-sub">
                {chapterIndex >= 0 && !turning ? `Chapter ${chapterIndex + 1} of 6 · ${CHAPTERS[chapterIndex].kicker}` : pages[page].subtitle}
              </span>
            </div>
          </div>

          <nav className="book-top-links" aria-label="Elsewhere">
            <a href="/files/Sihan-Wang-Resume.pdf" className="paper-btn paper-btn-sm" download>
              Resume
            </a>
            <Link href="/" className="paper-btn paper-btn-sm">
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
                  onClick={() => setSelected(m.id)}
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

          {/* page chips */}
          <nav className="book-chips" aria-label="Pages">
            <button className="chip-arrow" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page">
              ‹
            </button>
            <div className="chip-row">
              {pages.map((p, i) => (
                <button key={p.id} className="chip" data-active={i === page} aria-current={i === page ? "page" : undefined} onClick={() => go(i)}>
                  {p.chip}
                </button>
              ))}
            </div>
            <button className="chip-arrow" onClick={() => go(page + 1)} disabled={page === pages.length - 1} aria-label="Next page">
              ›
            </button>
          </nav>

          {current.scene === "eoe" && !selected && !turning && (
            <button className="paper-btn book-start" onClick={() => setSelected("start")}>
              Start reading: Chapter 1 <span aria-hidden>→</span>
            </button>
          )}
        </>
      )}

      {/* ---- the reading panel ---- */}
      {panel && (
        <aside className="book-panel" aria-label={panel.title} key={`${current.id}-${panel.id}`}>
          {current.scene === "eoe" && (
            <div className="panel-tabs" role="tablist" aria-label="Chapters">
              {CHAPTERS.map((c, i) => (
                <button key={c.id} role="tab" aria-selected={selected === c.id} className="panel-tab" data-active={selected === c.id} onClick={() => setSelected(c.id)}>
                  <span>{i + 1}</span> {c.kicker}
                </button>
              ))}
            </div>
          )}
          <div className="panel-sheet">
            <button className="panel-close" onClick={() => setSelected(null)} aria-label="Close panel (Esc)">
              ×
            </button>
            <p className="panel-kicker">{panel.kicker}</p>
            <h2 className="panel-title">{panel.title}</h2>
            {current.scene === "draft" && current.summary ? (
              <DraftSummary page={current} />
            ) : (
              <PanelBody blocks={panel.blocks} />
            )}
            {current.scene === "hub" && panel.id === "projects" && (
              <ol className="panel-projects">
                {pages.slice(1).map((p, i) => (
                  <li key={p.id}>
                    <button onClick={() => go(i + 1)}>
                      <span className="panel-projects-n">{pad(i + 2)}</span>
                      <span>
                        <strong>{p.chip}</strong>
                        <em>{p.subtitle}</em>
                      </span>
                      <span aria-hidden>→</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
            {current.scene === "eoe" && chapterIndex >= 0 && (
              <div className="panel-pager">
                <button className="paper-btn paper-btn-sm" disabled={chapterIndex === 0} onClick={() => setSelected(CHAPTERS[chapterIndex - 1].id)}>
                  ← {chapterIndex > 0 ? CHAPTERS[chapterIndex - 1].kicker : ""}
                </button>
                <span>
                  {chapterIndex + 1} / {CHAPTERS.length}
                </span>
                <button
                  className="paper-btn paper-btn-sm"
                  disabled={chapterIndex === CHAPTERS.length - 1}
                  onClick={() => setSelected(CHAPTERS[chapterIndex + 1].id)}
                >
                  {chapterIndex < CHAPTERS.length - 1 ? CHAPTERS[chapterIndex + 1].kicker : ""} →
                </button>
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}

function DraftSummary({ page }: { page: BookPage }) {
  const s = page.summary!;
  return (
    <>
      <PanelBody
        blocks={[
          ...(s.when || s.role
            ? [{ kind: "facts" as const, items: [s.role ? { label: "Role", value: s.role } : null, s.when ? { label: "When", value: s.when } : null].filter((x): x is { label: string; value: string } => !!x) }]
            : []),
          { kind: "lead" as const, text: s.text },
          ...(s.image ? [{ kind: "media" as const, items: [{ ...s.image, wide: true }] }] : []),
          { kind: "todo" as const, text: "This page's pop-up scene and six-chapter story are still being made. The full case study is linked below." },
          { kind: "links" as const, items: s.links },
        ]}
      />
    </>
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
        {bookPages.slice(1).map((p) => (
          <li key={p.id}>
            <strong>{p.title}</strong> — {p.subtitle}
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
        <Link href="/">Classic site</Link>
      </p>
    </main>
  );
}

export type { ChapterId };
