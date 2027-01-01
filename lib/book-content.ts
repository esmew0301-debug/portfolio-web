// Content for the papercraft book (the homepage, /). Every fact here is taken from the existing case-study pages, lib/content.ts
// and the project facts Esme confirmed. Where the materials don't document something the PM narrative asks for, the
// block is a `todo`: shown only in draft mode (/?draft) and listed in docs/book-content-checklist.md. Never replace
// a todo with invented research, metrics or quotes.

import { experience, person, tripPlanningLiveDemo } from "@/lib/content";
import { NIO_CASE } from "@/lib/nio-case";
import { eoeStory } from "@/lib/eoe-case";
import {
  lorealHero,
  lorealStory,
  magazineHero,
  magazineStory,
  mahjongHero,
  mahjongStory,
  oceanHero,
  oceanStory,
  tequilaHero,
  tequilaStory,
  tripHero,
  tripStory,
  veganHero,
  veganStory,
} from "@/lib/book-stories";

// The book's own titles and descriptions (Esme, 2027-01-01); the classic site (lib/content.ts, frozen) keeps its wording.
const BOOK_ROLES: Record<string, { role: string; text: string }> = {
  NIO: {
    role: "Product Management Intern",
    text: "Supported the development and rollout of ABOVE, an internal brand assessment platform across three NIO brands. Coordinated cross-functional product reviews, led pre-launch testing with 14 brand experts, and supported international assessment operations and product requirements alignment.",
  },
  "Posse.io": {
    role: "Product Management Intern",
    text: "Contributed to the development of two digital products, a local magazine platform and a premium tequila brand website. Conducted customer discovery, translated research into product requirements, developed interactive prototypes, and evaluated implementation feasibility with engineers.",
  },
  "End of an Era": {
    role: "Product Development Intern",
    text: "Translated more than 20 interconnected estate settlement tasks into structured product requirements. Refined workflows for Planner and Non-Planner users through weekly collaboration with the founder and engineering team.",
  },
  "Runchina Company": {
    role: "Product Assistant",
    text: "Supported product development for Mathzoos by translating feature requirements into structured workflows and clarifying implementation dependencies. Maintained product content for marathon event websites across multiple U.S. cities.",
  },
};
const bookExperience = experience.map((x) => ({ ...x, role: BOOK_ROLES[x.org]?.role ?? x.role, text: BOOK_ROLES[x.org]?.text }));


export const bookOwner = {
  name: "Esme Wang",
  role: "Product Manager",
  tagline: "Product Thinking, Made Tangible.",
  intro: "A collection of products I've worked on, the problems behind them, and the decisions that shaped their development.",
  school: "Cognitive Science · Human-Computer Interaction, UC San Diego",
};

/** An image, or a video (src is then the poster frame). */
export type Media = {
  src: string;
  alt: string;
  caption?: string;
  wide?: boolean;
  video?: string;
  /** Seconds into the video where its poster frame sits: playback starts there, so the poster never jumps. */
  start?: number;
  /** How it is laid out (see MediaGroup in components/book/panel.tsx); worked out from its size when left out. */
  shape?: "phone" | "page" | "web" | "photo" | "doc";
  /** A short tag over the caption (for example "Planner" or "Mobile website"). */
  tag?: string;
  /** Decorative support (a palette, a swatch): shown small, never larger than the product evidence beside it. */
  small?: boolean;
};

