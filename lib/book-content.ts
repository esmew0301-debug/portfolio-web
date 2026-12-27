// Content for the papercraft book (/book). Every fact here is taken from the existing case-study pages and
// lib/content.ts. Where the original materials don't document something the PM narrative asks for, the block is a
// `todo`, rendered as a clearly marked placeholder. Never replace a todo with invented research, metrics or quotes.

import { experience, figma, person, tripPlanningLiveDemo } from "@/lib/content";

export const bookOwner = {
  name: "Esme Wang",
  role: "Product Manager",
  tagline: "Product Thinking, Made Tangible.",
  intro: "Explore my work through an interactive collection of ideas, decisions, and experiences.",
  school: "Cognitive Science · Human-Computer Interaction, UC San Diego",
};

export type Media = { src: string; alt: string; caption?: string; wide?: boolean };

export type Block =
  | { kind: "lead"; text: string }
  | { kind: "text"; text: string }
  | { kind: "facts"; items: { label: string; value: string }[] }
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
  | { kind: "links"; items: { label: string; href: string; external?: boolean }[] };

export type ChapterId = "start" | "problem" | "discovery" | "decisions" | "execution" | "outcome";

export const CHAPTERS: { id: ChapterId; title: string; kicker: string }[] = [
  { id: "start", title: "Where It Started", kicker: "Context" },
  { id: "problem", title: "What Needed to Change", kicker: "Problem" },
  { id: "discovery", title: "Understanding the User", kicker: "Discovery" },
  { id: "decisions", title: "Why I Chose This Direction", kicker: "Decisions" },
  { id: "execution", title: "Turning Decisions Into Products", kicker: "Execution" },
  { id: "outcome", title: "What We Built", kicker: "Outcome" },
];

export type Panel = { id: string; kicker: string; title: string; blocks: Block[] };

export type BookPage = {
  id: string;
  /** Short label for the page chips. */
  chip: string;
  title: string;
  subtitle: string;
  scene: "hub" | "eoe" | "draft";
  /** Accent used by the draft scene and the UI. */
  accent: string;
  /** Hub: the area panels. Projects: one panel per chapter, keyed by ChapterId. */
  panels: Panel[];
  /** Project pages that don't have their own scene yet show this summary. */
  summary?: { role?: string; when?: string; text: string; image?: Media; links: { label: string; href: string; external?: boolean }[] };
};

const E = "/images/eoe";

/* ------------------------------------------------------------------ hub ---------------------------------------------- */

