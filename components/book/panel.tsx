"use client";

// Renders a panel's content blocks as paper: photographs and recordings taped to the sheet (click to enlarge),
// decisions as folded cards, steps as an index. Missing material is never invented and never shown to visitors:
// `todo` blocks and empty fields only appear in draft mode (/?draft), for the owner's review.

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import type { Block, Hero, Media } from "@/lib/book-content";
import MEDIA_SIZES from "@/lib/media-sizes.json";

/** Draft mode shows the content gaps; the public page leaves them out. */
export const DraftContext = createContext(false);
/** Opens a photo or recording in the large viewer. */
export const ZoomContext = createContext<(m: Media) => void>(() => {});

const motionQuery = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const q = window.matchMedia(motionQuery);
      q.addEventListener("change", cb);
      return () => q.removeEventListener("change", cb);
    },
    () => window.matchMedia(motionQuery).matches,
    () => true,
  );
}

/**
 * The real media: a looping muted recording (poster first, still for reduced motion) or the image. A recording only
 * plays while it is on screen: a case study holds several, and decoding them all at once competed with the 3D book.
 */
export function MediaView({ m, controls = false, eager = false }: { m: Media; controls?: boolean; eager?: boolean }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      v.pause();
    };
  }, [reduced, m.video]);
  if (m.video)
    return (
      <video
        ref={ref}
        src={m.start ? `${m.video}#t=${m.start}` : m.video}
        poster={m.src}
        muted
        loop
        playsInline
        controls={controls || reduced}
        preload="metadata"
        aria-label={m.alt}
      />
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={m.src} alt={m.alt} loading={eager ? "eager" : "lazy"} decoding="async" />;
}

/* ------------------------------------------------------------------ media sizing ---------------------------------- */
// Every frame is sized from the picture's own pixel size (lib/media-sizes.json, written by tools/media_sizes.py), so it
// fits the picture exactly and nothing shifts while it loads. One rule per kind of picture, the same in every chapter:
//   phone  a phone screen: always the same width, in a row that scrolls sideways when it overflows
//   page   a full-page website capture: a fixed-width window onto the page, scrolled inside
//   web    a website screen or a recording: the sheet's full width (half each, two to a row)
//   photo  a photograph, render or sketch: a row of equal height, natural widths
//   doc    a document page: the sheet's full width
export type Shape = "phone" | "page" | "web" | "photo" | "doc";
const SIZES = MEDIA_SIZES as unknown as Record<string, [number, number]>;
export function sizeOf(m: Media): [number, number] | undefined {
  return (m.video && SIZES[m.video]) || SIZES[m.src];
}
export function shapeOf(m: Media): Shape {
  if (m.shape) return m.shape;
  if (m.video) return "web";
  const s = sizeOf(m);
  if (!s) return "web";
  const r = s[1] / s[0];
  if (r >= 1.9 && r <= 2.4) return "phone";
  if (r > 2.4) return "page";
  return "web";
}
const ratioOf = (m: Media) => {
  const s = sizeOf(m);
  return s ? s[0] / s[1] : 16 / 10;
};

/** One picture in its frame (drawn on the picture itself), with its caption. Click to enlarge. */
function Photo({ m, shape, ar: forced }: { m: Media; shape: Shape; ar?: number }) {
  const zoom = useContext(ZoomContext);
  const ar = forced ?? ratioOf(m);
  return (
    <figure className="media-item" data-shape={shape} data-small={m.small || undefined} style={{ "--ar": ar } as CSSProperties}>
      <button className="media-zoom" onClick={() => zoom(m)} aria-label={`Enlarge: ${m.alt}`}>
        <span className="media-frame">
          <MediaView m={m} />
        </span>
        <span className="paper-photo-hint" aria-hidden>
          Enlarge ⤢
        </span>
      </button>
      {(m.caption || m.tag) && (
        <figcaption>
          {m.tag && <span className="media-tag">{m.tag}</span>}
          {m.caption}
        </figcaption>
      )}
    </figure>
  );
}