export type Block =
  | { kind: "lead"; text: string }
  | { kind: "text"; text: string }
  | { kind: "facts"; items: { label: string; value: string }[] }
  /** An at-a-glance card grid: always a full, even grid (3 × 2 for six cards on a wide sheet, 2 or 1 columns when narrow). */
  | { kind: "cards"; items: { label: string; title: string; text: string }[] }
  /** Two starting points side by side, row by row, over what both share. */
  | {
      kind: "compare";
      columns: [CompareSide, CompareSide];
      rows: { label: string; a: string; b: string }[];
      shared: string;
    }
  | {
      kind: "decision";
      title: string;
      decision: string;
      why?: string;
      alternatives?: string;
      tradeoff?: string;
      media?: Media[];
    }
  | { kind: "steps"; items: { n: string; title: string; text: string; media?: Media }[] }
  | { kind: "media"; items: Media[] }
  | { kind: "list"; items: { title: string; text?: string; meta?: string }[] }
  | { kind: "todo"; text: string }
  /** A milestone heading, used when a whole case study is read as one panel. `id` makes it a jump target; a `bare`
   * heading is only that target (the panel's own title already heads the section). */
  | { kind: "section"; kicker: string; title: string; id?: string; bare?: boolean }
  /** A small heading inside a section. */
  | { kind: "subhead"; text: string }
  /** A colour palette as its own block: a heading, then the swatches side by side with their hex codes. */
  | { kind: "palette"; heading: string; colors: { hex: string; name?: string }[] }
  /** Plain sentences under an optional heading. */
  | { kind: "bullets"; heading?: string; items: string[] }
  /** One piece of work told as a product story: the problem, my approach and why, what I did, what it delivered. */
  | { kind: "pm"; problem: string; approach: string; why: string; execution: string[]; result: string }
  /** A swipeable row of screens, each in a frame that fits it. `mobile`: phone screens, several to a view, all the
   * same height. `desktop`: one screen to a view. `doc`: one document page to a view, at the sheet's full width. */
  | { kind: "gallery"; device: "mobile" | "desktop" | "doc"; title?: string; note?: string; items: Media[] }
  /** One workflow step told PM-first: the problem, the decision and why, how it works, then 1–2 screens as evidence. */
  | { kind: "stepcase"; n: string; title: string; problem: string; decision: string; why?: string; how?: string[]; media: Media[] }
  /** Final-product cards. Missing fields are left out of the public page (listed in the content checklist), never invented. */
  | { kind: "feature"; items: { feature: string; problem?: string; decision?: string; solution?: string; value?: string; media?: Media }[] }
  | { kind: "links"; items: { label: string; href: string; external?: boolean }[] }
  /** About Me: portrait beside a short personal introduction, then education and focus. */
  | {
      kind: "profile";
      photo: Media;
      greeting: string;
      paragraphs: string[];
      signoff: string;
      focus: string[];
      education: { school: string; degree: string; detail: string; graduation: string };
    }
  /** Contact: a short invitation and one card per way to get in touch. */
  | { kind: "contact"; text: string; items: { kind: "email" | "linkedin" | "github"; label: string; value: string; href: string }[] };

/** A chapter's opening screen: the project's logo, title and facts beside its own cover picture or recording. */
export type Hero = {
  media: Media;
  logo?: { src: string; alt: string; h?: number; /** a white logo, printed in ink on the paper */ ink?: boolean };
  /** One sentence under the title. */
  line?: string;
  facts?: { label: string; value: string }[];
  /** "cover": the shared cover frame (one size and position for every still cover, cropped to fit, never stretched),
   *  with `pos` as the object-position that keeps the subject in view. Left out, the cover keeps its own shape. */
  frame?: "cover";
  pos?: string;
  /** Facts under the cover instead of beside the title (the video covers, which need the room). */
  factsBelow?: boolean;
  /** Further pictures after the cover, in the same frame, one at a time (NIO: Esme's workspace photograph). */
  more?: Media[];
  /** Shows the cover smaller than its column allows (e.g. 0.78), centred in it; its shape is unchanged. */
  scale?: number;
};

export type CompareSide = { label: string; title: string; text: string; media?: Media };

/** One stop on a project journey: the PM case study, told milestone by milestone. */
export type Milestone = {
  id: string;
  kicker: string;
  title: string;
  blocks: Block[];
  /** Short name for a section jump bar. */
  nav?: string;
  /** No visible heading when read as one panel: the panel's own title heads it (a case study's opening section). */
  bare?: boolean;
};


