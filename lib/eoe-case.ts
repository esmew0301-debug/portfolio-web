// End of an Era as one scrolling PM case study (the book's chapter panel). Source of truth: the classic page
// app/work/end-of-an-era/page.tsx (scope, mind map, steps 10–15, the four key features), plus the facts already
// confirmed for the book (role, dates, 20+ tasks, about one-third of the product), Esme's own account of her
// responsibilities, and what each screen in public/images/eoe visibly shows. Nothing here is a metric or an outcome the
// materials don't state; gaps are todos.
//
// Order: problem and context → mind map and user flows → the Planner experience → the Non-Planner experience → the
// decisions behind the two → working with the engineers and the owner → execution and outcomes → every remaining
// screen in a final gallery. Each screen appears once: the gallery leaves out the ones shown above it.

import type { Media, Milestone } from "@/lib/book-content";

const E = "/images/eoe";
const P = "Planner";
const N = "No Planner";
const shot = (name: string, tag: string, caption: string): Media => ({ src: `${E}/${name}.webp`, alt: `${tag}: ${caption}`, caption, tag });

/** Every screen, step by step, Planner and No Planner side by side where both exist. Captions say what the screen shows. */
const GALLERY: { n: string; title: string; items: Media[] }[] = [
  {
    n: "Overview",
    title: "Secure & Inventory Assets",
    items: [
      shot("business-noplanner-1", N, "The stage overview: steps 10–15, each with its status and next action"),
      shot("liab-planner-9", P, "The same overview for a Planner estate: steps 10 and 11 marked “files from planning”, Review/Edit instead of Start"),
      shot("liab-noplanner-10", N, "Overview while step 12 is in progress"),
    ],
  },
  {
    n: "Step 10",
    title: "Identify financial accounts",
    items: [
      shot("find-noplanner-1", N, "The checklist: eight document tasks, 0 of 8 done"),
      shot("find-noplanner-2", N, "Find the Will & Codicils: an empty upload step"),
      shot("find-noplanner-3", N, "A file chosen, waiting for Confirm & Add File"),
      shot("find-noplanner-4", N, "Uploaded and marked complete"),
      shot("find-noplanner-5", N, "The next task opens: Find Living Trust Documents"),
      shot("find-planner-1", P, "The same checklist with planning files already attached"),
      shot("find-planner-2", P, "The will, pre-uploaded during planning"),
      shot("find-planner-3", P, "Adding a newer file next to the planning one"),
      shot("find-planner-4", P, "Pre-uploaded and newly uploaded files, side by side"),
    ],
  },
  {
    n: "Step 11",
    title: "Record and verify account balances",
    items: [
      shot("tia-noplanner-1", N, "No accounts or income sources yet; categories to start from"),
      shot("tia-noplanner-2", N, "Add Account, with a Confirm Balance action"),
      shot("tia-noplanner-3", N, "Account types: checking, savings, money market, certificates of deposit"),
      shot("tia-noplanner-4", N, "A savings account recorded; income sources still empty"),
      shot("tia-noplanner-5", N, "Add Income"),
      shot("tia-noplanner-6", N, "Add Income: frequency, active status, required action and claim status"),
      shot("tia-noplanner-7", N, "Income sources recorded"),
      shot("tia-planner-1", P, "Accounts imported from planning, each with the actions still needed"),
      shot("tia-planner-2", P, "Confirming an imported account’s date-of-death balance"),
      shot("tia-planner-3", P, "The confirmed balance locks"),
      shot("tia-planner-4", P, "Editing a confirmed balance asks for an update…"),
      shot("tia-planner-5", P, "…and a fresh confirmation"),
      shot("tia-planner-6", P, "The new balance, confirmed and locked again"),
      shot("tia-planner-7", P, "Income sources carried over from planning"),
      shot("tia-planner-8", P, "Add Income"),
      shot("tia-planner-9", P, "Income sources listed"),
    ],
  },
  {
    n: "Step 12",
    title: "Identify debts and creditors",
    items: [
      shot("liab-noplanner-1", N, "The debts checklist: eight tasks, 0 of 8 done"),
      shot("liab-noplanner-2", N, "Pull Credit Reports: nothing uploaded"),
      shot("liab-noplanner-3", N, "A credit report chosen, waiting for Confirm & Add File"),
      shot("liab-noplanner-4", N, "The report uploaded"),
      shot("liab-noplanner-5", N, "Mortgage & Property Loans: two properties recorded"),
      shot("liab-noplanner-6", N, "Adding a property and its loan"),
      shot("liab-noplanner-7", N, "Adding a vehicle and its loan"),
      shot("liab-noplanner-8", N, "Vehicles recorded, with or without a loan"),
      shot("liab-noplanner-9", N, "Medical bills recorded, each with its status"),
      shot("liab-planner-1", P, "The checklist with planning files attached"),
      shot("liab-planner-2", P, "The credit report, pre-uploaded from planning"),
      shot("liab-planner-3", P, "A second report added next to it"),
      shot("liab-planner-4", P, "Adding a property loan"),
      shot("liab-planner-5", P, "Properties and loans listed"),
      shot("liab-planner-6", P, "Adding a vehicle loan"),
      shot("liab-planner-7", P, "Vehicles listed"),
      shot("liab-planner-8", P, "Medical bills listed"),
    ],
  },
  {
    n: "Step 13",
    title: "Inventory property and vehicles",
    items: [
      shot("realestate-noplanner-1", N, "No properties or vehicles yet; categories to start from"),
      shot("realestate-noplanner-2", N, "Add Primary Residence: ownership, mortgage, property tax, transfer readiness"),
      shot("realestate-noplanner-3", N, "A property recorded; vehicles still empty"),
      shot("realestate-noplanner-4", N, "Add Vehicle: title, loan, insurance, transfer readiness"),
      shot("realestate-noplanner-5", N, "Property and vehicle recorded, each with its status"),
      shot("realestate-planner-1", P, "Properties and vehicles imported from planning, with status tags"),
    ],
  },
  {
    n: "Step 14",
    title: "Inventory personal and digital assets",
    items: [
      shot("personal-noplanner-1", N, "No belongings or digital assets yet; categories to start from"),
      shot("personal-noplanner-2", N, "Add Jewelry and Watches: value, recipient, appraisal, distribution status"),
      shot("personal-noplanner-3", N, "Belongings catalogued, with appraisal and distribution status"),
    ],
  },
  {
    n: "Step 15",
    title: "Track business interests and valuations",
    items: [shot("business-noplanner-2", N, "Which assets need a professional valuation, tracked to a confirmed value")],
  },
];

