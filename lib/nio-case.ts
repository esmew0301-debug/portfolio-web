// The NIO case study, told as product and brand-operations work, for the book chapter (lib/book-content.ts). The
// classic page (app/work/nio/page.tsx) is frozen and keeps its own text.
//
// Facts come from Esme's own account of the internship (2026-12-29) and the earlier NIO page. The platforms are under a
// non-disclosure agreement: no platform screens at all, no metrics, no outcomes she hasn't given. Gaps are
// `todo` notes, shown only in the book's draft mode and listed in docs/book-content-checklist.md.

export type NioMedia = { src: string; alt: string; caption?: string };

/** One major section, told as: problem → approach → why → execution → result. */
export type NioStory = { problem: string; approach: string; why: string; execution: string[]; result: string };

/** Every section renders in this order: lead, text, list (under listHeading), aside, story, media, note. */
export type NioSection = {
  id: string;
  /** Short name for the section jump bar. */
  nav: string;
  kicker: string;
  title: string;
  lead?: string;
  text?: string[];
  /** Titled items: the challenges, the evaluator groups, what was delivered. */
  list?: { title: string; text?: string }[];
  /** A heading over `list`, when it needs one. */
  listHeading?: string;
  /** A second, smaller list under its own heading. */
  aside?: { heading: string; items: string[] };
  story?: NioStory;
  /** Further decisions, told the same way. */
  more?: NioStory[];
  media?: NioMedia[];
  /** A closing line, after everything else. */
  note?: string;
  todo?: string[];
};