/** The order every case study follows. */
export const CASE_ORDER = [
  { title: "Problem", text: "The business or user problem, and who had it." },
  { title: "Insights", text: "What I learned: the research, the constraints, and what the problem really was." },
  { title: "Decisions", text: "What I decided or helped decide, why, and the trade-offs." },
  { title: "Execution", text: "How the work got done, and who I worked with." },
  { title: "Outcomes", text: "What was delivered or validated, and what still needs testing." },
  { title: "Design evidence", text: "The screens and artifacts that show the work." },
];

/** `label` is the short name on the map marker when the title is longer (Contact → "Let's Connect!"). */
export type Panel = { id: string; kicker: string; title: string; label?: string; blocks: Block[] };

export type BookPage = {
  id: string;
  /** Short label for the page chips. */
  chip: string;
  title: string;
  subtitle: string;
  /** One sentence on what the project is, shown in italics in the Contents list. */
  blurb?: string;
  scene: "hub" | "eoe" | "eoe-journey" | "nio-preview" | "eoe-preview" | "trip-cover" | "vegan-cover" | "loreal-cover" | "tequila-cover" | "magazine-cover" | "ocean-cover" | "mahjong-cover";
  /** The chapter cover a visitor lands on first: a category and one line, shown with the title. */
  cover?: { category: string; description: string };
  /** Journey pages are reached from their project page and don't get a chip of their own. */
  hidden?: boolean;
  /** The project page a journey belongs to. */
  parent?: string;
  /** The project journey: one milestone per stop on the road. */
  journey?: Milestone[];
  /** The project's colour, used by the UI. */
  accent: string;
  /** Hub: the area panels. */
  panels: Panel[];
  /** The full case study, milestone by milestone, read as one scrolling panel. */
  story?: Milestone[];
  /** The case study's opening screen. */
  hero?: Hero;
  /** Project pages that don't have their own scene yet show this summary. */
  summary?: {
    /** The case study's headline, when it isn't the chapter title. */
    title?: string;
    role?: string;
    when?: string;
    text: string;
    /** Extra paragraphs, all from the project's own materials. */
    more?: string[];
    facts?: { label: string; value: string }[];
    image?: Media;
    links: { label: string; href: string; external?: boolean }[];
  };
};


/* ------------------------------------------------------------------ hub ---------------------------------------------- */

const hubPanels: Panel[] = [
  {
    id: "about",
    kicker: "The House",
    title: "About Me",
    blocks: [
      {
        kind: "profile",
        photo: { src: "/images/book/esme-portrait.jpg", alt: "Esme Wang at dusk on a palm-lined street" },
        greeting: "Hi, I'm Esme! 👋",
        paragraphs: [
          "I'm a Cognitive Science student at UC San Diego with experience in product management, user research, and product development.",
          "My interest in product management grew from working across design, research, and engineering. These experiences taught me that building a successful product requires more than creating a good interface. It requires understanding the problem, identifying what matters most to users and the business, and making decisions within real constraints.",
          "I enjoy breaking down complex problems, challenging initial assumptions, and turning research into practical product requirements. I am particularly interested in AI products and how emerging technologies can address meaningful user needs.",
        ],
        signoff: "Always happy to meet new people. 😊",
        focus: ["Product Management", "Product Thinking", "Human-Computer Interaction"],
        education: {
          school: "University of California, San Diego",
          degree: "B.S. in Cognitive Science",
          detail: "Specialization in Machine Learning",
          graduation: "Expected Graduation: June 2027",
        },
      },
    ],
  },
  {
    id: "projects",
    kicker: "The City",
    title: "Product Projects",
    blocks: [
      {
        kind: "text",
        text: "Every project has its own chapter. Turn the pages with the arrows, or jump to one below.",
      },
    ],
  },
  {
    id: "thinking",
    kicker: "The Workshop",
    title: "How Each Case Is Told",
    blocks: [
      {
        kind: "text",
        text: "Each case study explains the product context, the problem I worked on, the reasoning behind key decisions, and how those decisions were translated into product requirements or implementation. I also distinguish between validated outcomes and opportunities that require further testing.",
      },
      { kind: "list", items: CASE_ORDER },
    ],
  },
  {
    id: "experience",
    kicker: "The Office",
    title: "Experience",
    blocks: [
      {
        kind: "list",
        items: bookExperience.map((x) => ({ title: `${x.org} | ${x.role}`, text: x.text, meta: x.when })),
      },
      {
        kind: "links",
        items: [{ label: "Download resume (PDF)", href: "/files/Sihan-Wang-Resume.pdf" }],
      },
    ],
  },
  {
    id: "contact",
    kicker: "The Mailbox",
    title: "Let's Connect!",
    label: "Contact",
    blocks: [
      {
        kind: "contact",
        text: "Have a question about my work, an idea to share, or a role you think I'd be a good fit for? I'd love to hear from you.",
        items: [
          { kind: "email", label: "Email", value: person.email, href: `mailto:${person.email}` },
          { kind: "linkedin", label: "LinkedIn", value: "linkedin.com/in/sihan-wangabcd333", href: "https://www.linkedin.com/in/sihan-wangabcd333/" },
          { kind: "github", label: "GitHub", value: person.github.replace("https://github.com/", "@"), href: person.github },
        ],
      },
    ],
  },
];

