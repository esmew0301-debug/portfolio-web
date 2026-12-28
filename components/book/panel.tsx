"use client";

// Renders a panel's content blocks as paper: photographs and recordings taped to the sheet (click to enlarge),
// decisions as folded cards, steps as an index. Missing material is never invented and never shown to visitors:
// `todo` blocks and empty fields only appear in draft mode (/book?draft), for the owner's review.

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Block, Media } from "@/lib/book-content";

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
export function MediaView({ m, controls = false }: { m: Media; controls?: boolean }) {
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
        src={m.video}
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
  return <img src={m.src} alt={m.alt} loading="lazy" decoding="async" />;
}

function Photo({ m, i }: { m: Media; i: number }) {
  const zoom = useContext(ZoomContext);
  return (
    <figure className="paper-photo" data-wide={m.wide} style={{ rotate: `${i % 2 ? 0.4 : -0.35}deg` }}>
      <span className="paper-tape" aria-hidden />
      <button className="paper-photo-zoom" onClick={() => zoom(m)} aria-label={`Enlarge: ${m.alt}`}>
        <MediaView m={m} />
        <span className="paper-photo-hint" aria-hidden>
          Enlarge ⤢
        </span>
      </button>
      {m.caption && <figcaption>{m.caption}</figcaption>}
    </figure>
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
  const [open, setOpen] = useState(i === 0);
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
          {b.media && (
            <div className="paper-photos">
              {b.media.map((m, j) => (
                <Photo key={m.src} m={m} i={j} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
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
              <dl key={i} className="panel-facts">
                {b.items.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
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
                      {s.media && <Photo m={s.media} i={Number(s.n)} />}
                    </div>
                  </li>
                ))}
              </ol>
            );
          case "media":
            return (
              <div key={i} className="paper-photos">
                {b.items.map((m, j) => (
                  <Photo key={m.src} m={m} i={j} />
                ))}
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
                {b.items.map((f, j) => (
                  <section key={f.feature} className="feature-card" style={{ rotate: `${j % 2 ? 0.35 : -0.3}deg` }}>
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
                    {f.media && <Photo m={f.media} i={j} />}
                  </section>
                ))}
              </div>
            );
          case "section":
            return (
              <header key={i} className="panel-section">
                <span>{b.kicker}</span>
                <h3>{b.title}</h3>
              </header>
            );
          case "todo":
            if (!draft) return null;
            return (
              <p key={i} className="panel-todo">
                <span>To add</span> {b.text}
              </p>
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
