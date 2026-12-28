// Content for the papercraft book (/book). Every fact here is taken from the existing case-study pages and
// lib/content.ts. Where the original materials don't document something the PM narrative asks for, the block is a
// `todo`, rendered as a clearly marked placeholder. Never replace a todo with invented research, metrics or quotes.

import { experience, person, tripPlanningLiveDemo } from "@/lib/content";

export const bookOwner = {
  name: "Esme Wang",
  role: "Product Manager",
  tagline: "Product Thinking, Made Tangible.",
  intro: "Explore my work through an interactive collection of ideas, decisions, and experiences.",
  school: "Cognitive Science · Human-Computer Interaction, UC San Diego",
};

/** An image, or a video (src is then the poster frame). */
export type Media = { src: string; alt: string; caption?: string; wide?: boolean; video?: string };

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
  /** Final-product cards. Missing fields are left out of the public page (listed in the content checklist), never invented. */
  | { kind: "feature"; items: { feature: string; problem?: string; decision?: string; solution?: string; value?: string; media?: Media }[] }
  | { kind: "links"; items: { label: string; href: string; external?: boolean }[] };

/** One stop on a project journey: the PM case study, told milestone by milestone. */
export type Milestone = { id: string; kicker: string; title: string; blocks: Block[] };

/** The seven milestones every project journey follows (a project may skip one it has no material for). */
export const MILESTONE_KINDS = [
  { kicker: "Project Overview", text: "Role, scope, challenge and what was delivered, at a glance." },
  { kicker: "Background & Context", text: "The product, the workflow and the situation before the work." },
  { kicker: "Research & Discovery", text: "What I did to learn the domain and the people in it." },
  { kicker: "Insights & Problem Definition", text: "What the problem really was, and for whom." },
  { kicker: "Product Strategy & Decisions", text: "Each decision, why, and what it was weighed against." },
  { kicker: "Execution & Collaboration", text: "Requirements, flows, and who did what." },
  { kicker: "Final Product & Outcome", text: "What shipped, the problem each feature solves, and what I learned." },
];

export type Panel = { id: string; kicker: string; title: string; blocks: Block[] };

