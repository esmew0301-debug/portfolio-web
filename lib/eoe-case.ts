// End of an Era as one scrolling PM case study (the book's chapter panel). Sources: app/work/end-of-an-era/page.tsx
// (scope, steps 10–15, the four key features), the facts already confirmed for the book (role, dates, team, 20+ tasks,
// about one-third of the product), Esme's own account of her responsibilities, and what each screen in
// public/images/eoe visibly shows. Nothing here is a metric or an outcome that the materials don't state; gaps are todos.

import type { Media, Milestone } from "@/lib/book-content";

const E = "/images/eoe";
const P = "Planner";
const N = "Non-Planner";
const shot = (name: string, tag: string, caption: string): Media => ({ src: `${E}/${name}.webp`, alt: `${tag}: ${caption}`, caption, tag });

/** Every screen, step by step, Planner and Non-Planner side by side where both exist. Captions say what the screen shows. */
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
    title: "Find All Real Accounts",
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
    title: "Track Important Accounts",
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
    title: "Identify Liabilities & Creditors",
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
    title: "Inventory Real Estate & Vehicles",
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
    title: "Personal & Digital Property",
    items: [
      shot("personal-noplanner-1", N, "No belongings or digital assets yet; categories to start from"),
      shot("personal-noplanner-2", N, "Add Jewelry and Watches: value, recipient, appraisal, distribution status"),
      shot("personal-noplanner-3", N, "Belongings catalogued, with appraisal and distribution status"),
    ],
  },
  {
    n: "Step 15",
    title: "Business Interests & Appraisals",
    items: [shot("business-noplanner-2", N, "Which assets need a professional valuation, tracked to a confirmed value")],
  },
];

export const EOE_SCREEN_COUNT = GALLERY.reduce((n, g) => n + g.items.length, 0);