/** A group of pictures laid out by kind; runs of different kinds are laid out one after another. */
export function MediaGroup({ items }: { items: Media[] }) {
  const runs: { shape: Shape; items: Media[] }[] = [];
  for (const m of items) {
    const shape = shapeOf(m);
    const last = runs[runs.length - 1];
    if (last && last.shape === shape) last.items.push(m);
    else runs.push({ shape, items: [m] });
  }
  return (
    <>
      {runs.map((r, k) => (
        <div key={k} className="media-group" data-shape={r.shape} data-n={r.items.length} style={{ "--n": r.items.length } as CSSProperties}>
          {r.items.map((m) => (
            // phones and photos in one row share one frame: the first item's proportions, the rest cropped to fit
            <Photo key={m.src + (m.video ?? "")} m={m} shape={r.shape} ar={r.shape === "phone" || r.shape === "photo" ? ratioOf(r.items[0]) : undefined} />
          ))}
        </div>
      ))}
    </>
  );
}

/** The chapter's opening: logo, title and the facts on the left; the project's own cover on the right, unframed. */
export function ChapterHero({ hero, kicker, title }: { hero: Hero; kicker: string; title: string }) {
  const zoom = useContext(ZoomContext);
  const slides = [hero.media, ...(hero.more ?? [])];
  const [at, setAt] = useState(0);
  const step = (d: number) => setAt((a) => (a + d + slides.length) % slides.length);
  const s = sizeOf(hero.media);
  // a landscape cover (a recording, a render) gets the wider share of the row, so it reads at a useful size
  const wide = !hero.frame && !!s && s[0] / s[1] > 1.25;
  const facts = hero.facts && (
    <dl className="chapter-hero-facts" data-below={hero.factsBelow || undefined}>
      {hero.facts.map((f) => (
        <div key={f.label}>
          <dt>{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
  return (
    <header className="chapter-hero" data-wide={wide || undefined}>
      <div className="chapter-hero-text">
        {hero.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="chapter-hero-logo" data-ink={hero.logo.ink} src={hero.logo.src} alt={hero.logo.alt} style={{ height: hero.logo.h ?? 28 }} />
        )}
        <p className="panel-kicker">{kicker}</p>
        <h2 className="chapter-hero-title">{title}</h2>
        {hero.line && <p className="chapter-hero-line">{hero.line}</p>}
        {!hero.factsBelow && facts}
      </div>
      <figure
        className="chapter-hero-figure"
        data-frame={hero.frame}
        data-scaled={hero.scale ? true : undefined}
        style={{ "--ar": s ? s[0] / s[1] : 4 / 3, "--pos": hero.pos ?? "50% 50%", "--hero-scale": hero.scale ?? 1 } as CSSProperties}
      >
        <button className="chapter-hero-media" onClick={() => zoom(slides[at])} aria-label={`Enlarge: ${slides[at].alt}`}>
          {slides.map((m, k) => (
            <span key={m.src} className="chapter-hero-slide" data-on={k === at} aria-hidden={k !== at}>
              <MediaView m={m} eager={k === 0} />
            </span>
          ))}
        </button>
        {slides.length > 1 && (
          <figcaption className="chapter-hero-pager">
            <button onClick={() => step(-1)} aria-label="Previous picture">
              ‹
            </button>
            <span>{slides[at].caption ?? `${at + 1} / ${slides.length}`}</span>
            <button onClick={() => step(1)} aria-label="Next picture">
              ›
            </button>
          </figcaption>
        )}
      </figure>
      {hero.factsBelow && facts}
    </header>
  );
}

/**
 * A swipeable row of screens. Every frame fits its screen (no letterboxing); phone screens share one height so a row
 * reads evenly. Arrows step one view at a time; the counter follows the scroll.
 */
function Gallery({ b }: { b: Extract<Block, { kind: "gallery" }> }) {
  if (b.device === "mobile")
    return (
      <section className="gallery" data-device="mobile">
        {(b.title || b.note) && (
          <header className="gallery-head">
            <div>
              {b.title && <h4 className="panel-subhead">{b.title}</h4>}
              {b.note && <p>{b.note}</p>}
            </div>
          </header>
        )}
        <MediaGroup items={b.items.map((m) => ({ ...m, shape: "phone" as const }))} />
      </section>
    );
  return <Slides b={b} />;
}

/** Screens or document pages, one to a view, at the sheet's full width. */
function Slides({ b }: { b: Extract<Block, { kind: "gallery" }> }) {
  const zoom = useContext(ZoomContext);
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [ends, setEnds] = useState<[boolean, boolean]>([true, b.items.length < 2]);
  const one = b.device !== "mobile";
  const sync = useCallback(() => {
    const t = track.current;
    if (!t) return;
    const kids = [...t.children] as HTMLElement[];
    // the slide whose left edge is nearest the track's
    let k = 0;
    kids.forEach((c, j) => {
      if (Math.abs(c.offsetLeft - kids[0].offsetLeft - t.scrollLeft) < Math.abs(kids[k].offsetLeft - kids[0].offsetLeft - t.scrollLeft)) k = j;
    });
    const end = t.scrollLeft + t.clientWidth >= t.scrollWidth - 2;
    if (end && !one) k = kids.length - 1;
    setAt(k);
    setEnds([t.scrollLeft <= 2, end]);
    // one screen to a view: the row is as tall as the screen in view, so a short screen leaves no gap under it
    if (one && kids[k]) t.style.height = `${kids[k].offsetHeight + 18}px`;
  }, [one]);
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    const ro = new ResizeObserver(() => sync());
    for (const c of t.children) ro.observe(c);
    return () => ro.disconnect();
  }, [sync]);
  const step = (d: number) => {
    const t = track.current;
    if (!t) return;
    const kids = [...t.children] as HTMLElement[];
    const target = kids[Math.min(kids.length - 1, Math.max(0, at + d))];
    if (target) t.scrollTo({ left: target.offsetLeft - kids[0].offsetLeft, behavior: "smooth" });
  };
  return (
    <section className="gallery" data-device={b.device}>
      {(b.title || b.items.length > 1) && (
        <header className="gallery-head">
          <div>
            {b.title && <h4 className="panel-subhead">{b.title}</h4>}
            {b.note && <p>{b.note}</p>}
          </div>
          {b.items.length > 1 && (
            <div className="gallery-ctrl">
              <span aria-live="polite">
                {at + 1} / {b.items.length}
              </span>
              <button className="paper-btn paper-btn-sm" onClick={() => step(-1)} disabled={ends[0]} aria-label="Previous screen">
                ‹
              </button>
              <button className="paper-btn paper-btn-sm" onClick={() => step(1)} disabled={ends[1]} aria-label="Next screen">
                ›
              </button>
            </div>
          )}
        </header>
      )}
      <div className="gallery-track" ref={track} onScroll={sync} tabIndex={0} aria-label={b.title ?? "Screens"}>
        {b.items.map((m) => (
          <figure key={m.src + (m.video ?? "")} className="gallery-slide" style={{ "--ar": ratioOf(m) } as CSSProperties}>
            <button className="gallery-frame media-zoom" onClick={() => zoom(m)} aria-label={`Enlarge: ${m.alt}`}>
              <MediaView m={m} />
              <span className="paper-photo-hint" aria-hidden>
                Enlarge ⤢
              </span>
            </button>
            {(m.caption || m.tag) && (
              <figcaption>
                {m.tag && <span className="media-tag">{m.tag}</span>}
                {m.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}

/** One workflow step: the problem and the decision first, then the screens that show it. */
function StepCase({ b }: { b: Extract<Block, { kind: "stepcase" }> }) {
  return (
    <section className="stepcase">
      <header>
        <span className="stepcase-n">{b.n}</span>
        <h4>{b.title}</h4>
      </header>
      <dl className="pm-story">
        <div>
          <dt>Problem</dt>
          <dd>{b.problem}</dd>
        </div>
        <div data-key>
          <dt>Decision</dt>
          <dd>{b.decision}</dd>
        </div>
        {b.why && (
          <div>
            <dt>Why</dt>
            <dd>{b.why}</dd>
          </div>
        )}
        {b.how && (
          <div>
            <dt>How it works</dt>
            <dd>
              <ul>
                {b.how.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>
      <MediaGroup items={b.media} />
    </section>
  );
}

/** Large viewer for a photo or recording, over everything. */
export function Lightbox({ m, onClose }: { m: Media; onClose: () => void }) {
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={m.alt} onClick={onClose}>
      <figure onClick={(e) => e.stopPropagation()}>
        <MediaView m={m} controls />
        {(m.caption || m.alt) && <figcaption>{m.caption ?? m.alt}</figcaption>}
      </figure>
      <button className="lightbox-close paper-btn paper-btn-sm" onClick={onClose} aria-label="Close (Esc)">
        Close ×
      </button>
    </div>
  );
}

function Decision({ b, i }: { b: Extract<Block, { kind: "decision" }>; i: number }) {
  const [open, setOpen] = useState(true);
  const draft = useContext(DraftContext);
  return (
    <section className="fold-card" data-open={open}>
      <button className="fold-card-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="fold-card-n">Decision {i + 1}</span>
        <span className="fold-card-title">{b.title}</span>
        <span className="fold-card-chev" aria-hidden>
          {open ? "–" : "+"}
        </span>
      </button>
      {open && (
        <div className="fold-card-body">
          <dl>
            <dt>Decision</dt>
            <dd>{b.decision}</dd>
            {b.why && (
              <>
                <dt>Why</dt>
                <dd>{b.why}</dd>
              </>
            )}
            {(b.alternatives || draft) && (
              <>
                <dt>Alternatives</dt>
                <dd>{b.alternatives ?? <span className="todo-inline">To add</span>}</dd>
              </>
            )}
            {(b.tradeoff || draft) && (
              <>
                <dt>Trade-off</dt>
                <dd>{b.tradeoff ?? <span className="todo-inline">To add</span>}</dd>
              </>
            )}
          </dl>
          {b.media && <MediaGroup items={b.media} />}
        </div>
      )}
    </section>
  );
}

/** Small line icons for the contact cards (drawn here, no icon font). */
const CONTACT_ICONS: Record<"email" | "linkedin" | "github", ReactNode> = {
  email: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5.5" width="18" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.8 6.6 12 13l8.2-6.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="currentColor" />
      <rect x="6.4" y="10" width="2.6" height="7.6" fill="#fff" />
      <circle cx="7.7" cy="6.9" r="1.55" fill="#fff" />
      <path d="M11.2 10h2.5v1.1c.5-.8 1.5-1.35 2.7-1.35 2 0 3.1 1.25 3.1 3.6v4.25h-2.6v-3.8c0-1.15-.45-1.8-1.4-1.8-1 0-1.7.7-1.7 1.9v3.7h-2.6Z" fill="#fff" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2.2a9.8 9.8 0 0 0-3.1 19.1c.5.1.67-.21.67-.47v-1.7c-2.73.6-3.3-1.3-3.3-1.3-.45-1.14-1.1-1.44-1.1-1.44-.9-.61.07-.6.07-.6 1 .07 1.52 1.02 1.52 1.02.88 1.52 2.32 1.08 2.88.83.09-.64.35-1.08.63-1.33-2.18-.25-4.47-1.09-4.47-4.86 0-1.07.38-1.95 1.01-2.64-.1-.25-.44-1.25.1-2.6 0 0 .82-.27 2.7 1a9.3 9.3 0 0 1 4.9 0c1.87-1.27 2.7-1 2.7-1 .53 1.35.2 2.35.1 2.6.63.69 1 1.57 1 2.64 0 3.78-2.3 4.6-4.48 4.85.36.31.67.92.67 1.85v2.75c0 .26.18.58.68.47A9.8 9.8 0 0 0 12 2.2Z"
      />
    </svg>
  ),
};

/** A little paper envelope with a heart seal, for the contact panel. */
function Envelope() {
  return (
    <svg className="contact-envelope" viewBox="0 0 120 84" aria-hidden="true">
      <rect x="6" y="14" width="108" height="64" rx="4" fill="#F3EBDD" stroke="rgba(74,54,38,0.55)" />
      <path d="M8 18 60 54l52-36" fill="#EAE0CE" stroke="rgba(74,54,38,0.55)" strokeLinejoin="round" />
      <path d="M8 76 46 46M112 76 74 46" fill="none" stroke="rgba(74,54,38,0.35)" />
      <path d="M60 60c-5-4-9-6.5-9-10.5a4.6 4.6 0 0 1 9-1.4 4.6 4.6 0 0 1 9 1.4c0 4-4 6.5-9 10.5Z" fill="#BD8065" />
      <path d="M86 6l4 6M96 10l-6 3M100 2l-3 7" stroke="#BD8065" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * An even grid for n cards: no ragged last row and no empty cell. Three columns when n divides by three (six cards are
 * 3 × 2), two when it divides by two, and otherwise the last card widens to close the row. On a narrow sheet the grid
 * drops to two columns, then one (see `.even-grid` in book.css); the spans are worked out for each width.
 */
function evenGrid(n: number) {
  const fit = (max: number) => {
    const c = n <= max ? n : n % max === 0 ? max : max === 3 && n % 2 === 0 ? 2 : max;
    return { c, span: n % c ? c - (n % c) + 1 : 1 };
  };
  const w = fit(3);
  const m = fit(2);
  return { "--c": w.c, "--last": w.span, "--c2": m.c, "--last2": m.span } as CSSProperties;
}

export function PanelBody({ blocks }: { blocks: Block[] }) {
  const draft = useContext(DraftContext);
  let decisionN = 0;
  return (
    <div className="panel-body">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "lead":
            return (
              <p key={i} className="panel-lead">
                {b.text}
              </p>
            );
          case "text":
            return <p key={i}>{b.text}</p>;
          case "facts":
            return (
              <dl key={i} className="panel-facts even-grid" style={evenGrid(b.items.length)}>
                {b.items.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            );
          case "cards":
            return (
              <div key={i} className="info-cards even-grid" style={evenGrid(b.items.length)}>
                {b.items.map((c) => (
                  <section key={c.label} className="info-card">
                    <span className="info-card-label">{c.label}</span>
                    <h3>{c.title}</h3>
                    <p>{c.text}</p>
                  </section>
                ))}
              </div>
            );
          case "compare":
            return (
              <div key={i} className="compare">
                <div className="compare-heads">
                  {b.columns.map((c, j) => (
                    <section key={c.label} className="compare-side" data-side={j ? "b" : "a"}>
                      <span className="compare-label">{c.label}</span>
                      <h3>{c.title}</h3>
                      <p>{c.text}</p>
                      {c.media && <MediaGroup items={[c.media]} />}
                    </section>
                  ))}
                </div>
                <dl className="compare-rows">
                  {b.rows.map((r) => (
                    <div key={r.label}>
                      <dt>{r.label}</dt>
                      <dd data-side="a">
                        <span className="compare-tag">{b.columns[0].label}</span>
                        {r.a}
                      </dd>
                      <dd data-side="b">
                        <span className="compare-tag">{b.columns[1].label}</span>
                        {r.b}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="compare-shared">{b.shared}</p>
              </div>
            );
          case "decision":
            return <Decision key={i} b={b} i={decisionN++} />;
          case "steps":
            return (
              <ol key={i} className="panel-steps">
                {b.items.map((s) => (
                  <li key={s.n}>
                    <span className="panel-steps-n">{s.n}</span>
                    <div>
                      <strong>{s.title}</strong>
                      <p>{s.text}</p>
                      {s.media && <MediaGroup items={[s.media]} />}
                    </div>
                  </li>
                ))}
              </ol>
            );
          case "gallery":
            return <Gallery key={i} b={b} />;
          case "stepcase":
            return <StepCase key={i} b={b} />;
          case "media":
            return (
              <div key={i} className="media-block">
                <MediaGroup items={b.items} />
              </div>
            );
          case "list":
            return (
              <ul key={i} className="panel-list">
                {b.items.map((it) => (
                  <li key={it.title + (it.meta ?? "")}>
                    <strong>{it.title}</strong>
                    {it.text && <span>{it.text}</span>}
                    {it.meta && <em>{it.meta}</em>}
                  </li>
                ))}
              </ul>
            );
          case "feature":
            return (
              <div key={i} className="feature-cards">
                {b.items.map((f) => (
                  <section key={f.feature} className="feature-card">
                    <h3>
                      <span>Feature</span>
                      {f.feature}
                    </h3>
                    <dl>
                      {(
                        [
                          ["Problem", f.problem],
                          ["Decision", f.decision],
                          ["Solution", f.solution],
                          ["Value", f.value],
                        ] as const
                      )
                        .filter(([, v]) => v || draft)
                        .map(([label, v]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>{v ?? <span className="todo-inline">To add</span>}</dd>
                          </div>
                        ))}
                    </dl>
                    {f.media && <MediaGroup items={[f.media]} />}
                  </section>
                ))}
              </div>
            );
          case "section":
            if (b.bare) return <span key={i} className="panel-section-anchor" id={b.id ? `section-${b.id}` : undefined} aria-hidden />;
            return (
              <header key={i} className="panel-section" id={b.id ? `section-${b.id}` : undefined}>
                <span>{b.kicker}</span>
                <h3>{b.title}</h3>
              </header>
            );
          case "subhead":
            return (
              <h4 key={i} className="panel-subhead">
                {b.text}
              </h4>
            );
          case "palette":
            return (
              <section key={i} className="panel-palette" aria-label={b.heading}>
                <h4 className="panel-subhead">{b.heading}</h4>
                <div className="palette-swatches">
                  {b.colors.map((c) => (
                    <figure key={c.hex}>
                      <span className="palette-chip" style={{ background: c.hex }} role="img" aria-label={c.name ? `${c.name} ${c.hex}` : c.hex} />
                      <figcaption>{c.hex}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            );
          case "bullets":
            return (
              <section key={i} className="panel-bullets">
                {b.heading && <h4 className="panel-subhead">{b.heading}</h4>}
                <ul>
                  {b.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
            );
          case "pm":
            return (
              <dl key={i} className="pm-story">
                <div>
                  <dt>Business problem</dt>
                  <dd>{b.problem}</dd>
                </div>
                <div data-key>
                  <dt>My approach</dt>
                  <dd>{b.approach}</dd>
                </div>
                <div>
                  <dt>Why</dt>
                  <dd>{b.why}</dd>
                </div>
                <div>
                  <dt>Execution</dt>
                  <dd>
                    <ul>
                      {b.execution.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt>Result</dt>
                  <dd>{b.result}</dd>
                </div>
              </dl>
            );
          case "todo":
            if (!draft) return null;
            return (
              <p key={i} className="panel-todo">
                <span>To add</span> {b.text}
              </p>
            );
          case "profile":
            return (
              <div key={i} className="profile">
                <div className="profile-top">
                  <figure className="profile-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.photo.src} alt={b.photo.alt} width={1080} height={1440} decoding="async" />
                  </figure>
                  <div className="profile-intro">
                    <h3 className="profile-greeting">{b.greeting}</h3>
                    {b.paragraphs.map((t) => (
                      <p key={t}>{t}</p>
                    ))}
                    <p className="profile-signoff">{b.signoff}</p>
                  </div>
                </div>
                <div className="profile-cards">
                  <section className="profile-card">
                    <span className="profile-card-kicker">Education</span>
                    <strong>{b.education.school}</strong>
                    <span>{b.education.degree}</span>
                    <span>{b.education.detail}</span>
                    <em>{b.education.graduation}</em>
                  </section>
                  <section className="profile-card">
                    <span className="profile-card-kicker">Professional focus</span>
                    <ul className="profile-focus">
                      {b.focus.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            );
          case "contact":
            return (
              <div key={i} className="contact">
                <div className="contact-head">
                  <Envelope />
                  <p>{b.text}</p>
                </div>
                <ul className="contact-cards">
                  {b.items.map((c) => (
                    <li key={c.kind}>
                      <a
                        href={c.href}
                        className="contact-card"
                        data-kind={c.kind}
                        {...(c.kind === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                      >
                        <span className="contact-icon">{CONTACT_ICONS[c.kind]}</span>
                        <span className="contact-text">
                          <strong>{c.label}</strong>
                          <span>{c.value}</span>
                        </span>
                        <span className="contact-go" aria-hidden="true">
                          {c.kind === "email" ? "→" : "↗"}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          case "links":
            return (
              <div key={i} className="panel-links">
                {b.items.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className="paper-btn paper-btn-sm"
                    {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    {...(l.href.endsWith(".pdf") ? { download: true } : {})}
                  >
                    {l.label} {l.external ? "↗" : "→"}
                  </a>
                ))}
              </div>
            );
        }
      })}
    </div>
  );
}