/* --------------------------------------------------------------- NIO ----------------------------------------------- */

// The NIO case study (lib/nio-case.ts), as one scrolling panel in the shared order: problem, insights, decisions,
// execution, outcomes. The chapter's opening (title, facts, the car) is its hero.
const nioStory: Milestone[] = NIO_CASE.sections.map((sec) => ({
  id: sec.id,
  nav: sec.nav,
  kicker: sec.kicker,
  title: sec.title,
  blocks: [
    ...(sec.lead ? [{ kind: "lead" as const, text: sec.lead }] : []),
    ...(sec.text ?? []).map((text) => ({ kind: "text" as const, text })),
    ...(sec.listHeading ? [{ kind: "subhead" as const, text: sec.listHeading }] : []),
    ...(sec.list ? [{ kind: "list" as const, items: sec.list }] : []),
    ...(sec.aside ? [{ kind: "bullets" as const, heading: sec.aside.heading, items: sec.aside.items }] : []),
    ...(sec.story ? [{ kind: "pm" as const, ...sec.story }] : []),
    ...(sec.more ?? []).map((st) => ({ kind: "pm" as const, ...st })),
    ...(sec.media ? [{ kind: "media" as const, items: sec.media.map((m) => ({ ...m, shape: "photo" as const })) }] : []),
    ...(sec.note ? [{ kind: "text" as const, text: sec.note }] : []),
    ...(sec.todo ?? []).map((text) => ({ kind: "todo" as const, text })),
  ],
}));

const nioHero: Hero = {
  media: NIO_CASE.hero,
  more: [NIO_CASE.workspace],
  frame: "cover",
  pos: "50% 40%",
  line: NIO_CASE.lead,
  facts: NIO_CASE.facts,
};

const eoeHero: Hero = {
  frame: "cover",
  media: { src: "/images/eoe/page-hero-v3.jpg", alt: "End of an Era: the estate-settlement workflow on a laptop and a phone" },
  line: "A digital platform that guides executors through settling an estate. I worked on differentiating workflows for Planner and Non-Planner users, and on how information is collected, inherited, confirmed, and updated.",
  facts: [
    { label: "Role", value: "Product Development Intern, core member of the design team" },
    { label: "When", value: "Feb – May 2026" },
    { label: "Worked with", value: "Engineers and the founder" },
  ],
};

/* --------------------------------------------------------------- the book ------------------------------------------ */