export const NIO_CASE = {
  company: "NIO",
  role: "Product Management Intern",
  when: "Jun – Sep 2026",
  title: "Product Management Intern · ABOVE Rollout",
  facts: [
    { label: "Company", value: "NIO · Shanghai" },
    { label: "Role", value: "Product Management Intern" },
    { label: "Period", value: "Jun – Sep 2026" },
    { label: "My scope", value: "Stakeholder alignment, platform configuration, pre-launch testing, and overseas assessments" },
  ],
  lead:
    "At NIO, I supported the rollout of ABOVE, an internal platform that digitizes quarterly brand assessments across its three automotive brands. My responsibilities included stakeholder alignment, platform configuration, pre-launch testing, and coordinating overseas assessments.",
  hero: { src: "/images/nio/page-hero.jpg", alt: "A black NIO ET5 from above, its red light bar across the rear" } as NioMedia,
  /** Esme's own photograph (2026-12-30): her desk, laptop, phone and NIO badge at the Shanghai office. */
  workspace: {
    src: "/images/nio/workspace.jpg",
    alt: "My desk at NIO in Shanghai: my work laptop, phone, a drink and my NIO employee badge",
    caption: "My internship workspace · Shanghai",
  } as NioMedia,
  sections: [
    {
      id: "problem",
      nav: "Context",
      kicker: "Context",
      title: "Maintaining Brand Consistency Across Markets",
      lead: "NIO's brand standards apply to every store in China and abroad, but the team in Shanghai can't inspect each one in person.",
      text: [
        "The company operates three automotive brands, NIO, ONVO, and Firefly, each aimed at a different customer. Their standards cover store environments, vehicle displays, marketing materials, and staff appearance.",
        "Before ABOVE, quarterly assessments ran on online questionnaires and Excel. The process depended on manual work:",
      ],
      list: [
        { title: "Manually preparing questionnaires for each assessment cycle" },
        { title: "Collecting submissions from stores in different locations" },
        { title: "Manually consolidating scores in Excel" },
        { title: "Verifying assessment completion" },
        { title: "Applying the same standards to every store" },
        { title: "Coordinating evaluators across locations" },
      ],
      aside: {
        heading: "My scope",
        items: [
          "ABOVE, my main project: NIO was moving assessments for its stores in China onto this internal scoring platform. I supported the later stages of the rollout, working with my mentor, engineers, and brand stakeholders to prepare it for launch.",
          "Outside ABOVE: I coordinated questionnaire-based assessments for overseas markets. Separately, I gave design support on Brand Proto, the third-party brand asset platform that NIO planned to replace with an internal system.",
        ],
      },
    },
    {
      id: "insights",
      nav: "Insights",
      kicker: "Findings",
      title: "Balancing Consistency and Regional Needs",
      list: [
        {
          title: "Three evaluator groups",
          text: "Store and regional managers, brand experts, and senior leaders are responsible for different parts of an assessment, so they needed different questions and scoring requirements.",
        },
        {
          title: "One evaluation framework",
          text: "The spreadsheet process made it hard to apply standards evenly. Questionnaires could vary by group, but the framework behind them had to stay the same.",
        },
        {
          title: "Domestic and overseas scope",
          text: "ABOVE was designed for NIO's stores in China. Markets such as Germany, Hungary, and Singapore were assessed separately, by questionnaire.",
        },
      ],
      media: [{ src: "/images/experiment/photo-10.jpg", alt: "Onboarding presentation in the NIO office", caption: "Onboarding at NIO." }],
    },
    {
      id: "decisions",
      nav: "Decisions",
      kicker: "Decisions",
      title: "Key Rollout Decisions",
      story: {
        problem:
          "Three evaluator groups needed different questionnaires, but their assessments had to follow the same standards.",
        approach: "Keep one framework in ABOVE and tailor the questionnaire for each group.",
        why: "Each group would answer only the questions relevant to its role, without creating three separate sets of standards.",
        execution: [
          "Confirmed the requirements for each group with my mentor and brand stakeholders.",
          "Helped configure the questionnaires in ABOVE.",
        ],
        result: "ABOVE had a questionnaire for each of the three groups, all based on the same framework.",
      },
      more: [
        {
          problem: "A platform issue surfaced the day before the planned launch.",
          approach: "Bring the people needed for a fix into one discussion, then retest the platform before launch.",
          why: "With one day left, handing the issue from team to team would have taken too long.",
          execution: [
            "Coordinated an urgent discussion with my mentor, developers, designers, and stakeholders.",
            "Helped identify the cause and coordinated the changes.",
            "Sent test links to brand experts and stakeholders and collected their feedback.",
          ],
          result: "The issue was fixed and retested before launch.",
        },
        {
          problem: "Overseas stores needed brand assessments, but ABOVE covered only stores in China.",
          approach: "Run overseas assessments by questionnaire and report progress to the department every week.",
          why: "ABOVE wasn't designed for these markets, so their assessments had to be coordinated and tracked separately.",
          execution: ["Prepared the questionnaires and sent them to overseas stakeholders.", "Collected the submissions and tracked completion."],
          result: "Overseas markets were assessed through their own process, with progress reported weekly.",
        },
      ],
      todo: ["Optional: one example of a role-specific adjustment (within the NDA)."],
    },
    {
      id: "execution",
      nav: "Execution",
      kicker: "Execution",
      title: "Rollout Coordination and Testing",
      list: [
        { title: "Product coordination", text: "Tracked blockers, delivery estimates, and timelines between the brand and engineering teams, and followed scoring submissions across the three brands." },
        { title: "Pre-launch testing", text: "Led user acceptance testing with 14 brand experts, covering invitations, score submission, and result records. Logged issues and followed each one through its fix and regression test." },
        { title: "Assessment Operations", text: "Supported the quarterly assessments by preparing questionnaires, helping with photo reviews, and consolidating scores." },
        { title: "Overseas reporting", text: "Analyzed the questionnaire responses, organized the results, and prepared the weekly progress presentations." },
        {
          title: "Brand Proto (secondary)",
          text: "Organized brand assets and guidelines from the third-party platform and joined UX discussions about the internal system planned to replace it.",
        },
      ],
      todo: ["Did the launch go ahead on the planned date? Any feedback from the first assessment round you can share?"],
    },
    {
      id: "outcomes",
      nav: "Outcomes",
      kicker: "Outcomes",
      title: "Deliverables and Impact",
      list: [
        { title: "ABOVE questionnaires", text: "Configured for three evaluator groups. The intended benefit is less manual preparation and more consistent scoring across stores in China." },
        { title: "Launch readiness", text: "Testing completed with 14 brand experts, and a last-minute issue fixed and retested before launch." },
        { title: "Overseas assessments", text: "Questionnaires, organized results, and weekly reports for markets outside China." },
        { title: "Brand Proto support", text: "Content maps, user-flow documentation, and small icons for the design team." },
      ],
      note: "I don't have measured results to share for the rollout. Platform screens and further details are confidential.",
      todo: ["Outcome you can share (adoption, feedback, what changed for the brand team) and what you learned. No numbers unless you have them."],
    },
  ] as NioSection[],
};
