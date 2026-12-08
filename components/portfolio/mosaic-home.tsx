"use client";

import { useEffect, useRef, useState } from "react";
import { experience, interactiveProjects, person, playgroundProjects, selectedWork, webDesign } from "@/lib/content";
import { ArrowUpRight } from "lucide-react";
import { CreativeCTA } from "./creative-cta";

// Homepage after zegzulka.com, on black: a fixed top bar (name with "Work" under it on the left, Experience and
// Resume on the right) over a mosaic of project covers (images or looping videos). Hovering a cover insets it and
// shows the project name and the company; clicking opens the case study (RIMAC is shown for reference only;
// Ocean Dive and Mahjong Together open their live sites). Ten covers interlock in two staggered columns instead of a grid.
// Dividers are thin light horizontal lines instead of rounded borders.

type Tile = {
  title: string;
  company?: string;
  /** No href: shown for reference only, not clickable. */
  href?: string;
  image: string;
  video?: string;
  alt: string;
  /** Box in a 100-unit-wide composition: [left, top, width, height]. */
  box: [number, number, number, number];
  /** object-position for the crop. */
  focus?: string;
  /** Phone (one-column) aspect ratio w/h when the desktop box's shape doesn't suit full width. */
  phoneRatio?: number;
  /** Tiles sharing a key sit side by side on phones too (widths and height from their desktop boxes). */
  phoneRow?: string;
  /** Live interactive project: opens `href` in a new tab and shows `cta` (default "Try Out") on hover. */
  external?: boolean;
  /** Hover label for external tiles, e.g. "Live Demo". */
  cta?: string;
  /** Show a small external-link arrow after the label. */
  ctaIcon?: boolean;
};

const nio = selectedWork[0];
const eoe = selectedWork[1];
const trip = selectedWork[2];
const mag = selectedWork[3];
const vegan = playgroundProjects[0];
const loreal = playgroundProjects[1];
const tequila = webDesign[0];
const [oceanDive, mahjong] = interactiveProjects;

// The composition (gap 0.6): two columns. Left (w 55): NIO as the lead tile, then L'Oréal with a small supporting
// RIMAC beside it, Magazine and AI Trip Planning. Right (w 44.4): Ocean Dive, End of an Era, the Tequila site, Vegan
// Kitchen and Mahjong Together. The neutral covers sit high, and the
// two columns' band edges stay 8+ units apart so they interlock instead of forming rows. Ocean Dive, Mahjong and AI
// Trip Planning keep their own proportions; the rest are cropped only into their empty margins (NIO's plain wall, the
// laptops' backdrops). Array order = phone reading order.
const TILES: Tile[] = [
  { title: nio.label, company: "NIO", href: nio.href, image: nio.image, alt: nio.alt, box: [0, 0, 55, 40.6] },
  { title: oceanDive.title, href: oceanDive.href, image: oceanDive.poster, video: oceanDive.video, alt: oceanDive.alt, box: [55.6, 0, 44.4, 23.4], external: true },
  { title: eoe.label, company: "End of an Era", href: eoe.href, image: "/images/eoe/card-laptop.jpg", alt: "End of an Era on a laptop: the Find All Real Accounts step", box: [55.6, 24, 44.4, 35.4] },
  { title: loreal.title, href: loreal.href, image: "/images/loreal/card-box-v5.jpg", alt: "L'Oréal Men Duo Uniskin gift box (white) with the foundation and cleansing oil, on black", box: [0, 41.2, 34.4, 27], phoneRow: "loreal-rimac" },
  // UC San Diego RIMAC: shown for reference only (no case study yet), so it is not a link.
  { title: "RIMAC", company: "UC San Diego", image: "/images/rimac/cover-v2.jpg", alt: "UC San Diego RIMAC app on a phone held in one hand: treadmill availability, busy hours and events", box: [35, 41.2, 20, 27], focus: "50% 40%", phoneRow: "loreal-rimac" },
  { title: "Tequila Brand Website", company: "Posse.io", href: tequila.href, image: tequila.poster, video: tequila.video, alt: tequila.alt, box: [55.6, 60, 44.4, 29] },
  { title: "Magazine Platform", company: "Posse.io", href: mag.href, image: mag.poster ?? mag.image, video: mag.video, alt: mag.alt, box: [0, 68.8, 55, 36] },
  { title: vegan.title, href: vegan.href, image: vegan.image, alt: "Val's Vegan Kitchen app on a phone held in two hands", box: [55.6, 89.6, 44.4, 33.5], focus: "50% 46%", phoneRatio: 1.33 },
  { title: trip.label, href: trip.href, image: "/images/trip-planning/card-interior.jpg", alt: "The AI trip planner's live in-car interface on a car's centre screen at night: a planned La Jolla day trip with stops and route", box: [0, 105.4, 55, 41.9], external: true, cta: "Live Demo", ctaIcon: true },
  { title: mahjong.title, href: mahjong.href, image: mahjong.poster, video: mahjong.video, alt: mahjong.alt, box: [55.6, 123.7, 44.4, 23.6], external: true },
];
const HEIGHT = 147.3;

// Phone layout: one tile per row, except tiles that share a `phoneRow` key, which stay side by side.
function phoneRows(): Tile[][] {
  const rows: Tile[][] = [];
  for (const t of TILES) {
    const last = rows[rows.length - 1];
    if (t.phoneRow && last && last[0].phoneRow === t.phoneRow) last.push(t);
    else rows.push([t]);
  }
  return rows;
}

// Interactive covers stop on their poster frame for people who prefer reduced motion.
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

