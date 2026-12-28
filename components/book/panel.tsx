"use client";

// Renders a panel's content blocks as paper: photographs taped to the sheet, decisions as folded cards, steps as an
// index, and missing material as a visibly marked pencil note, never as invented copy.

import { useState } from "react";
import type { Block, Media } from "@/lib/book-content";

function Photo({ m, i }: { m: Media; i: number }) {
  return (
    <figure className="paper-photo" data-wide={m.wide} style={{ rotate: `${i % 2 ? 0.6 : -0.5}deg` }}>
      <span className="paper-tape" aria-hidden />
      <a href={m.src} target="_blank" rel="noopener noreferrer" title="Open full size">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.src} alt={m.alt} loading="lazy" />
      </a>
      {m.caption && <figcaption>{m.caption}</figcaption>}
    </figure>
  );
}

function Decision({ b, i }: { b: Extract<Block, { kind: "decision" }>; i: number }) {
  const [open, setOpen] = useState(i === 0);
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
            <dt>Alternatives</dt>
            <dd>{b.alternatives ?? <span className="todo-inline">To add</span>}</dd>
            <dt>Trade-off</dt>
            <dd>{b.tradeoff ?? <span className="todo-inline">To add</span>}</dd>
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
                      ).map(([label, v]) => (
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
          case "todo":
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
