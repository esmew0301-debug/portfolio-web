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
    title: "Identify Liabilities and Creditors",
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
    title: "Inventory Real Estate and Vehicles",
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
    title: "Personal and Digital Property",
    items: [
      shot("personal-noplanner-1", N, "No belongings or digital assets yet; categories to start from"),
      shot("personal-noplanner-2", N, "Add Jewelry and Watches: value, recipient, appraisal, distribution status"),
      shot("personal-noplanner-3", N, "Belongings catalogued, with appraisal and distribution status"),
    ],
  },
  {
    n: "Step 15",
    title: "Business Interests and Appraisals",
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
    kicker: "Understanding the Product Problem",
    title: "Estate Settlement Is Not a Linear Checklist",
    blocks: [
      {
        kind: "text",
        text: "Settling an estate requires identifying financial accounts, managing liabilities, collecting documents, recording assets, and coordinating their eventual distribution. These responsibilities are interconnected and often unfamiliar to the individuals carrying them out.",
      },
      {
        kind: "text",
        text: "An executor may need to locate financial records before confirming account balances, identify assets before arranging appraisals, and collect documents before completing other settlement tasks. Users must understand not only what needs to be completed, but also which information is required and what should happen when that information is unavailable.",
      },
      {
        kind: "list",
        items: [
          { title: "Product objective", text: "Reduce this uncertainty while preserving the integrity of the settlement process." },
          { title: "My scope", text: "Six stages within Secure & Inventory Assets, involving more than 20 interconnected tasks." },
          { title: "Central challenge", text: "Support users with different levels of preparation without creating unnecessary complexity." },
        ],
      },
      { kind: "media", items: [pick("business-noplanner-1")] },
      { kind: "todo", text: "What triggered this part of the product (a launch plan, user feedback, the founder’s roadmap), if you can say." },
    ],
  },
  {
    id: "mapping",
    nav: "Mind Map",
    kicker: "Requirements Definition",
    title: "Mapping Business Rules and Functional Dependencies",
    blocks: [
      {
        kind: "text",
        text: "Before designing individual workflows, I mapped more than 20 settlement tasks to understand their relationships and information requirements. The mind map identified asset categories, supporting documents, required data fields, and dependencies across different stages.",
      },
      {
        kind: "text",
        text: "This helped establish a clearer foundation for product requirements and made it easier to discuss workflow decisions with the founder and engineers.",
      },
      {
        kind: "media",
        items: [
          {
            src: `${E}/mindmap.webp`,
            alt: "Mind map of the Secure & Inventory stage: six asset categories, the legal documents to locate, and the fields each account must record",
            caption: "Mapping settlement requirements and functional dependencies before defining individual product workflows.",
          },
        ],
      },
      { kind: "todo", text: "The user-flow diagrams themselves aren’t in the repo. Add an export of one or two (for example the Planner and Non-Planner flow for step 11) if you can share them." },
    ],
  },
  {
    id: "planner",
    nav: "Planner",
    kicker: "Starting Point 1: Planner",
    title: "Reviewing Information That Already Exists",
    blocks: [
      {
        kind: "text",
        text: "Planner users had access to information collected during the deceased person’s previous estate planning process, including recorded assets and supporting documents. The workflow prioritizes reviewing, confirming, and updating existing records.",
      },
      {
        kind: "list",
        items: [
          { title: "Imported records", text: "Accounts, properties, and vehicles show their current status and any actions still needed." },
          { title: "Planning documents", text: "Files from planning are already attached. A newer version is added next to the original instead of replacing it." },
          { title: "Review/Edit", text: "In the overview, steps with imported records are marked “files from planning” and open for review." },
        ],
      },
      { kind: "media", items: [pick("tia-planner-1"), pick("realestate-planner-1")] },
    ],
  },
  {
    id: "nonplanner",
    nav: "Non-Planner",
    kicker: "Starting Point 2: Non-Planner",
    title: "Making Missing Requirements Visible",
    blocks: [
      {
        kind: "text",
        text: "Non-Planner users begin without previously established records, and may not know which documents or information are missing. The workflow guides them through identifying assets, collecting documents, and completing required information step by step.",
      },
      {
        kind: "list",
        items: [
          { title: "Incomplete requirements", text: "A checklist of eight document tasks shows what has been completed and what remains outstanding." },
          { title: "Guided empty states", text: "Before anything is recorded, category cards such as accounts, investments, and retirement suggest where to begin." },
          { title: "Next action", text: "The objective is to help users understand the next required action without relying on extensive prior knowledge of estate settlement." },
        ],
      },
      { kind: "media", items: [pick("find-noplanner-1"), pick("tia-noplanner-1")] },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Key Product Decisions",
    title: "One Product, Two Starting Points",
    blocks: [
      {
        kind: "compare",
        columns: [
          { label: P, title: "Begins with available records", text: "Review, confirm, and update existing information." },
          { label: N, title: "Begins without records", text: "Identify assets, collect documents, and complete required information." },
        ],
        rows: [
          { label: "Needs most", a: "To confirm records without entering them again", b: "To know what is required and what remains outstanding" },
          { label: "Risk of one identical workflow", a: "Repeating work that was already completed", b: "Not receiving sufficient guidance" },
          { label: "Documents", a: "Carried forward from planning", b: "Collected through eight document tasks" },
          { label: "Overview", a: "Review/Edit, “files from planning”", b: "Start, with an estimated time" },
        ],
        shared: "Shared by both: the underlying settlement workflow and the requirements that follow it.",
      },
      {
        kind: "pm",
        problem: "The platform needed to support two user groups with fundamentally different levels of preparation. Prepared users could be required to repeat work, while unprepared users might not receive sufficient guidance.",
        approach: "Differentiate the information collection process according to the user’s starting point while maintaining a consistent underlying settlement workflow.",
        why: "The distinction is not simply a difference in interface design. It reflects the different information available to each user and determines which activities are necessary in the settlement process.",
        execution: [
          "Worked on differentiating the workflows for Planner and Non-Planner users.",
          "Identified functional dependencies across the six stages.",
          "Defined how information should be collected, inherited, confirmed, and updated.",
        ],
        result: "Structured requirements for both starting points. The approach is designed to reduce duplication for prepared users and give others more structured guidance. These benefits have not been measured.",
      },
      {
        kind: "text",
        text: "The trade-off is additional product complexity, because separate workflow states have to be maintained. However, forcing both user groups through identical data-entry requirements would transfer that complexity to the users. The product preserves differences where they serve a functional purpose while maintaining common downstream requirements.",
      },
      {
        kind: "decision",
        title: "Protect confirmed financial information",
        decision: "Distinguish between unconfirmed and confirmed date-of-death balances. Once a value is confirmed, subsequent changes require another confirmation.",
        why: "The balance is an important record in the settlement process. This protects it from unintended changes while preserving a way to correct it when necessary.",
        media: [pick("tia-planner-3")],
      },
      {
        kind: "decision",
        title: "Reuse information that already exists",
        decision: "Carry financial records, asset details, and relevant documents forward from planning, and define when they can be reviewed, updated, or supplemented.",
        why: "Planner users should not have to enter the same information again.",
        media: [pick("liab-planner-2")],
      },
      {
        kind: "decision",
        title: "Track assets throughout the settlement process",
        decision: "Structure each asset record to include appraisal information, intended recipients, settlement status, and distribution progress.",
        why: "An asset record may involve more than its description and financial value. The product needs to maintain relevant information beyond the initial entry.",
        media: [pick("personal-noplanner-3")],
      },
      { kind: "todo", text: "Which of these decisions were yours, and which were made with the founder or the team; alternatives considered. The evidence behind the two-group split (interviews, founder input), if any." },
    ],
  },
  {
    id: "collaboration",
    nav: "Collaboration",
    kicker: "Working With Engineering and the Founder",
    title: "Using Prototypes to Clarify Requirements",
    blocks: [
      {
        kind: "text",
        text: "As a core member of the design team, I refined product requirements through weekly reviews with the founder and engineering team.",
      },
      {
        kind: "list",
        items: [
          { title: "Workflow logic", text: "Interactive prototypes served as a way to communicate workflow logic and clarify functional dependencies." },
          { title: "Implementation", text: "We used them to evaluate how requirements could be implemented." },
          { title: "Scope", text: "These discussions helped determine which product behaviors were necessary to support the settlement process and which interactions could be simplified." },
          { title: "My contribution", text: "I translated business requirements into usable workflows while maintaining alignment with implementation constraints." },
        ],
      },
      { kind: "todo", text: "One example of something that changed after a weekly review with the founder or the engineers." },
    ],
  },
  {
    id: "execution",
    nav: "Outcomes",
    kicker: "Execution & Outcomes",
    title: "Translating Requirements Into Six Product Stages",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Step 10 · Find All Real Accounts", text: "Define the document collection requirements and distinguish between previously available records and documents that still need to be located." },
          { title: "Step 11 · Track Important Accounts", text: "Capture financial accounts and relevant income information while defining how account balances are reviewed and confirmed." },
          { title: "Step 12 · Identify Liabilities and Creditors", text: "Organize outstanding liabilities, credit reports, mortgages, and other financial obligations, including information carried forward from estate planning." },
          { title: "Step 13 · Inventory Real Estate and Vehicles", text: "Establish structured records for property and vehicles, including their availability, supporting information, and settlement status." },
          { title: "Step 14 · Personal and Digital Property", text: "Define information requirements for personal belongings and digital assets, including valuation, recipients, and distribution status." },
          { title: "Step 15 · Business Interests and Appraisals", text: "Identify assets requiring appraisal and support the transition from preliminary asset information to confirmed valuation records." },
        ],
      },
      { kind: "subhead", text: "Outcomes" },
      {
        kind: "list",
        items: [
          { title: "Requirements and workflows", text: "Structured requirements and interactive workflows covering six settlement stages and more than 20 interconnected tasks." },
          { title: "Product approach", text: "Differentiated Planner and Non-Planner experiences, defined how existing information could be reused, and established clearer workflows for collecting and managing estate records." },
          { title: "Supporting screens", text: `${EOE_SCREEN_COUNT} screens, including the empty, in-progress, and completed states of the same page.` },
        ],
      },
      { kind: "subhead", text: "What I learned" },
      {
        kind: "text",
        text: "This project taught me to approach complex products as systems of relationships rather than collections of screens. A seemingly small interface decision can affect information integrity, downstream requirements, and the user’s ability to complete an entire workflow.",
      },
      { kind: "todo", text: "What shipped and any feedback received (no numbers unless you have them)." },
    ],
  },
  {
    id: "gallery",
    nav: "Gallery",
    kicker: "Gallery",
    title: "Full Product Gallery",
    blocks: [
      { kind: "text", text: "Screens for steps 10–15 that don’t appear above, grouped by step and labeled Planner or Non-Planner, followed by the shared components." },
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