const hubPanels: Panel[] = [
  {
    id: "about",
    kicker: "The House",
    title: "About Me",
    blocks: [
      {
        kind: "lead",
        text: "I'm Esme, a product manager with a background in Cognitive Science and Human-Computer Interaction at UC San Diego.",
      },
      {
        kind: "text",
        text: "I'm interested in how people make decisions, and in turning tangled requirements into products that are easy to understand. Cognitive science and design are how I get there: they help me see what users actually need before deciding what to build.",
      },
      {
        kind: "facts",
        items: [
          { label: "Education", value: "Cognitive Science (HCI), UC San Diego" },
          { label: "Focus", value: "Product management · UX · AI products" },
        ],
      },
      { kind: "todo", text: "Add a personal note: what got you into product, and what you're looking for next." },
    ],
  },
  {
    id: "projects",
    kicker: "The City",
    title: "Product Projects",
    blocks: [
      {
        kind: "text",
        text: "Each project has its own page in this book. Turn the pages with the arrows, or jump straight to one below.",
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
        text: "Every project page follows the same six chapters, so you can compare how I worked across very different products. The problem and the decisions come before the screens.",
      },
      {
        kind: "list",
        items: [
          { title: "Where It Started", text: "The product, the workflow and the context before I joined." },
          { title: "What Needed to Change", text: "Who had the problem and why it mattered." },
          { title: "Understanding the User", text: "What I did to learn the domain and the people in it." },
          { title: "Why I Chose This Direction", text: "Each decision, the reason, and what it cost." },
          { title: "Turning Decisions Into Products", text: "Requirements, flows and the work with the team." },
          { title: "What We Built", text: "The result, and what I learned." },
        ],
      },
    ],
  },
  {
    id: "experience",
    kicker: "The Office",
    title: "Experience",
    blocks: [
      {
        kind: "list",
        items: experience.map((x) => ({ title: x.org, text: x.role, meta: x.when })),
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
    title: "Contact",
    blocks: [
      { kind: "text", text: "The quickest way to reach me is email. I'm happy to walk through any of these projects." },
      {
        kind: "links",
        items: [
          { label: person.email, href: `mailto:${person.email}` },
          { label: "LinkedIn", href: "https://www.linkedin.com/in/sihan-wangabcd333/", external: true },
          { label: "GitHub", href: person.github, external: true },
        ],
      },
    ],
  },
];

/* --------------------------------------------------------- End of an Era (sample scene) ------------------------------ */

const eoePanels: Panel[] = [
  {
    id: "start",
    kicker: "Chapter 1 · Context",
    title: "Where It Started",
    blocks: [
      { kind: "lead", text: "A legal-tech platform that guides executors through settling a loved one's estate." },
      {
        kind: "text",
        text: "Executors must inventory assets, settle debts and file taxes, often within legal deadlines and with no legal or financial background.",
      },
      {
        kind: "facts",
        items: [
          { label: "Role", value: "Product Development Intern" },
          { label: "When", value: "Feb – May 2026" },
          { label: "My scope", value: "Requirements and workflows for six steps of Secure & Inventory Assets" },
        ],
      },
      {
        kind: "media",
        items: [{ src: `${E}/page-hero-v3.jpg`, alt: "End of an Era on a laptop: the Inventory Real Estate & Vehicles step", wide: true }],
      },
      { kind: "todo", text: "Add what the product and workflow looked like before your work, and what triggered the project." },
    ],
  },
  {
    id: "problem",
    kicker: "Chapter 2 · Problem",
    title: "What Needed to Change",
    blocks: [
      {
        kind: "text",
        text: "Executors arrive from two very different starting points. In a Planner estate the deceased planned ahead, so records already exist. In a No Planner estate the executor starts from zero.",
      },
      {
        kind: "text",
        text: "Either way, they face legal deadlines without legal or financial training, so every step has to make clear what is required and what to do next.",
      },
      { kind: "todo", text: "Add the evidence behind the problem (user feedback, support tickets, stakeholder input) if you have it." },
    ],
  },
  {
    id: "discovery",
    kicker: "Chapter 3 · Discovery",
    title: "Understanding the User",
    blocks: [
      {
        kind: "text",
        text: "Estate settlement was new to me, so before defining requirements I mapped the Secure & Inventory stage: six asset categories, the documents to locate, and what each account must record.",
      },
      {
        kind: "media",
        items: [
          {
            src: `${E}/mindmap.webp`,
            alt: "Mind map of the Secure & Inventory stage: six asset categories, the legal documents to locate, and the fields each account must record",
            caption: "Mind map of the Secure & Inventory stage",
            wide: true,
          },
        ],
      },
      { kind: "todo", text: "Add any interviews, stakeholder conversations or competitive research from this project." },
    ],
  },
  {
    id: "decisions",
    kicker: "Chapter 4 · Decisions",
    title: "Why I Chose This Direction",
    blocks: [
      {
        kind: "decision",
        title: "Two tracks, one flow",
        decision: "Planner estates arrive pre-filled; No Planner estates start from zero, in the same steps.",
        why: "Planner records arrive tagged, so the executor confirms or updates instead of re-entering. Every No Planner task has one next action.",
        media: [
          { src: `${E}/find-noplanner-1.webp`, alt: "No Planner: Find All Real Accounts checklist, 0 of 8 tasks", caption: "No Planner: starts at 0 of 8" },
          { src: `${E}/realestate-planner-1.webp`, alt: "Planner: properties and vehicles imported from planning", caption: "Planner: records arrive tagged" },
        ],
      },
      {
        kind: "decision",
        title: "Balances that lock",
        decision: "A confirmed date-of-death balance locks; changing it takes a re-confirm.",
        why: "So a valuation can't change by accident.",
        media: [{ src: `${E}/tia-planner-3.webp`, alt: "Add Account with a confirmed date-of-death balance", caption: "A confirmed balance locks" }],
      },
      {
        kind: "decision",
        title: "Debts carried over",
        decision: "Credit reports from planning arrive attached; missing documents are counted.",
        why: "So the gaps are visible.",
        media: [{ src: `${E}/liab-planner-2.webp`, alt: "Planner: credit report pre-uploaded from planning", caption: "The report is attached" }],
      },
      {
        kind: "decision",
        title: "Every belonging, tracked",
        decision: "Value, recipient, appraisal and distribution status on each item.",
        why: "Recipients are captured up front and appraisal needs are flagged early.",
        media: [{ src: `${E}/personal-noplanner-3.webp`, alt: "Belongings catalogued with appraisal and distribution status", caption: "Appraisal status on every item" }],
      },
      { kind: "todo", text: "For each decision, add the alternatives you considered and the trade-off or constraint behind the choice." },
    ],
  },
  {
    id: "execution",
    kicker: "Chapter 5 · Execution",
    title: "Turning Decisions Into Products",
    blocks: [
      { kind: "text", text: "Requirements and workflows for six steps, each shown for both the Planner and No Planner scenarios." },
      {
        kind: "steps",
        items: [
          { n: "10", title: "Find All Real Accounts", text: "Eight document tasks. No Planner starts empty; Planner files arrive already attached.", media: { src: `${E}/find-planner-1.webp`, alt: "Checklist with planning files attached" } },
          { n: "11", title: "Track Important Accounts", text: "Accounts and income. A confirmed date-of-death balance stays locked.", media: { src: `${E}/tia-planner-1.webp`, alt: "Accounts imported from planning" } },
          { n: "12", title: "Identify Liabilities & Creditors", text: "Credit reports, loans and bills. Planner debts import automatically.", media: { src: `${E}/liab-planner-5.webp`, alt: "Properties and loans listed" } },
          { n: "13", title: "Inventory Real Estate & Vehicles", text: "Properties and vehicles, each tagged with its settlement status.", media: { src: `${E}/realestate-noplanner-5.webp`, alt: "Property and vehicle recorded" } },
          { n: "14", title: "Personal & Digital Property", text: "Belongings with value, recipient, appraisal and distribution status.", media: { src: `${E}/personal-noplanner-1.webp`, alt: "Belongings and digital assets" } },
          { n: "15", title: "Business Interests & Appraisals", text: "Which assets need a valuation, tracked to a confirmed value.", media: { src: `${E}/business-noplanner-2.webp`, alt: "Appraisal tracking" } },
        ],
      },
      {
        kind: "media",
        items: [
          { src: `${E}/components-cards.webp`, alt: "Category cards and the document checklist bubble in its four states", caption: "Components: cards" },
          { src: `${E}/components-buttons.webp`, alt: "Buttons in their states, step tags, checkboxes and radio buttons", caption: "Components: buttons" },
        ],
      },
      { kind: "todo", text: "Add how you worked with engineering and stakeholders (reviews, handoff, testing)." },
    ],
  },
  {
    id: "outcome",
    kicker: "Chapter 6 · Outcome",
    title: "What We Built",
    blocks: [
      {
        kind: "text",
        text: "Six steps of Secure & Inventory Assets, designed for both scenarios, with a shared design system and component set.",
      },
      {
        kind: "media",
        items: [
          { src: `${E}/realestate-planner-1.webp`, alt: "Planner estate: properties and vehicles imported from planning" },
          { src: `${E}/personal-noplanner-3.webp`, alt: "Belongings catalogued with status" },
        ],
      },
      { kind: "todo", text: "Add verified outcomes (what shipped, feedback received) and what you learned. No numbers unless you have them." },
      {
        kind: "links",
        items: [
          { label: "Full case study", href: "/work/end-of-an-era" },
          { label: "Figma file", href: figma.endOfAnEra, external: true },
        ],
      },
    ],
  },
];

/* --------------------------------------------------------------- the book ------------------------------------------ */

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
  {
    id: "end-of-an-era",
    chip: "End of an Era",
    title: "End of an Era",
    subtitle: "A financial workflow platform · from tangled to clear",
    scene: "eoe",
    accent: "#3F7F92",
    panels: eoePanels,
  },
  {
    id: "posse",
    chip: "Posse.io",
    title: "Posse.io · Leucadia Magazine",
    subtitle: "A magazine platform for readers and local businesses",
    scene: "draft",
    accent: "#B5654A",
    panels: [],
    summary: {
      role: "Product Manager Intern",
      when: "May – Jun 2026",
      text: "Product decision: prioritize content discovery for readers, with four clear sections and a browsable archive, and a guided three-step submission flow for local businesses: two distinct needs, one platform.",
      image: { src: "/images/leucadia/cover.jpg", alt: "The redesigned Leucadia Magazine homepage on a laptop" },
      links: [
        { label: "Full case study", href: "/work/leucadia-magazine" },
        { label: "Before and after in Figma", href: figma.posse, external: true },
      ],
    },
  },
  {
    id: "trip",
    chip: "AI Trip Planning",
    title: "AI Trip Planning",
    subtitle: "Multi-stop trips from what drivers want to do",
    scene: "draft",
    accent: "#6E8A9E",
    panels: [],
    summary: {
      text: "A concept for an AI trip planner that builds multi-stop trips from what drivers want to do, across phone and car.",
      image: { src: "/images/trip-planner-more.jpg", alt: "AI trip-planning experience on an in-vehicle display" },
      links: [{ label: "Open the live demo", href: tripPlanningLiveDemo, external: true }],
    },
  },
  {
    id: "nio",
    chip: "NIO",
    title: "NIO · Internal Brand Platforms",
    subtitle: "Rollout, testing and information architecture",
    scene: "draft",
    accent: "#5C7590",
    panels: [],
    summary: {
      role: "Brand Management Intern (UX Design Focus)",
      when: "Jun – Sep 2026",
      text: "Contributed to the rollout of ABOVE, an internal brand-compliance scoring platform across three NIO brands: coordinated engineering feedback, led pre-launch testing with 14 brand experts, and supported product iterations. Also contributed to the information architecture of Brand Protocol, an internal brand-resource platform. The work is under NDA.",
      image: { src: "/images/nio/cover-v4.jpg", alt: "The NIO logo painted on a corrugated metal wall" },
      links: [{ label: "Project page", href: "/work/nio" }],
    },
  },
  {
    id: "vegan",
    chip: "Vegan Kitchen",
    title: "Vegan Kitchen",
    subtitle: "An ordering app, refined over two rounds of testing",
    scene: "draft",
    accent: "#7F9467",
    panels: [],
    summary: {
      text: "An ordering app for a vegan restaurant, with a staff side for menu and availability, refined over two rounds of testing.",
      image: { src: "/images/vegan/card-cover-v9.jpg", alt: "Vegan Kitchen app home screen" },
      links: [{ label: "Full case study", href: "/playground/vegan-kitchen" }],
    },
  },
  {
    id: "loreal",
    chip: "L'Oréal",
    title: "L'Oréal Brandstorm 2025",
    subtitle: "Research, strategy and packaging for a product concept",
    scene: "draft",
    accent: "#A9705E",
    panels: [],
    summary: {
      text: "A student product concept for L'Oréal Brandstorm 2025: research, strategy, and packaging for a men's foundation and cleansing-oil set.",
      image: { src: "/images/loreal/cover.jpg", alt: "L'Oréal Brandstorm concept" },
      links: [{ label: "Full case study", href: "/playground/loreal" }],
    },
  },
  {
    id: "tequila",
    chip: "Tequila Website",
    title: "Leucadia 1875 Tequila",
    subtitle: "A brand website for desktop and mobile",
    scene: "draft",
    accent: "#8C7A55",
    panels: [],
    summary: {
      text: "A brand website concept for Leucadia 1875 tequila at Posse.io, designed for desktop and mobile.",
      image: { src: "/images/leucadia-tequila/cover.jpg", alt: "The Leucadia 1875 tequila website on a laptop" },
      links: [{ label: "Full case study", href: "/web/leucadia-tequila" }],
    },
  },
];
