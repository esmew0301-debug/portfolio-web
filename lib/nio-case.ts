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
  role: "Brand Management Intern",
  when: "Jun – Sep 2026",
  title: "Scaling Brand Evaluation Across NIO's Retail Network",
  facts: [
    { label: "Company", value: "NIO · Shanghai" },
    { label: "Role", value: "Brand Management Intern" },
    { label: "Period", value: "Jun – Sep 2026" },
    { label: "My scope", value: "Platform migration, stakeholder coordination, evaluation workflow, and overseas market assessments" },
  ],
  lead:
    "NIO operates three automotive brands across China and international markets. I helped transition its retail brand evaluation process from questionnaires and spreadsheets to ABOVE, an internal platform, while coordinating overseas assessments.",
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
      nav: "Problem",
      kicker: "The Problem",
      title: "Brand Consistency at a Distance",
      lead: "Brand consistency matters at every NIO touchpoint, but headquarters in Shanghai can't stand in every store.",
      text: [
        "NIO has three brands, NIO, ONVO and Firefly, each for a different customer segment, sold through a large retail network across China and international markets. The brand has to hold everywhere: in the stores, in how the cars are presented, in marketing materials, and in how staff look and dress.",
        "Every quarter, brand assessments checked this. They ran on online questionnaires and Excel spreadsheets, which made each round heavy to run:",
      ],
      list: [
        { title: "Preparing questionnaires", text: "by hand, every round" },
        { title: "Collecting submissions", text: "from different locations" },
        { title: "Consolidating scores", text: "in Excel" },
        { title: "Checking completion", text: "that every assessment had been done" },
        { title: "Keeping standards consistent", text: "across evaluators and locations" },
        { title: "Coordinating evaluators", text: "different evaluators, every round" },
      ],
      aside: {
        heading: "The company's decision, and my part",
        items: [
          "NIO decided to move the assessment process for its existing stores in China onto ABOVE, an internal online platform.",
          "My job was to help that transition land: stakeholder coordination, requirements alignment, platform configuration, testing and launch readiness. Separately, I coordinated the assessments for overseas markets.",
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
          text: "Store and regional managers, brand experts and senior leadership evaluate from different positions, so their evaluation responsibilities and scoring requirements weren't identical.",
        },
        {
          title: "Consistency had to survive the move",
          text: "Keeping evaluation standards consistent was one of the problems with the spreadsheet process, so whatever changed per group, the framework had to stay the same for everyone.",
        },
        {
          title: "ABOVE covered China only",
          text: "The platform was designed for NIO's existing stores in China. Overseas markets such as Germany, Hungary and Singapore still needed their brand assessments, outside the platform.",
        },
      ],
      media: [{ src: "/images/experiment/photo-10.jpg", alt: "Onboarding presentation in the NIO office", caption: "Onboarding at NIO." }],
    },
    {
      id: "decisions",
      nav: "Decisions",
      kicker: "Decisions",
      title: "Three Calls That Shaped the Rollout",
      story: {
        problem:
          "The three groups' questionnaires needed role-specific adjustments, while the evaluation framework had to stay the same for everyone.",
        approach:
          "Keep one consistent evaluation framework, and make role-specific adjustments to each group's questionnaire within it, on one shared platform.",
        why: "Role-specific adjustments let each group evaluate what it is responsible for; the shared framework kept the standards consistent, which the spreadsheet process had struggled with.",
        execution: [
          "Worked with my mentor and the brand stakeholders to align each group's requirements.",
          "Supported the configuration of role-specific questionnaires on ABOVE.",
        ],
        result: "Role-specific questionnaires for all three evaluator groups, within one evaluation framework on ABOVE.",
      },
      more: [
        {
          problem: "One day before the planned launch, an issue emerged with the platform.",
          approach: "Bring everyone who could resolve it into one urgent discussion, and verify the platform again before launch.",
          why: "With a day left, there was no time to pass the issue from team to team: finding it, agreeing the adjustments and checking them needed developers, designers and stakeholders in the same conversation.",
          execution: [
            "Coordinated an urgent discussion with my mentor, the developers, the designers and the relevant stakeholders.",
            "Helped identify the issue and coordinate the adjustments it needed.",
            "Sent testing links to brand experts and stakeholders, collected their feedback, and checked that the platform worked correctly.",
          ],
          result: "The adjustments were made and the platform verified before launch.",
        },
        {
          problem: "Overseas markets were outside ABOVE's scope but still needed their brand assessments.",
          approach: "Run the overseas assessments as a separate, questionnaire-based process, and report their progress to the department every week.",
          why: "The online platform was built for the stores in China, so overseas assessments had to run outside it: through questionnaires, coordinated and tracked separately.",
          execution: ["Coordinated with the overseas stakeholders.", "Prepared and distributed the questionnaires."],
          result: "A separate, tracked assessment process for the overseas markets.",
        },
      ],
      todo: ["Optional: one example of a role-specific adjustment (within the NDA)."],
    },
    {
      id: "execution",
      nav: "Execution",
      kicker: "Execution",
      title: "Coordinating Brand, Engineering and Evaluators",
      list: [
        { title: "Brand and engineering", text: "Coordinated the brand and engineering teams in the later stages, tracking blockers, estimates and delivery dates, and score submissions across the sub-brands." },
        { title: "Pre-launch testing", text: "Led pre-launch testing with 14 brand experts on invitations, score submission and result records, following each issue with engineering through fix and retest." },
        { title: "The assessments", text: "Supported the assessments themselves: questionnaires, photo reviews and score consolidation." },
        { title: "Overseas operations", text: "Tracked and collected submissions, consolidated and analyzed the responses, organized the results, and prepared weekly progress presentations for the department." },
        {
          title: "Design support (secondary)",
          text: "Supported the UI/UX design team during the transition involving Brand Proto, the existing third-party brand asset platform NIO used: helped map the existing content categories into user flows, supported the user-flow documentation, created selected small icons, and helped with minor page titles and descriptions.",
        },
      ],
      todo: ["Did the launch go ahead on the planned date? Any feedback from the first assessment round you can share?"],
    },
    {
      id: "outcomes",
      nav: "Outcomes",
      kicker: "Outcomes",
      title: "What I Delivered",
      list: [
        { title: "Aligned evaluators", text: "Three evaluator groups aligned, with role-specific questionnaires within one evaluation framework on ABOVE, for NIO's stores in China." },
        { title: "Launch readiness", text: "Pre-launch testing with 14 brand experts, and a launch-eve issue coordinated, adjusted and verified." },
        { title: "Overseas assessments", text: "Markets such as Germany, Hungary and Singapore, coordinated separately: distributed, collected, analyzed and reported weekly." },
        { title: "Design support", text: "User flows, documentation and small icons for the UI/UX team." },
      ],
      note: "The work is under a non-disclosure agreement, so no platform screens are shown.",
      todo: ["Outcome you can share (adoption, feedback, what changed for the brand team) and what you learned. No numbers unless you have them."],
    },
  ] as NioSection[],
};