export const EOE_SCREEN_COUNT = GALLERY.reduce((n, g) => n + g.items.length, 0);

/** The screens the sections show; the gallery holds the rest. */
const USED = new Set([
  "business-noplanner-1",
  "realestate-planner-1",
  "tia-planner-1",
  "find-noplanner-1",
  "tia-noplanner-1",
  "tia-planner-3",
  "liab-planner-2",
  "personal-noplanner-3",
]);
const pick = (name: string) => GALLERY.flatMap((g) => g.items).find((m) => m.src === `${E}/${name}.webp`)!;

export const eoeStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "Problem & Context",
    title: "Settling an Estate Without a Map",
    blocks: [
      {
        kind: "text",
        text: "When someone dies, the executor has to inventory everything they owned and owed, pay debts, and file taxes, often on legal deadlines and without a legal or financial background. The platform breaks that into a guided workflow of 20+ connected tasks, many of which depend on a document or decision from another.",
      },
      {
        kind: "list",
        items: [
          { title: "Who it’s for", text: "Executors settling a loved one’s estate, usually for the first time." },
          { title: "My part of it", text: "Requirements and workflows for Secure & Inventory Assets, steps 10 to 15, about one-third of the product: finding documents, then recording accounts, debts, property, belongings, and business interests." },
          { title: "The complication", text: "Executors start from two very different places: Planner (the deceased completed an estate plan) or No Planner (nothing was prepared). The same steps have to work for both." },
        ],
      },
      { kind: "media", items: [pick("business-noplanner-1")] },
      { kind: "todo", text: "What triggered this part of the product (a launch plan, user feedback, the owner’s roadmap), if you can say." },
    ],
  },
  {
    id: "mapping",
    nav: "Mind Map",
    kicker: "Mind Map & User Flows",
    title: "Mapping the Stage Before Designing",
    blocks: [
      {
        kind: "text",
        text: "Estate settlement was new to me, so before writing requirements I mapped the Secure & Inventory stage: six asset categories, the documents to locate, and what each account needs to record. From the map, I drew the user flows for both starting points, task by task.",
      },
      {
        kind: "media",
        items: [
          {
            src: `${E}/mindmap.webp`,
            alt: "Mind map of the Secure & Inventory stage: six asset categories, the legal documents to locate, and the fields each account must record",
            caption: "The mind map: six categories, the documents to find, and what every account needs to record. Enlarge to read it.",
          },
        ],
      },
      { kind: "todo", text: "The user-flow diagrams themselves aren’t in the repo. Add an export of one or two (for example the Planner and No Planner flow for step 11) if you can share them." },
    ],
  },
  {
    id: "planner",
    nav: "Planner",
    kicker: "The Planner Path",
    title: "Verify What’s Already There",
    blocks: [
      {
        kind: "text",
        text: "The deceased planned ahead, so documents, accounts, debts, and property were already recorded during the platform’s planning phase. The executor checks that each record is still accurate as of the date of death, updates what changed, and adds anything new, without re-entering everything.",
      },
      {
        kind: "list",
        items: [
          { title: "Records arrive tagged", text: "Imported accounts, properties and vehicles carry a status and the actions still needed." },
          { title: "Documents carry over", text: "Planning files arrive attached and labeled. A newer file is added beside them instead of replacing them." },
          { title: "Review, not Start", text: "In the overview, finished steps say “files from planning” and offer Review/Edit." },
        ],
      },
      { kind: "media", items: [pick("tia-planner-1"), pick("realestate-planner-1")] },
    ],
  },
  {
    id: "nonplanner",
    nav: "No Planner",
    kicker: "The No Planner Path",
    title: "Know What to Look For",
    blocks: [
      {
        kind: "text",
        text: "Nothing was prepared. The executor first has to find out what exists (which documents, accounts, and debts) and record it, often without knowing what to look for.",
      },
      {
        kind: "list",
        items: [
          { title: "A checklist to work through", text: "Eight document tasks, each with its own upload and Mark as Complete, starting at 0 of 8." },
          { title: "Empty states that guide", text: "Category cards (accounts, investments, retirement…) show where to start, with one clear next action." },
          { title: "Start, with an estimate", text: "In the overview, each step offers Start, with an estimated time." },
        ],
      },
      { kind: "media", items: [pick("find-noplanner-1"), pick("tia-noplanner-1")] },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "Two Paths, One Workflow",
    blocks: [
      {
        kind: "compare",
        columns: [
          { label: P, title: "The deceased planned ahead", text: "Trust and verify what’s there." },
          { label: N, title: "Starting from nothing", text: "Find out what exists, then record it." },
        ],
        rows: [
          { label: "Needs most", a: "To trust and verify what’s there, without re-entering it", b: "To know what to look for, and what to do next" },
          { label: "Main risk", a: "A record that was right at planning time, but wrong on the date of death", b: "Missing an account, a debt or a document entirely" },
          { label: "Documents", a: "Pre-uploaded during planning, marked as such", b: "Eight document tasks, each with its own upload" },
          { label: "Overview", a: "Review/Edit, “files from planning”", b: "Start, with an estimated time" },
        ],
        shared: "Shared by both: steps 10–15 in the same order, the same task dependencies, the same fields for each record, and one design system.",
      },
      {
        kind: "pm",
        problem: "One set of steps had to serve an executor with organized records and one with nothing, without slowing down the first or leaving the second behind.",
        approach: "Executors with a completed estate plan start with imported records. Those without a plan begin with an empty checklist. Both follow the same guided workflow.",
        why: "Both groups face the same tasks, documents, and legal dependencies. Only what already exists is different, so that’s the only thing the product changes. An account entered by hand has the same fields as one imported from planning, so later stages treat them the same way.",
        execution: [
          "Traced every task in steps 10–15 through both starting points.",
          "Defined both paths step by step: what the executor sees first, what they need to do, and when the step counts as complete.",
          "Specified the shared fields once, so a record means the same thing however it was entered.",
        ],
        result: "Steps 10 to 15 were each defined for both paths, side by side, in one product.",
      },
      {
        kind: "decision",
        title: "Protecting confirmed balances",
        decision: "Once an account’s date-of-death balance is confirmed, it stays locked unless the executor deliberately edits and reconfirms it.",
        why: "Later valuation and settlement steps rely on the date-of-death value, so it shouldn’t change by accident.",
        media: [pick("tia-planner-3")],
      },
      {
        kind: "decision",
        title: "Carrying financial records forward",
        decision: "Credit reports and supporting documents from the planning stage carry over automatically. Missing files remain visible so executors know what still needs attention.",
        why: "A missing credit report or loan statement is easy to overlook, and it holds up the later steps that depend on it.",
        media: [pick("liab-planner-2")],
      },
      {
        kind: "decision",
        title: "Tracking personal assets",
        decision: "Each item records its estimated value, intended recipient, appraisal status, and distribution progress.",
        why: "Capturing recipients up front and flagging appraisals early keeps those questions from surfacing at distribution.",
        media: [pick("personal-noplanner-3")],
      },
      { kind: "todo", text: "Which of these decisions were yours, and which were made with the owner or the team; alternatives considered. The evidence behind the two-group split (interviews, owner input), if any." },
    ],
  },
  {
    id: "collaboration",
    nav: "Collaboration",
    kicker: "Working With the Engineers and the Owner",
    title: "Requirements In, Structured Workflows Out",
    blocks: [
      {
        kind: "text",
        text: "I was a core member of the design team, working between the engineers and the business owner.",
      },
      {
        kind: "list",
        items: [
          { title: "Requirements", text: "Gathered and clarified requirements with the engineers and the owner, and turned them into structured workflows for each step." },
          { title: "Engineering", text: "Worked with the engineers on what each step needed and how its tasks depend on one another." },
          { title: "Weekly reporting", text: "Reported progress and open tasks to the owner every week." },
          { title: "Documentation", text: "Mind maps, user flows, and the Planner and No Planner paths, documented step by step." },
        ],
      },
      { kind: "todo", text: "One example of something that changed after a weekly review with the owner or the engineers." },
    ],
  },
  {
    id: "execution",
    nav: "Outcomes",
    kicker: "Execution & Outcomes",
    title: "Six Steps, Two Paths",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Step 10 · Identify financial accounts", text: "Locate the key estate documents, such as the will and trust papers, through an eight-task checklist. No Planner starts empty; Planner files are already attached." },
          { title: "Step 11 · Record and verify account balances", text: "Record each account and income source and confirm its date-of-death balance. No Planner starts from account categories; Planner accounts are imported." },
          { title: "Step 12 · Identify debts and creditors", text: "List what the estate owes, from credit reports to loans and medical bills. No Planner starts at 0 of 8 tasks; Planner debts are imported." },
          { title: "Step 13 · Inventory property and vehicles", text: "Record each property and vehicle with its loan, insurance, and transfer status. No Planner adds them one by one; Planner records arrive tagged." },
          { title: "Step 14 · Inventory personal and digital assets", text: "Catalog belongings and digital assets, starting from category cards, with an appraisal and recipient for each." },
          { title: "Step 15 · Track business interests and valuations", text: "Flag which assets need a professional valuation, and follow each one until its value is confirmed." },
        ],
      },
      { kind: "subhead", text: "What was delivered" },
      {
        kind: "list",
        items: [
          { title: "Requirements and flows", text: "Product requirements, task dependencies and user flows for steps 10–15." },
          { title: "Both paths", text: "Every step defined and designed for Planner and No Planner estates." },
          { title: `${EOE_SCREEN_COUNT} designed screens`, text: "Built from one design system and component set; the ones not shown above are in the gallery below." },
        ],
      },
      { kind: "todo", text: "What shipped and any feedback received (no numbers unless you have them); what you learned." },
    ],
  },
  {
    id: "gallery",
    nav: "Gallery",
    kicker: "Gallery",
    title: "The Remaining Screens",
    blocks: [
      { kind: "text", text: "The other screens for steps 10–15, by step, and the components they share. Each is tagged Planner or No Planner." },
      ...GALLERY.map((g) => ({ ...g, items: g.items.filter((m) => !USED.has(m.src.slice(E.length + 1, -5))) }))
        .filter((g) => g.items.length)
        .map((g) => ({ kind: "gallery" as const, device: "desktop" as const, title: `${g.n} · ${g.title}`, items: g.items })),
      {
        kind: "gallery",
        device: "desktop",
        title: "Components",
        items: [
          { src: `${E}/components-cards.webp`, alt: "Category cards and the document checklist bubble in its four states", caption: "Cards and the checklist bubble" },
          { src: `${E}/components-buttons.webp`, alt: "Buttons in their states, step tags, checkboxes and radio buttons", caption: "Buttons, tags and controls" },
        ],
      },
    ],
  },
];
