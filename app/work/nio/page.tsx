import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BackLink } from "@/components/case/back-link";
import { Reveal } from "@/components/case/reveal";
import { CreativeCTA } from "@/components/portfolio/creative-cta";
import { person } from "@/lib/content";
import { NIO_CASE, type NioSection, type NioStory } from "@/lib/nio-case";

export const metadata: Metadata = {
  title: `NIO: ${NIO_CASE.title} — ${person.name}`,
  description:
    "Brand Management Intern at NIO: stakeholder alignment, platform configuration, testing and launch readiness for ABOVE, NIO's internal brand assessment platform, plus overseas assessment operations.",
};

// The NIO case study as one page, in the black, minimal system of the other case studies. The content is shared with
// the book's NIO chapter (lib/nio-case.ts). The first screen answers what NIO and ABOVE are, the problem, and my role,
// beside the platform screen (blurred under the NDA); a sticky bar jumps between the six sections.
const ACCENT = "#8ac0ff";
const LABEL = "text-[12px] leading-[18px] text-white/45";
const BODY = "text-[16px] leading-[26px] text-white/65";

function Story({ s }: { s: NioStory }) {
  const rows: [string, ReactNode, boolean?][] = [
    ["Business problem", s.problem],
    ["My approach", s.approach, true],
    ["Why", s.why],
    [
      "Execution",
      <ul key="x" className="list-disc space-y-1.5 pl-5 marker:text-white/30">
        {s.execution.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>,
    ],
    ["Result", s.result],
  ];
  return (
    <dl className="border-t border-white/15">
      {rows.map(([label, value, key]) => (
        <div
          key={label}
          className={`grid gap-1 border-b border-white/15 py-4 md:grid-cols-[150px_1fr] md:gap-6 ${key ? "-mx-3 border-l-2 bg-white/[0.04] px-3" : ""}`}
          style={key ? { borderLeftColor: ACCENT } : undefined}
        >
          <dt className={LABEL} style={key ? { color: ACCENT } : undefined}>
            {label}
          </dt>
          <dd className={key ? "text-[16px] leading-[26px] text-white" : BODY}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Section({ s }: { s: NioSection }) {
  return (
    <section id={s.id} className="scroll-mt-16 border-t border-white/15 px-3 pt-10 md:pt-14">
      <div className="grid gap-8 md:grid-cols-[1fr_2fr] md:gap-10">
        <Reveal>
          <p className="text-[12px]" style={{ color: ACCENT }}>
            {s.kicker}
          </p>
          <h2 className="mt-2 max-w-[360px] text-[22px] leading-[28px] text-white md:text-[26px] md:leading-[32px]">{s.title}</h2>
        </Reveal>
        <Reveal className="flex max-w-[760px] flex-col gap-6">
          {s.lead && <p className="text-[19px] leading-[28px] text-white">{s.lead}</p>}
          {s.text?.map((t) => (
            <p key={t} className={BODY}>
              {t}
            </p>
          ))}
          {s.list && (
            <div>
              {s.listHeading && <p className={`${LABEL} mb-2`}>{s.listHeading}</p>}
              <ul className="border-t border-white/15">
                {s.list.map((it) => (
                  <li key={it.title} className="grid gap-1 border-b border-white/15 py-3 md:grid-cols-[minmax(0,240px)_1fr] md:gap-6">
                    <span className="text-[15px] text-white">{it.title}</span>
                    {it.text && <span className="text-[15px] leading-[24px] text-white/60">{it.text}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {s.aside && (
            <div className="rounded-[10px] border border-white/15 p-4">
              <p className={`${LABEL} mb-2`}>{s.aside.heading}</p>
              <ul className={`${BODY} list-disc space-y-1.5 pl-5 marker:text-white/30`}>
                {s.aside.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
          {s.story && <Story s={s.story} />}
          {s.media?.map((m) => (
            <figure key={m.src} className="rounded-[14px] bg-[#1c1c1c] p-2.5 md:p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.src} alt={m.alt} loading="lazy" className="block h-auto w-full rounded-[8px]" />
              {m.caption && <figcaption className={`${LABEL} mt-2`}>{m.caption}</figcaption>}
            </figure>
          ))}
          {s.note && <p className={LABEL}>{s.note}</p>}
        </Reveal>
      </div>
    </section>
  );
}

export default function NioPage() {
  return (
    <div id="top" className="min-h-screen bg-black text-white antialiased">
      {/* FIRST SCREEN: what NIO and ABOVE are, the problem and my role, beside the platform screen */}
      <section className="p-2 md:p-3">
        <div className="relative grid overflow-hidden rounded-[14px] bg-black [background-image:linear-gradient(rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:56px_56px] md:min-h-[calc(100vh-24px)] md:grid-cols-[1fr_1.15fr]">
          <BackLink href="/?open#nio" className="absolute left-4 top-4 z-10 rounded-[6px] bg-white/10 px-2.5 py-1.5 text-[11px] text-white/80 backdrop-blur-sm transition-colors hover:text-white">
            <span>←</span> Work
          </BackLink>
          <div className="flex flex-col justify-center gap-6 p-5 pt-16 md:p-10 md:pt-20">
            <Reveal>
              <p className="text-[12px]" style={{ color: ACCENT }}>
                {NIO_CASE.company} · {NIO_CASE.role} · {NIO_CASE.when}
              </p>
              <h1 className="mt-3 max-w-[560px] text-[30px] leading-[36px] text-white md:text-[40px] md:leading-[46px]">{NIO_CASE.title}</h1>
              <p className="mt-5 max-w-[560px] text-[17px] leading-[27px] text-white/70">{NIO_CASE.lead}</p>
            </Reveal>
            <Reveal>
              <dl className="grid max-w-[560px] gap-x-8 gap-y-4 border-t border-white/15 pt-5 sm:grid-cols-2">
                {NIO_CASE.facts.map((f) => (
                  <div key={f.label}>
                    <dt className={LABEL}>{f.label}</dt>
                    <dd className="mt-0.5 text-[14px] leading-[21px] text-white/85">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
          <div className="flex items-center p-3 md:p-6">
            <figure className="w-full rounded-[14px] bg-[#1c1c1c] p-2.5 md:p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={NIO_CASE.hero.src} alt={NIO_CASE.hero.alt} width={1600} height={1000} className="block h-auto w-full rounded-[8px]" />
              <figcaption className={`${LABEL} mt-2`}>Under a non-disclosure agreement: platform screens are shown blurred.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* section bar: sticks while reading */}
      <nav aria-label="Sections" className="sticky top-0 z-20 mt-6 border-b border-white/10 bg-black/85 backdrop-blur-md">
        <div className="flex gap-1 overflow-x-auto px-3 py-2.5 text-[12px] [scrollbar-width:none]">
          {NIO_CASE.sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="shrink-0 rounded-full px-3 py-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white">
              {s.nav}
            </a>
          ))}
        </div>
      </nav>

      <div className="flex flex-col gap-20 pt-12 md:gap-28 md:pt-16">
        {NIO_CASE.sections.map((s) => (
          <Section key={s.id} s={s} />
        ))}
      </div>

      <div className="mt-36 md:mt-52">
        <CreativeCTA hrefBase="/" dark />
      </div>
    </div>
  );
}