export type BookPage = {
  id: string;
  /** Short label for the page chips. */
  chip: string;
  title: string;
  subtitle: string;
  scene: "hub" | "eoe" | "eoe-journey" | "nio-journey" | "draft";
  /** Journey pages are reached from their project page and don't get a chip of their own. */
  hidden?: boolean;
  /** The project page a journey belongs to. */
  parent?: string;
  /** The project journey: one milestone per stop on the road. */
  journey?: Milestone[];
  /** Accent used by the draft scene and the UI. */
  accent: string;
  /** Hub: the area panels. */
  panels: Panel[];
  /** Project pages that don't have their own scene yet show this summary. */
  summary?: {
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
        text: "Every project is a journey along one road with the same seven stops, so you can compare how I worked across very different products. The problem and the decisions come before the screens.",
      },
      { kind: "list", items: MILESTONE_KINDS.map((m) => ({ title: m.kicker, text: m.text })) },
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

/* --------------------------------------------------------- End of an Era (first journey) --------------------------- */
// Everything below comes from app/work/end-of-an-era/page.tsx. Gaps are todos.

const eoeJourney: Milestone[] = [
  {
    id: "overview",
    kicker: "Project Overview",
    title: "End of an Era",
    blocks: [
      { kind: "lead", text: "A legal-tech platform that guides executors through settling a loved one's estate." },
      {
        kind: "facts",
        items: [
          { label: "Role", value: "Product Development Intern" },
          { label: "When", value: "Feb – May 2026" },
          { label: "Scope", value: "Requirements and workflows for six steps of Secure & Inventory Assets" },
          { label: "Challenge", value: "Executors face legal deadlines without legal or financial training, starting either from existing records or from zero." },
          { label: "Key decisions", value: "Two tracks in one flow · balances that lock · debts carried over · every belonging tracked" },
          { label: "Delivered", value: "Six steps (10–15), each designed for both the Planner and No Planner scenarios, with a design system and component set" },
        ],
      },
      { kind: "todo", text: "Outcome: add what shipped or the feedback received. No numbers unless you have them." },
      { kind: "todo", text: "Confirm which of the key decisions were yours and which were made with the team." },
    ],
  },
  {
    id: "context",
    kicker: "Background & Context",
    title: "Where It Started",
    blocks: [
      {
        kind: "text",
        text: "Executors must inventory assets, settle debts and file taxes, often within legal deadlines and with no legal or financial background.",
      },
      {
        kind: "media",
        items: [{ src: `${E}/page-hero-v3.jpg`, alt: "End of an Era on a laptop: the Inventory Real Estate & Vehicles step", wide: true }],
      },
      { kind: "todo", text: "Add what the product and workflow looked like before your work, who the stakeholders were, and what triggered the project." },
    ],
  },
  {
    id: "discovery",
    kicker: "Research & Discovery",
    title: "Mapping an Unfamiliar Domain",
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
    id: "insights",
    kicker: "Insights & Problem Definition",
    title: "Two Starting Points",
    blocks: [
      {
        kind: "text",
        text: "Executors arrive from two very different starting points. In a Planner estate the deceased planned ahead, so records already exist. In a No Planner estate the executor starts from zero.",
      },
      {
        kind: "text",
        text: "Either way, they face legal deadlines without legal or financial training, so every step has to make clear what is required and what to do next.",
      },
      {
        kind: "list",
        items: [
          { title: "Planner estates", text: "Records already exist: the executor should confirm or update them, not re-enter them." },
          { title: "No Planner estates", text: "Nothing exists yet: every task needs one clear next action." },
          { title: "Both", text: "What is required, and what comes next, must be clear at every step." },
        ],
      },
      { kind: "todo", text: "Add the evidence behind this problem definition (user feedback, support tickets, stakeholder input) if you have it." },
    ],
  },
  {
    id: "decisions",
    kicker: "Product Strategy & Decisions",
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
    kicker: "Execution & Collaboration",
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
      {
        kind: "facts",
        items: [
          { label: "I owned", value: "Requirements and workflows for steps 10–15" },
        ],
      },
      { kind: "todo", text: "Add how you worked with engineering and stakeholders (reviews, handoff, testing), and who owned the design system." },
    ],
  },
  {
    id: "outcome",
    kicker: "Final Product & Outcome",
    title: "What We Built",
    blocks: [
      {
        kind: "text",
        text: "Six steps of Secure & Inventory Assets, designed for both scenarios, with a design system and component set.",
      },
      {
        kind: "feature",
        items: [
          {
            feature: "Two tracks, one flow",
            problem: "Executors start either from existing records (Planner) or from zero (No Planner).",
            decision: "Keep both scenarios in the same steps.",
            solution: "Planner records arrive tagged to confirm or update; every No Planner task has one next action.",
            media: { src: `${E}/realestate-planner-1.webp`, alt: "Planner estate: properties and vehicles imported from planning" },
          },
          {
            feature: "Balances that lock",
            problem: "A date-of-death valuation could change by accident.",
            decision: "Lock a confirmed balance; changing it takes a re-confirm.",
            solution: "Confirmed date-of-death balances stay locked in Track Important Accounts.",
            media: { src: `${E}/tia-planner-3.webp`, alt: "Add Account with a confirmed date-of-death balance" },
          },
          {
            feature: "Debts carried over",
            problem: "Missing documents are easy to overlook.",
            decision: "Carry credit reports over from planning and count what's missing.",
            solution: "Reports arrive attached; missing documents are counted, so the gaps are visible.",
            media: { src: `${E}/liab-planner-2.webp`, alt: "Planner: credit report pre-uploaded from planning" },
          },
          {
            feature: "Every belonging, tracked",
            problem: "Recipients and appraisal needs surface late.",
            decision: "Track value, recipient, appraisal and distribution status on each item.",
            solution: "Recipients are captured up front and appraisal needs are flagged early.",
            media: { src: `${E}/personal-noplanner-3.webp`, alt: "Belongings catalogued with appraisal and distribution status" },
          },
        ],
      },
      { kind: "todo", text: "Value: add verified outcomes for each feature (what shipped, feedback received). No numbers unless you have them." },
      { kind: "todo", text: "What I learned, and what I'd do next." },
      {
        kind: "links",
        items: [{ label: "Full case study", href: "/work/end-of-an-era" }],
      },
    ],
  },
];

