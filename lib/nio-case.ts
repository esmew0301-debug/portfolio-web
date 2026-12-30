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
  title: "Product Management Intern · Brand Platforms",
  facts: [
    { label: "Company", value: "NIO · Shanghai" },
    { label: "Role", value: "Product Management Intern" },
    { label: "Period", value: "Jun – Sep 2026" },
    { label: "My scope", value: "Product coordination, pre-launch testing, information architecture, and overseas brand assessments" },
  ],
  lead:
    "Supported the rollout of two internal brand platforms at NIO, working across brand, engineering, and design teams. My work focused on product coordination, pre-launch testing, and information architecture.",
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
      title: "Brand Consistency at a Distance",
      lead: "NIO's brand has to look and feel the same in every store, but the team in Shanghai can't visit them all.",
      text: [
        "NIO runs three brands, NIO, ONVO, and Firefly, each aimed at a different kind of customer and sold through a large retail network in China and abroad. Brand standards cover the stores, how the cars are presented, marketing materials, and how staff look and dress.",
        "Each quarter, brand assessments checked those standards. They ran on online questionnaires and Excel spreadsheets, so every round took a lot of manual work:",
      ],
      list: [
        { title: "Preparing questionnaires", text: "by hand, every round" },
        { title: "Collecting submissions", text: "from stores in different locations" },
        { title: "Consolidating scores", text: "by hand in Excel" },
        { title: "Checking completion", text: "making sure every assessment was done" },
        { title: "Keeping standards consistent", text: "across evaluators and locations" },
        { title: "Coordinating evaluators", text: "different evaluators, every round" },
      ],
      aside: {
        heading: "My scope",
        items: [
          "NIO decided to move assessments for its stores in China onto ABOVE, an internal brand-compliance scoring platform.",
          "I supported that rollout through product coordination, requirements alignment, platform configuration, pre-launch testing, and launch readiness. I also helped organize content for Brand Protocol, an internal brand-resource platform, and coordinated brand assessments for overseas markets.",
        ],
      },
    },
    {
      id: "insights",
      nav: "Insights",
      kicker: "What I Identified",
      title: "One Framework, Different Evaluators, Two Scopes",
      list: [
        {
          title: "Three evaluator groups, different responsibilities",
          text: "Store and regional managers, brand experts, and senior leadership each evaluate from a different position, so their questions and scoring requirements weren't the same.",
        },
        {
          title: "Consistency had to survive the move",
          text: "Inconsistent standards were one of the spreadsheet process's problems. Whatever changed for each group, the framework itself had to stay the same.",
        },
        {
          title: "ABOVE covered China only",
          text: "The platform was built for NIO's stores in China. Overseas markets such as Germany, Hungary, and Singapore still needed brand assessments outside it.",
        },
      ],
      media: [{ src: "/images/experiment/photo-10.jpg", alt: "Onboarding presentation in the NIO office", caption: "Onboarding at NIO." }],
    },
    {
      id: "decisions",
      nav: "Decisions",
      kicker: "Decisions",
      title: "Three Moments That Shaped the Rollout",
      story: {
        problem:
          "Each evaluator group's questionnaire needed role-specific changes, but the evaluation framework had to stay the same for everyone.",
        approach: "Keep one shared framework on ABOVE, and adjust each group's questionnaire within it.",
        why: "Role-specific questions let each group evaluate what it's actually responsible for, while the shared framework kept standards consistent, something the spreadsheet process struggled with.",
        execution: [
          "Worked with my mentor and brand stakeholders to align each group's requirements.",
          "Supported the setup of role-specific questionnaires on ABOVE.",
        ],
        result: "Role-specific questionnaires for all three evaluator groups, within one framework on ABOVE.",
      },
      more: [
        {
          problem: "The day before the planned launch, an issue came up on the platform.",
          approach: "Get everyone who could fix it into one urgent discussion, then verify the platform again before launch.",
          why: "With one day left, there was no time to pass the issue from team to team. Finding it, agreeing on a fix, and checking it needed developers, designers, and stakeholders in the same conversation.",
          execution: [
            "Coordinated an urgent discussion with my mentor, developers, designers, and the relevant stakeholders.",
            "Helped pin down the issue and coordinate the changes it needed.",
            "Sent test links to brand experts and stakeholders, collected their feedback, and checked that the platform worked.",
          ],
          result: "The fixes were made and verified before launch.",
        },
        {
          problem: "Overseas markets were outside ABOVE's scope but still needed brand assessments.",
          approach: "Run overseas assessments as a separate questionnaire-based process, with weekly progress updates to the department.",
          why: "ABOVE was built for stores in China, so overseas assessments had to be coordinated and tracked on their own.",
          execution: ["Coordinated with overseas stakeholders.", "Prepared and sent out the questionnaires."],
          result: "A separate, tracked assessment process for overseas markets.",
        },
      ],
      todo: ["Optional: one example of a role-specific adjustment (within the NDA)."],
    },
    {
      id: "execution",
      nav: "Execution",
      kicker: "Execution",
      title: "Coordination, Testing, and Information Architecture",
      list: [
        { title: "Product coordination", text: "Coordinated brand and engineering teams during the later stages of ABOVE's rollout, tracking blockers, delivery estimates, timelines, and scoring submissions across NIO's sub-brands." },
        { title: "Pre-launch testing", text: "Led pre-launch testing with 14 brand experts, covering invitations, score submissions, and result records. Tracked issues with engineering through fixes and regression testing." },
        { title: "The assessments", text: "Supported the assessments themselves: questionnaires, photo reviews, and score consolidation." },
        { title: "Overseas operations", text: "Tracked and collected submissions, analyzed the responses, organized the results, and prepared weekly progress presentations for the department." },
        {
          title: "Brand Protocol",
          text: "Helped organize brand assets and guidelines for Brand Protocol, contributing to content mapping, information architecture, and UX discussions.",
        },
      ],
      todo: ["Did the launch go ahead on the planned date? Any feedback from the first assessment round you can share?"],
    },
    {
      id: "outcomes",
      nav: "Outcomes",
      kicker: "Outcomes",
      title: "What I Contributed",
      list: [
        { title: "Aligned evaluators", text: "Role-specific questionnaires for three evaluator groups, within one evaluation framework on ABOVE for NIO's stores in China." },
        { title: "Launch readiness", text: "Pre-launch testing with 14 brand experts, and a launch-eve issue fixed and verified with engineering." },
        { title: "Overseas assessments", text: "Separate assessments for markets such as Germany, Hungary, and Singapore: sent out, collected, analyzed, and reported weekly." },
        { title: "Brand Protocol", text: "Content mapping, user-flow documentation, and small icons for the design team." },
      ],
      note: "Further details are not shown due to confidentiality restrictions.",
      todo: ["Outcome you can share (adoption, feedback, what changed for the brand team) and what you learned. No numbers unless you have them."],
    },
  ] as NioSection[],
};
