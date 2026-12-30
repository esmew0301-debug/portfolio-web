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
    title: "The Complexity of Estate Settlement",
    blocks: [
      {
        kind: "text",
        text: "An executor has to inventory everything a person owned and owed, pay the debts, and file the taxes, often under legal deadlines and without legal or financial training. End of an Era organizes this work into more than 20 connected tasks, many of which can’t start until another provides a document or a decision.",
      },
      {
        kind: "list",
        items: [
          { title: "Who it’s for", text: "Executors settling a loved one’s estate, usually for the first time." },
          { title: "My Scope", text: "Requirements and workflows for Secure & Inventory Assets, steps 10 to 15, about one-third of the product. This stage covers estate documents, accounts, debts, property, belongings, and business interests." },
          { title: "The Product Challenge", text: "Some estates come with a completed plan (Planner). Others have no records at all (No Planner). The same six steps had to support both." },
        ],
      },
      { kind: "media", items: [pick("business-noplanner-1")] },
      { kind: "todo", text: "What triggered this part of the product (a launch plan, user feedback, the founder’s roadmap), if you can say." },
    ],
  },
  {
    id: "mapping",
    nav: "Mind Map",
    kicker: "Mind Map & User Flows",
    title: "Mapping Requirements and Task Dependencies",
    blocks: [
      {
        kind: "text",
        text: "Estate settlement was new to me, so I mapped the stage before writing requirements. The map lists six asset categories, the legal documents an executor has to locate, and the information each account must record. From there, I worked out which tasks depend on others and drew the user flows for Planner and No Planner estates.",
      },
      {
        kind: "media",
        items: [
          {
            src: `${E}/mindmap.webp`,
            alt: "Mind map of the Secure & Inventory stage: six asset categories, the legal documents to locate, and the fields each account must record",
            caption: "Mind map of the Secure & Inventory stage. Enlarge to read it.",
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
    title: "Reviewing Existing Records",
    blocks: [
      {
        kind: "text",
        text: "When the deceased completed a plan, documents, accounts, debts, and property are already in the platform. The executor confirms that each record was accurate on the date of death, updates what has changed, and adds anything missing.",
      },
      {
        kind: "list",
        items: [
          { title: "Imported records", text: "Accounts, properties, and vehicles show their current status and any actions still needed." },
          { title: "Planning documents", text: "Files from planning are already attached and labeled. A newer version is added next to the original instead of replacing it." },
          { title: "Review/Edit", text: "In the overview, steps with imported records are marked “files from planning” and open for review." },
        ],
      },
      { kind: "media", items: [pick("tia-planner-1"), pick("realestate-planner-1")] },
    ],
  },
  {
    id: "nonplanner",
    nav: "No Planner",
    kicker: "The No Planner Path",
    title: "Building the Inventory from Scratch",
    blocks: [
      {
        kind: "text",
        text: "Without a plan, the executor has to find out which documents, accounts, and debts exist before recording them. The workflow therefore names what to look for at each step.",
      },
      {
        kind: "list",
        items: [
          { title: "Document checklist", text: "Eight tasks, each with its own upload and a Mark as Complete action. Progress starts at 0 of 8." },
          { title: "Guided empty states", text: "Before anything is recorded, category cards such as accounts, investments, and retirement suggest where to begin." },
          { title: "Time estimates", text: "In the overview, each step shows a Start button and an estimated time." },
        ],
      },
      { kind: "media", items: [pick("find-noplanner-1"), pick("tia-noplanner-1")] },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "One Workflow for Both Paths",
    blocks: [
      {
        kind: "compare",
        columns: [
          { label: P, title: "An estate plan exists", text: "Review and update recorded information." },
          { label: N, title: "No plan exists", text: "Complete each required task from scratch." },
        ],
        rows: [
          { label: "Needs most", a: "To confirm records without entering them again", b: "To know what to look for and in what order" },
          { label: "Main risk", a: "A record that was no longer accurate on the date of death", b: "An account, debt, or document that is never found" },
          { label: "Documents", a: "Uploaded during planning and labeled", b: "Eight document tasks, each with its own upload" },
          { label: "Overview", a: "Review/Edit, “files from planning”", b: "Start, with an estimated time" },
        ],
        shared: "Shared by both: the order of steps 10–15, the task dependencies, the fields in each record, and the design system.",
      },
      {
        kind: "pm",
        problem: "An executor with organized records shouldn’t have to enter them again. An executor with none needs detailed guidance.",
        approach: "Executors with an existing estate plan can review and update previously recorded information, while those without a plan are guided through the required tasks from scratch. Both paths share the same underlying workflow, avoiding unnecessary duplication while accommodating different levels of preparation.",
        why: "The tasks and legal dependencies are the same with or without a plan. Only the starting information differs. Because an account entered by hand has the same fields as an imported one, later stages can handle both in the same way.",
        execution: [
          "Traced each task in steps 10–15 for both paths.",
          "Defined what the executor sees first, what they need to do, and when each step is complete.",
          "Specified one set of fields for each type of record.",
        ],
        result: "Requirements and flows for all six steps, covering both paths. The design is intended to reduce duplicate entry; that benefit hasn’t been measured.",
      },
      {
        kind: "decision",
        title: "Protecting confirmed balances",
        decision: "Once an account’s date-of-death balance is confirmed, it stays locked unless the executor deliberately edits and reconfirms it.",
        why: "Later valuation and settlement steps use this figure, so an accidental edit would carry through to them.",
        media: [pick("tia-planner-3")],
      },
      {
        kind: "decision",
        title: "Carrying financial records forward",
        decision: "Credit reports and supporting documents from planning are attached automatically, and missing files stay listed.",
        why: "A missing credit report or loan statement is easy to overlook, and later steps depend on it.",
        media: [pick("liab-planner-2")],
      },
      {
        kind: "decision",
        title: "Tracking personal assets",
        decision: "Each item records its estimated value, intended recipient, appraisal status, and distribution progress.",
        why: "Recording recipients and appraisal needs during the inventory means they don’t have to be worked out at distribution.",
        media: [pick("personal-noplanner-3")],
      },
      { kind: "todo", text: "Which of these decisions were yours, and which were made with the founder or the team; alternatives considered. The evidence behind the two-group split (interviews, founder input), if any." },
    ],
  },
  {
    id: "collaboration",
    nav: "Collaboration",
    kicker: "Working With Engineering and the Founder",
    title: "Translating Requirements into Product Workflows",
    blocks: [
      {
        kind: "text",
        text: "As a core member of the design team, I worked with the engineers and the founder to turn product requirements into workflows.",
      },
      {
        kind: "list",
        items: [
          { title: "Requirements", text: "Gathered requirements from the founder and clarified them with engineering before defining each step." },
          { title: "Engineering", text: "Worked through task dependencies and implementation questions with the engineers." },
          { title: "Weekly reviews", text: "Presented progress to the founder and engineers each week, then revised the Figma prototypes to resolve workflow issues." },
          { title: "Documentation", text: "Produced the mind maps, user flows, and step-by-step definitions of both paths." },
        ],
      },
      { kind: "todo", text: "One example of something that changed after a weekly review with the founder or the engineers." },
    ],
  },
  {
    id: "execution",
    nav: "Outcomes",
    kicker: "Execution & Outcomes",
    title: "Supporting Two Estate-Settlement Scenarios",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Step 10 · Identify financial accounts", text: "Locate the will, trust papers, and other key documents through an eight-task checklist. In a Planner estate, planning files are already attached." },
          { title: "Step 11 · Record and verify account balances", text: "Record accounts and income sources and confirm each date-of-death balance. Planner accounts are imported; No Planner executors choose from account categories." },
          { title: "Step 12 · Identify debts and creditors", text: "Use credit reports, loan records, and medical bills to list what the estate owes. Planner debts are imported; No Planner executors complete eight tasks." },
          { title: "Step 13 · Inventory property and vehicles", text: "Record each property and vehicle with its loan, insurance, and transfer status. Planner records are imported with status tags; No Planner records are added individually." },
          { title: "Step 14 · Inventory personal and digital assets", text: "Catalog belongings and digital assets, with an appraisal status and recipient for each." },
          { title: "Step 15 · Track business interests and valuations", text: "Identify assets that need a professional valuation and track each one until its value is confirmed." },
        ],
      },
      { kind: "subhead", text: "Deliverables" },
      {
        kind: "list",
        items: [
          { title: "Requirements and flows", text: "Product requirements, task dependencies, and user flows for steps 10–15." },
          { title: "Planner and No Planner", text: "Definitions of how each step works with and without an estate plan." },
          { title: `${EOE_SCREEN_COUNT} designed screens`, text: "This count includes the empty, in-progress, and completed states of a screen. All use one design system." },
        ],
      },
      { kind: "todo", text: "What shipped and any feedback received (no numbers unless you have them); what you learned." },
    ],
  },
  {
    id: "gallery",
    nav: "Gallery",
    kicker: "Gallery",
    title: "Full Product Gallery",
    blocks: [
      { kind: "text", text: "Screens for steps 10–15 that don’t appear above, grouped by step and labeled Planner or No Planner, followed by the shared components." },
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