/** EoE spread landmark → journey milestone it opens. */
export const EOE_SPREAD_STOPS: Record<string, number> = { start: 0, problem: 1, discovery: 2, decisions: 4, execution: 5, outcome: 6 };


/* --------------------------------------------------------------- NIO journey --------------------------------------- */

// From the NIO page (app/work/nio/page.tsx). The work is under NDA: what is told is what that page tells; every gap is
// a draft-only todo, listed in docs/book-content-checklist.md.
const nioJourney: Milestone[] = [
  {
    id: "overview",
    kicker: "Project Overview",
    title: "Two Internal Brand Platforms",
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Role", value: "Brand Management Intern (UX Design Focus)" },
          { label: "When", value: "Jun – Sep 2026" },
          { label: "My scope", value: "Coordination · Testing · Information architecture" },
          { label: "Team", value: "Brand · Engineering · Design" },
        ],
      },
      { kind: "lead", text: "Rollout, testing and information architecture for two internal NIO brand platforms." },
      { kind: "media", items: [{ src: "/images/nio/page-hero.jpg", alt: "A black NIO ET5 from above, its red light bar across the rear", wide: true }] },
      { kind: "text", text: "The work is under a non-disclosure agreement, so this journey tells what I did and how, without the screens." },
      { kind: "todo", text: "Add the problem each platform solved for the brand teams, in your own words and within the NDA." },
    ],
  },
  {
    id: "context",
    kicker: "Background & Context",
    title: "ABOVE and Brand Protocol",
    blocks: [
      { kind: "lead", text: "ABOVE is an internal brand-compliance scoring platform, rolled out across three NIO brands. Brand Protocol is an internal brand-resource platform." },
      { kind: "text", text: "I contributed to ABOVE's rollout in its later stages, and to Brand Protocol's information architecture and content organization." },
      { kind: "todo", text: "Add what triggered each project and who used each platform, if you can share it." },
    ],
  },
  {
    id: "coordination",
    kicker: "Execution & Collaboration",
    title: "Coordinating Brand and Engineering",
    blocks: [
      { kind: "lead", text: "In ABOVE's later stages I coordinated the brand and engineering teams." },
      {
        kind: "list",
        items: [
          { title: "Blockers", text: "tracked between the two teams" },
          { title: "Estimates and delivery dates", text: "tracked through to release" },
          { title: "Score submissions", text: "tracked across sub-brands" },
        ],
      },
      { kind: "text", text: "I also coordinated engineering feedback and supported product iterations and regional assessments." },
      { kind: "todo", text: "Add one example of a blocker you cleared or a trade-off you negotiated between the teams." },
    ],
  },
  {
    id: "testing",
    kicker: "Testing & Iteration",
    title: "Pre-launch Testing with 14 Brand Experts",
    blocks: [
      { kind: "lead", text: "I led pre-launch testing with 14 brand experts, then followed each issue with engineering through fix and retest." },
      {
        kind: "list",
        items: [{ title: "Invitations" }, { title: "Score submission" }, { title: "Result records" }],
      },
      { kind: "todo", text: "Add what the testing found (themes, not confidential detail) and what changed because of it." },
    ],
  },
  {
    id: "architecture",
    kicker: "Information Architecture",
    title: "Organizing Brand Protocol",
    blocks: [
      { kind: "lead", text: "For Brand Protocol, I organized brand images, logos and guidelines, and contributed to its UX discussions and information architecture." },
      { kind: "list", items: [{ title: "Brand images" }, { title: "Logos" }, { title: "Guidelines" }] },
      { kind: "todo", text: "Add how the structure was decided and what your part in it was." },
    ],
  },
  {
    id: "outcome",
    kicker: "Final Product & Outcome",
    title: "Under NDA",
    blocks: [
      { kind: "media", items: [{ src: "/images/nio/nda-3.webp", alt: "A NIO platform screen, blurred under the non-disclosure agreement", wide: true }] },
      { kind: "text", text: "The work is under a non-disclosure agreement. A case study will follow once it can be shared." },
      { kind: "todo", text: "Add the outcome you can share (launch, adoption, feedback) and what you learned." },
      { kind: "links", items: [{ label: "Project page", href: "/work/nio" }] },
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
    id: "nio",
    chip: "NIO",
    title: "NIO · Internal Brand Platforms",
    subtitle: "Rollout, testing and information architecture",
    scene: "nio-journey",
    accent: "#A8322D",
    panels: [],
    journey: nioJourney,
  },
  {
    id: "end-of-an-era",
    chip: "End of an Era",
    title: "End of an Era",
    subtitle: "A financial workflow platform · from tangled to clear",
    scene: "eoe-journey",
    accent: "#E07A5F",
    panels: [],
    journey: eoeJourney,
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
      image: {
        src: "/images/leucadia/demo-poster.jpg",
        video: "/videos/leucadia_browsing_laptop.mp4",
        alt: "Browsing the redesigned Leucadia Magazine site on a laptop",
      },
      links: [{ label: "Full case study", href: "/work/leucadia-magazine" }],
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
      image: {
        src: "/images/trip-planning/card-interior.jpg",
        alt: "The AI trip planner's live in-car interface on a car's centre screen at night: a planned La Jolla day trip with stops and route",
      },
      links: [{ label: "View website", href: tripPlanningLiveDemo, external: true }],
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
      image: { src: "/images/vegan/card-cover-v9.jpg", alt: "Val's Vegan Kitchen app on a phone held in two hands" },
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
      image: { src: "/images/loreal/card-box-v5.jpg", alt: "L'Oréal Men Duo Uniskin gift box (white) with the foundation and cleansing oil, on black" },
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
      image: {
        src: "/images/leucadia-tequila/card-poster.jpg",
        video: "/videos/tequila_laptop_showcase.mp4",
        alt: "Scrolling through the Leucadia 1875 tequila website on a laptop",
      },
      links: [{ label: "Full case study", href: "/web/leucadia-tequila" }],
    },
  },
  {
    id: "ocean-dive",
    chip: "Ocean Dive",
    title: "Ocean Dive",
    subtitle: "A pixel-art ocean quiz game",
    scene: "draft",
    accent: "#3E7FA0",
    panels: [],
    summary: {
      text: "A pixel-art ocean quiz game where players choose to be the Host or a Player.",
      image: {
        src: "/images/ocean-dive/card-poster.jpg",
        video: "/videos/ocean_dive_card.mp4",
        alt: "Ocean Dive: a pixel-art ocean quiz game where players choose Host or Player",
      },
      links: [{ label: "View website", href: "https://bubbledive-sage.vercel.app/", external: true }],
    },
  },
  {
    id: "mahjong",
    chip: "Mahjong Together",
    title: "Mahjong Together",
    subtitle: "From spectators to participants",
    scene: "draft",
    accent: "#4F7A5A",
    panels: [],
    summary: {
      role: "Team of four · competitive-space research, overall prototype design, user testing",
      when: "Fall 2026 · COGS 123 Social Computing, UC San Diego",
      text: "How might we help newcomers move from interested outsiders to confident participants in Mahjong communities? The first prototype, an AI Mahjong Coach, assumed the barrier was knowing the rules. Testing showed that teaching alone is not participation, so the team pivoted to Mahjong Together: a gradual pathway to learn, watch real games, ask in table chat, and play when ready.",
      more: [
        "Research: a 23-question survey shared through WeChat, Instagram, Rednote and personal networks. 12 of 21 respondents would hesitate to join because of unclear rules, 10 of 21 worried about slowing the game down, and 14 of 22 usually ask another player for help first.",
        "First evaluation (V1, weeks 7–8): in a classroom walkthrough, time went to explaining features, testers had few chances to act on their own, and the coach was hard to use without physical tiles.",
        "Second evaluation (V2, week 10): an in-class test with classmates and a short survey. One barrier raised was unfamiliarity with Chinese characters, so the team added tile translation: tap any tile to see its English name.",
        "Lesson: easier to understand is not the same as easier to join. Both evaluations were small, informal classroom sessions, so the findings are directions, not proof.",
      ],
      image: {
        src: "/images/mahjong/card-poster.jpg",
        video: "/videos/mahjong_together_card.mp4",
        alt: "Mahjong Together: watch a game or play Sichuan Mahjong together online",
      },
      links: [
        { label: "View website", href: "https://mahjongtogether.vercel.app/", external: true },
        { label: "Project write-up", href: "https://xil278.github.io/mahjong-together-portfolio/", external: true },
      ],
    },
  },
];