// Reading order: the four internships, then personal and student projects. The chip strip, the folio (01 / 09), the
// "Chapter NN" card and the contents list all follow this order.
//   subtitle: the top-left tag under the project name. What the project is: type · what it is · where, when it matters.
//   cover:    the card on the chapter cover. The role (or category) and one sentence on what the work did.
export const bookPages: BookPage[] = [
  {
    id: "contents",
    chip: "Contents",
    title: "The Portfolio Book",
    subtitle: "Click a building to look inside",
    scene: "hub",
    accent: "#BD8065",
    panels: hubPanels,
  },

  /* ---- internships ---- */
  {
    id: "nio",
    chip: "NIO",
    title: "NIO",
    subtitle: "Internship · Chinese smart EV company · Shanghai",
    blurb: "An internal platform for standardizing brand assessments across NIO's automotive brands and regional operations.",
    scene: "nio-preview",
    accent: "#A8322D",
    panels: [],
    cover: {
      category: "Product Management Intern",
      description: "An internal brand assessment platform supporting NIO's three automotive brands across domestic and international markets.",
    },
    hero: nioHero,
    story: nioStory,
    summary: {
      title: NIO_CASE.title,
      role: `${NIO_CASE.company} · ${NIO_CASE.role} · ${NIO_CASE.when}`,
      text: NIO_CASE.lead,
      links: [],
    },
  },
  {
    id: "end-of-an-era",
    chip: "End of an Era",
    title: "End of an Era",
    subtitle: "Internship · Legal-tech platform · San Diego",
    blurb: "A legal-tech platform that guides executors through complex estate settlement workflows.",
    scene: "eoe-preview",
    accent: "#E07A5F",
    panels: [],
    cover: {
      category: "Product Development Intern",
      description: "A San Diego-based legal-tech product that guides executors through estate settlement.",
    },
    hero: eoeHero,
    story: eoeStory,
    summary: {
      title: "Simplifying Estate Settlement Workflows",
      role: "End of an Era · Product Development Intern · Feb – May 2026",
      text: "A legal-tech platform that guides executors through settling an estate.",
      links: [{ label: "Classic case study", href: "/work/end-of-an-era" }],
    },
  },
  {
    id: "tequila",
    chip: "Tequila Website",
    title: "Tequila Website",
    subtitle: "Internship · Leucadia 1875 tequila brand website",
    blurb: "A luxury e-commerce website concept for Leucadia 1875's three tequila expressions.",
    scene: "tequila-cover",
    accent: "#8C7A55",
    panels: [],
    cover: {
      category: "Product Management Intern · Posse.io",
      description: "A premium e-commerce website concept for Leucadia 1875 and its three tequila expressions.",
    },
    hero: tequilaHero,
    story: tequilaStory,
    summary: {
      title: "Building a Consistent Luxury Shopping Experience",
      role: "Posse.io",
      text: "A premium e-commerce website concept for Leucadia 1875 and its three tequila expressions.",
      links: [{ label: "Full case study", href: "/web/leucadia-tequila" }],
    },
  },
  {
    id: "magazine-website",
    chip: "Magazine Website",
    title: "Magazine Website",
    subtitle: "Internship · Leucadia Magazine · Local magazine platform",
    blurb: "A local publication platform connecting readers with stories and businesses with editorial opportunities.",
    scene: "magazine-cover",
    accent: "#3F6F8C",
    panels: [],
    cover: {
      category: "Product Management Intern · Posse.io",
      description: "A local publication platform connecting readers with editorial content and businesses with opportunities to be featured.",
    },
    hero: magazineHero,
    story: magazineStory,
    summary: {
      title: "Connecting Local Businesses With Local Readers",
      role: "Product Management Intern · Posse.io",
      when: "May – Jun 2026",
      text: "A website redesign with four content sections and a browsable archive for readers, and a guided three-step submission flow for local businesses.",
      links: [{ label: "Full case study", href: "/work/leucadia-magazine" }],
    },
  },

  /* ---- personal and student projects ---- */
  {
    id: "trip",
    chip: "AI Trip Planning",
    title: "AI Trip Planning",
    subtitle: "Personal project · Tesla-inspired in-car trip planning",
    blurb: "An AI-powered automotive trip planner that generates personalized, multi-stop itineraries.",
    scene: "trip-cover",
    accent: "#6E8A9E",
    panels: [],
    cover: {
      category: "Independent AI Product Development",
      description: "An AI-powered automotive trip planner that creates personalized, multi-stop itineraries through natural language interaction.",
    },
    hero: tripHero,
    story: tripStory,
    summary: {
      title: "Designing AI That Understands the Trip",
      text: "An AI-assisted trip planner that turns natural-language requests into editable multi-stop routes across a car's display and a phone.",
      links: [{ label: "View website", href: tripPlanningLiveDemo, external: true }],
    },
  },
  {
    id: "vegan",
    chip: "Vegan Kitchen",
    title: "Vegan Kitchen",
    subtitle: "Student project · Restaurant ordering app",
    blurb: "A restaurant ordering and management application designed for customers and staff.",
    scene: "vegan-cover",
    accent: "#7F9467",
    panels: [],
    cover: {
      category: "Academic Team Project",
      description: "A mobile ordering and restaurant management product designed for customers and staff.",
    },
    hero: veganHero,
    story: veganStory,
    summary: {
      title: "Designing for Two Different User Workflows",
      role: "Product research, prototyping, and usability testing",
      text: "An ordering app for a San Diego vegan restaurant, with one workflow for customers and one for staff, refined through usability testing.",
      links: [{ label: "Full case study", href: "/playground/vegan-kitchen" }],
    },
  },
  {
    id: "loreal",
    chip: "L'Oréal",
    title: "L'Oréal",
    subtitle: "Brandstorm Innovation Challenge · Men's beauty concept",
    blurb: "A consumer product concept that simplifies the makeup routine for men new to cosmetics.",
    scene: "loreal-cover",
    accent: "#A9705E",
    panels: [],
    cover: {
      category: "Consumer Product Research and Concept Development",
      description: "A consumer product concept that simplifies the makeup routine for men new to cosmetics.",
    },
    hero: lorealHero,
    story: lorealStory,
    summary: {
      title: "Making Men's Makeup More Accessible",
      role: "Team of three",
      text: "A men's complexion-care concept for L'Oréal Brandstorm 2025: research, product strategy, and packaging for a foundation and cleansing-oil set.",
      links: [
        { label: "Full case study", href: "/playground/loreal" },
        { label: "Final slides (PDF)", href: "/files/Croissant-au-San-Diego-LOreal-Project-Slide.pdf" },
      ],
    },
  },
  {
    id: "ocean-dive",
    chip: "Ocean Dive",
    title: "Ocean Dive",
    subtitle: "Personal academic project · Ocean quiz for groups",
    blurb: "An interactive multiplayer ocean knowledge quiz designed for shared learning.",
    scene: "ocean-cover",
    accent: "#3E7FA0",
    panels: [],
    cover: {
      category: "Independent Product Development",
      description: "An interactive ocean knowledge quiz designed for shared learning.",
    },
    hero: oceanHero,
    story: oceanStory,
    summary: {
      title: "Turning Ocean Knowledge Into an Interactive Experience",
      text: "A multiplayer ocean quiz where teams answer questions to guide their submarines deeper.",
      links: [{ label: "View website", href: "https://bubbledive-sage.vercel.app/", external: true }],
    },
  },
  {
    id: "mahjong",
    chip: "Mahjong Together",
    title: "Mahjong Together",
    subtitle: "Student project · Mahjong learning & online play",
    blurb: "A social learning platform that helps Mahjong beginners progress from observation to active participation.",
    scene: "mahjong-cover",
    accent: "#4F7A5A",
    panels: [],
    cover: {
      category: "Research, Prototype Design and User Testing",
      description: "A social learning platform helping Mahjong beginners move from observation to active participation.",
    },
    hero: mahjongHero,
    story: mahjongStory,
    summary: {
      title: "From Teaching Rules to Enabling Participation",
      role: "Team of four",
      when: "Fall 2026",
      text: "From an AI Mahjong Coach to Mahjong Together: a guided way for newcomers to learn the rules, watch a game, ask questions, and play.",
      links: [
        { label: "View website", href: "https://mahjongtogether.vercel.app/", external: true },
        { label: "Project write-up", href: "https://xil278.github.io/mahjong-together-portfolio/", external: true },
      ],
    },
  },
];