export const eoeStory: Milestone[] = [
  {
    id: "overview",
    nav: "Overview",
    bare: true,
    kicker: "Project Overview",
    title: "End of an Era",
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Product", value: "End of an Era · legal-tech platform for settling an estate · San Diego" },
          { label: "Role", value: "Product Development Intern · core member of the product and design team" },
          { label: "When", value: "Feb – May 2026" },
          { label: "My scope", value: "Six steps (10–15) of Secure & Inventory Assets, for Planner and Non-Planner estates" },
        ],
      },
      {
        kind: "lead",
        text: "When someone dies, the executor has to inventory everything they owned and owed, often under legal deadlines and with no legal or financial background. Some executors inherit organised records; others start with nothing. I helped define how one product could guide both.",
      },
      { kind: "media", items: [{ src: `${E}/cover.jpg`, alt: "End of an Era on screen: the Secure & Inventory Assets stage", wide: true }] },
      {
        kind: "bullets",
        heading: "What I did",
        items: [
          "Coordinated requirements with the founder and the engineers.",
          "Ran weekly progress meetings and reported progress.",
          "Translated business requirements into product requirements.",
          "Mapped the domain in mind maps and user flows.",
          "Planned the product experience and defined the Planner and Non-Planner journeys.",
          "Coordinated execution, and supported the interface design.",
        ],
      },
    ],
  },
  {
    id: "problem",
    nav: "Problem",
    kicker: "The Business Problem",
    title: "Settling an Estate Without a Map",
    blocks: [
      {
        kind: "text",
        text: "Executors must inventory assets, settle debts and file taxes, often within legal deadlines and with no legal or financial background. The platform turns that into a guided workflow of 20+ interconnected tasks, many of which depend on a document or a decision from another.",
      },
      {
        kind: "list",
        items: [
          { title: "Who it’s for", text: "Executors settling a loved one’s estate, usually doing it for the first time." },
          { title: "What they face", text: "20+ interconnected tasks under legal deadlines: find the documents, record every account, debt, property and belonging, and track each one to settlement." },
          { title: "My part of it", text: "Secure & Inventory Assets, steps 10 to 15, about one-third of the product: finding the documents, then recording accounts, debts, property, belongings and business interests." },
          { title: "The complication", text: "Executors arrive from two very different starting points, and the same steps have to work for both." },
        ],
      },
      {
        kind: "media",
        items: [
          {
            src: `${E}/sitemap.webp`,
            alt: "Map of the Secure & Inventory stage: six asset categories, the legal documents to locate, and the fields each account must record",
            caption: "The stage I mapped before writing requirements: six categories, the documents to find, and what every account must record",
            wide: true,
          },
        ],
      },
      { kind: "todo", text: "What triggered this part of the product (a launch plan, user feedback, the founder’s roadmap), if you can say." },
    ],
  },
  {
    id: "users",
    nav: "Planners vs. Non-Planners",
    kicker: "Two Starting Points",
    title: "Planners and Non-Planners",
    blocks: [
      {
        kind: "text",
        text: "Mapping the tasks made one thing clear: executors don’t differ in what they have to do, but in how much already exists when they start.",
      },
      {
        kind: "compare",
        columns: [
          {
            label: P,
            title: "The deceased planned ahead",
            text: "Their documents, accounts, debts and property were already recorded in the platform’s planning phase. The executor’s job is to check that the records are still right on the date of death, update what changed, and add anything new.",
            media: { src: `${E}/find-planner-1.webp`, alt: "Planner: the document checklist with planning files already attached", caption: "Files arrive already attached" },
          },
          {
            label: N,
            title: "Starting from nothing",
            text: "Nothing was prepared. The executor first has to discover what exists (which documents, which accounts, which debts) and record it, without knowing what to look for.",
            media: { src: `${E}/find-noplanner-1.webp`, alt: "Non-Planner: the Find All Real Accounts checklist at 0 of 8", caption: "Starts at 0 of 8" },
          },
        ],
        rows: [
          { label: "Needs most", a: "To trust and verify what’s there, without re-entering it", b: "To know what to look for, and what to do next" },
          { label: "Main risk", a: "A record that was right at planning time, but wrong on the date of death", b: "Missing an account, a debt or a document entirely" },
          { label: "Documents", a: "Pre-uploaded during planning, marked as such; newer files sit beside them", b: "Eight document tasks to work through, each with its own upload" },
          { label: "Accounts", a: "Imported with the actions still needed; the date-of-death balance is confirmed, then locked", b: "Empty, with category cards (accounts, investments, retirement…) to start from" },
          { label: "Debts", a: "The credit report arrives attached", b: "Pull Credit Reports starts with nothing uploaded" },
          { label: "Overview", a: "Finished steps say “files from planning” and offer Review/Edit", b: "Each step offers Start, with an estimated time" },
        ],
        shared: "Shared by both: the same steps 10–15 in the same order, the same task dependencies, the same fields for each record, and one design system.",
      },
      {
        kind: "pm",
        problem: "One set of steps had to serve an executor with organised records and one with nothing, without slowing down the first or abandoning the second.",
        approach: "Keep one flow and change only each step’s starting state: Planner steps open on imported records to verify; Non-Planner steps open on an empty state that says what to look for, with one clear next action.",
        why: "Both groups face the same tasks, documents and legal dependencies. Only what already exists differs, so that is the only thing that should differ in the product.",
        execution: [
          "Traced every task in steps 10–15 through both starting points.",
          "Defined both journeys step by step: what each one sees first, what it must do, and when the step counts as complete.",
          "Specified the shared fields once, so a record means the same thing whichever way it got there.",
        ],
        result: "Every step from 10 to 15 was designed in both versions, side by side, within one product.",
      },
      { kind: "todo", text: "The evidence behind the two-group split (user interviews, founder input, support questions), if you have it." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "My Decisions",
    title: "Four Decisions That Shaped the Steps",
    blocks: [
      {
        kind: "decision",
        title: "One flow, two starting states",
        decision: "Planner and Non-Planner estates go through the same steps in the same order; only the starting state of each step differs.",
        why: "Every task, and what it depends on, is defined once and holds for both. Nobody is forced to start over, and nobody is left without a next step.",
        media: [{ src: `${E}/realestate-planner-1.webp`, alt: "Planner: properties and vehicles imported from planning, with status tags", caption: "Planner records arrive tagged, ready to confirm" }],
      },
      {
        kind: "decision",
        title: "Balances that lock",
        decision: "A confirmed date-of-death balance locks. Changing it takes an explicit update and a fresh confirmation.",
        why: "The date-of-death value is what later valuation and settlement rely on, so it shouldn’t change by accident.",
        media: [{ src: `${E}/tia-planner-3.webp`, alt: "Add Account with a confirmed, locked date-of-death balance", caption: "A confirmed balance locks" }],
      },
      {
        kind: "decision",
        title: "Make the gaps visible",
        decision: "Planning documents carry over attached, and each step counts its documents (for example 2/7 uploaded), so what’s missing is visible.",
        why: "A missing credit report or loan statement is easy to overlook, and it holds up the later steps that depend on it.",
        media: [{ src: `${E}/liab-planner-2.webp`, alt: "Planner: credit report pre-uploaded from planning", caption: "The credit report arrives attached" }],
      },
      {
        kind: "decision",
        title: "Every belonging, tracked to distribution",
        decision: "Each item records its value, intended recipient, appraisal need and distribution status.",
        why: "Recipients are captured up front and appraisal needs are flagged early, instead of surfacing at distribution.",
        media: [{ src: `${E}/personal-noplanner-3.webp`, alt: "Belongings catalogued with appraisal and distribution status", caption: "Appraisal and distribution status on every item" }],
      },
      { kind: "todo", text: "Which of these decisions were yours, and which were made with the founder or the team. Alternatives considered and trade-offs for each decision." },
    ],
  },
  {
    id: "rationale",
    nav: "Rationale",
    kicker: "Strategic Rationale",
    title: "Why One Flow, Not Two",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "The work is the same", text: "Whatever the starting point, the executor has to find the same documents and record the same accounts, debts and property before the estate can move on." },
          { title: "Dependencies don’t fork", text: "A document a later task needs, or a balance a valuation relies on, works the same way in both scenarios, because both share the steps." },
          { title: "One definition per record", text: "An account entered by a Non-Planner and one imported from planning have the same fields and statuses, so later stages can treat them alike." },
        ],
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution",
    title: "From Requirements to Six Designed Steps",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Requirements", text: "Coordinated requirements with the founder and the engineers, and translated the business requirements into product requirements for each step." },
          { title: "Mapping", text: "Mind maps of the stage and user flows for both journeys, before any screen was designed." },
          { title: "Weekly rhythm", text: "Ran weekly progress meetings and reported progress; prototypes were reviewed with the founder, the engineers and the other interns, and feedback went into the next version." },
          { title: "Design support", text: "Supported the interface design, within one design system and component set." },
        ],
      },
      { kind: "subhead", text: "Step by step" },
      {
        kind: "stepcase",
        n: "Step 10",
        title: "Find All Real Accounts",
        problem: "Before anything can be recorded, the executor has to find the legal documents: the will, trust documents, power of attorney, healthcare directives, deeds and titles, vital records.",
        decision: "Eight document tasks, each with its own upload and Mark as Complete. Non-Planner starts at 0 of 8; Planner files arrive already attached and labelled as uploaded during planning.",
        how: ["A progress bar counts tasks done and documents uploaded.", "A newer file sits next to a planning file instead of replacing it.", "Contact the Attorney and Check Other Sources cover where else to look."],
        media: [shot("find-noplanner-1", N, "Starts at 0 of 8 tasks"), shot("find-planner-4", P, "Planning and new files side by side")],
      },
      {
        kind: "stepcase",
        n: "Step 11",
        title: "Track Important Accounts",
        problem: "Accounts and income have to be recorded with their value on the date of death, and that value must not drift once it’s confirmed.",
        decision: "Accounts and income sources share one form; a confirmed date-of-death balance locks and needs a re-confirm to change.",
        how: ["Non-Planner: empty, with categories to start from.", "Planner: accounts imported with the actions still needed.", "Income sources track frequency, whether they were active, and the action required."],
        media: [shot("tia-noplanner-1", N, "No accounts or income yet"), shot("tia-planner-1", P, "Accounts imported from planning")],
      },
      {
        kind: "stepcase",
        n: "Step 12",
        title: "Identify Liabilities & Creditors",
        problem: "Debts are easy to miss, and an unknown debt can hold up the whole settlement.",
        decision: "Eight debt tasks, starting from the credit report. Planner reports arrive attached; documents are counted so the gaps show.",
        how: ["Mortgages and vehicle loans are recorded against the property or vehicle they belong to.", "Medical bills carry their own status (pending, self-pay)."],
        media: [shot("liab-noplanner-2", N, "Pull Credit Reports, nothing uploaded"), shot("liab-planner-2", P, "Credit report pre-uploaded")],
      },
      {
        kind: "stepcase",
        n: "Step 13",
        title: "Inventory Real Estate & Vehicles",
        problem: "Each property and vehicle has to be valued and made ready to transfer, and its status has to be clear at a glance.",
        decision: "Every property and vehicle carries status tags (title, loan, insurance, transfer readiness) on its card.",
        media: [shot("realestate-noplanner-1", N, "Empty: no properties or vehicles"), shot("realestate-planner-1", P, "Imported with status tags")],
      },
      {
        kind: "stepcase",
        n: "Step 14",
        title: "Personal & Digital Property",
        problem: "Belongings and digital assets are easy to lose track of, and who receives them is often decided late.",
        decision: "Each item records value, intended recipient, appraisal need and distribution status.",
        media: [shot("personal-noplanner-1", N, "Belongings and digital assets, empty"), shot("personal-noplanner-3", N, "Catalogued, with status")],
      },
      {
        kind: "stepcase",
        n: "Step 15",
        title: "Business Interests & Appraisals",
        problem: "Some assets need a professional valuation before they can be settled or distributed.",
        decision: "One view of which assets need an appraisal, tracked to a confirmed value.",
        media: [shot("business-noplanner-1", N, "Steps 10–15 in the stage overview"), shot("business-noplanner-2", N, "Appraisal tracking")],
      },
      { kind: "todo", text: "One example of something that changed after a weekly review." },
    ],
  },
  {
    id: "results",
    nav: "Results",
    kicker: "Results",
    title: "What We Delivered",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Six steps, two journeys", text: "Steps 10–15 of Secure & Inventory Assets, each defined and designed for both Planner and Non-Planner estates." },
          { title: "Requirements and flows", text: "Product requirements, task dependencies and user flows for the stage." },
          { title: "A shared system", text: "A design system and component set the steps are built from." },
          { title: `${EOE_SCREEN_COUNT} designed screens`, text: "Every step, in both journeys, collected in the gallery below." },
        ],
      },
      { kind: "todo", text: "What shipped and any feedback received. No numbers unless you have them." },
      { kind: "todo", text: "What you learned, and what you’d do next." },
    ],
  },
  {
    id: "design",
    nav: "Design",
    kicker: "Supporting Design Evidence",
    title: "The Components Behind the Steps",
    blocks: [
      {
        kind: "text",
        text: "The steps share one set of components: category cards, the document checklist in its four states, buttons, step tags, checkboxes and radio buttons.",
      },
      {
        kind: "media",
        items: [
          { src: `${E}/components-cards.webp`, alt: "Category cards and the document checklist bubble in its four states", caption: "Cards and the checklist bubble" },
          { src: `${E}/components-buttons.webp`, alt: "Buttons in their states, step tags, checkboxes and radio buttons", caption: "Buttons, tags and controls" },
        ],
      },
      { kind: "todo", text: "Who owned the design system and component set." },
    ],
  },
  {
    id: "gallery",
    nav: "Full Gallery",
    kicker: "Full Product Gallery",
    title: `Every Screen, Step by Step`,
    blocks: [
      { kind: "text", text: "All the screens for steps 10–15, grouped by step. Swipe or use the arrows; each screen is tagged Planner or Non-Planner." },
      ...GALLERY.map((g) => ({ kind: "gallery" as const, device: "desktop" as const, title: `${g.n} · ${g.title}`, items: g.items })),
      { kind: "links", items: [{ label: "Classic case study", href: "/work/end-of-an-era" }] },
    ],
  },
];