function CoverVideo({ t }: { t: Tile }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (reduced) {
      v.pause();
      v.currentTime = 0;
    } else {
      v.play().catch(() => {});
    }
  }, [reduced]);
  return (
    <video
      ref={ref}
      src={t.video}
      poster={t.image}
      autoPlay={!reduced}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={t.alt}
      className="h-full w-full object-cover"
      style={{ objectPosition: t.focus }}
    />
  );
}

function Cover({ t, className, style }: { t: Tile; className?: string; style?: React.CSSProperties }) {
  const body = (
    <>
      {/* the media insets a little on hover, like the reference */}
      <div className="absolute inset-0 transition-[inset] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:inset-[6px]">
        {t.video && t.external ? (
          <CoverVideo t={t} />
        ) : t.video ? (
          <video
            src={t.video}
            poster={t.image}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={t.alt}
            className="h-full w-full object-cover"
            style={{ objectPosition: t.focus }}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={t.image} alt={t.alt} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: t.focus }} />
        )}
      </div>
      {/* labels: the project, then the company (if there is one) */}
      <div className="pointer-events-none absolute bottom-[14px] left-[14px] flex flex-wrap gap-1.5 opacity-100 transition-opacity duration-300 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
        <span className="bg-black px-2.5 py-1.5 text-[13px] leading-none text-white">{t.title}</span>
        {t.company && t.company !== t.title && <span className="bg-black px-2.5 py-1.5 text-[13px] leading-none text-white/70">{t.company}</span>}
        {t.external && (
          <span className="inline-flex items-center gap-1 bg-black px-2.5 py-1.5 text-[13px] leading-none text-white/70">
            {t.cta ?? "Try Out"}
            {t.ctaIcon && <ArrowUpRight aria-hidden className="h-3 w-3" strokeWidth={1.75} />}
          </span>
        )}
      </div>
    </>
  );
  const cls = `group relative block overflow-hidden bg-[#111] ${className ?? ""}`;
  return t.href ? (
    <a
      href={t.href}
      data-cursor="view"
      data-cursor-label={t.external ? (t.cta ?? "Try Out") : undefined}
      aria-label={t.external ? `${t.title}: ${(t.cta ?? "Try it out").toLowerCase()} (opens in a new tab)` : undefined}
      {...(t.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cls}
      style={style}
    >
      {body}
    </a>
  ) : (
    <div className={cls} style={style}>
      {body}
    </div>
  );
}

function Experience() {
  return (
    <section className="mx-auto max-w-[1100px] px-4 pb-24 pt-10 md:px-8">
      <ol className="border-t border-white/15">
        {experience.map((e) => (
          <li key={e.org + e.when} className="grid grid-cols-1 gap-1 border-b border-white/15 py-5 md:grid-cols-[220px_1fr_1fr] md:gap-6">
            <span className="text-[15px] text-white/45">{e.when}</span>
            <span className="text-[16px] text-white">{e.org}</span>
            <span className="text-[16px] text-white/65">{e.role}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function MosaicHome() {
  const [view, setView] = useState<"work" | "experience">("work");

  useEffect(() => {
    const sync = () => setView(window.location.hash === "#experience" ? "experience" : "work");
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const go = (v: "work" | "experience") => {
    setView(v);
    history.replaceState(null, "", v === "work" ? "#work" : "#experience");
    window.scrollTo({ top: 0 });
  };

  const navItem = (active: boolean) => `text-[16px] leading-[1.5] transition-colors ${active ? "text-white" : "text-white/45 hover:text-white"}`;

  return (
    <div id="top" className="min-h-screen bg-black text-white">
      {/* Top bar */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/15 bg-black/90 backdrop-blur-sm">
        <div className="flex items-start justify-between px-4 py-3 md:px-[14px]">
          <div className="flex flex-col">
            <a href="#work" onClick={(e) => (e.preventDefault(), go("work"))} className="text-[16px] leading-[1.5] text-white">
              {person.name}
            </a>
            <button type="button" onClick={() => go("work")} className={`text-left ${navItem(view === "work")}`}>
              Work
            </button>
          </div>
          <nav className="flex items-center gap-4">
            <button type="button" onClick={() => go("experience")} className={navItem(view === "experience")}>
              Experience
            </button>
            <a href="/files/Sihan-Wang-Resume.pdf" target="_blank" rel="noopener noreferrer" className={navItem(false)}>
              Resume
            </a>
          </nav>
        </div>
      </header>

      <main id="work" className="pt-[84px]">
        {view === "work" ? (
          <>
            {/* desktop / tablet: the interlocking composition */}
            <div className="relative mx-2 hidden md:block" style={{ aspectRatio: `100 / ${HEIGHT}` }}>
              {TILES.map((t) => {
                const [x, y, w, h] = t.box;
                return (
                  <Cover
                    key={t.title}
                    t={t}
                    className="!absolute"
                    style={{ left: `${x}%`, top: `${(y / HEIGHT) * 100}%`, width: `${w}%`, height: `${(h / HEIGHT) * 100}%` }}
                  />
                );
              })}
            </div>
            {/* phone: one column, each cover keeping its shape */}
            <div className="flex flex-col gap-2 px-2 md:hidden">
              {phoneRows().map((row) =>
                row.length === 1 ? (
                  <Cover key={row[0].title} t={row[0]} style={{ aspectRatio: row[0].phoneRatio ?? `${row[0].box[2]} / ${row[0].box[3]}` }} />
                ) : (
                  <div key={row[0].title} className="flex gap-2">
                    {row.map((t) => (
                      <Cover key={t.title} t={t} style={{ flex: `${t.box[2]} 1 0`, aspectRatio: `${t.box[2]} / ${t.box[3]}` }} />
                    ))}
                  </div>
                ),
              )}
            </div>
          </>
        ) : (
          <Experience />
        )}
      </main>

      <div className="mt-20">
        <CreativeCTA />
      </div>
    </div>
  );
}
