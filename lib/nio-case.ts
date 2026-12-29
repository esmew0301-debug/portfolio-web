// The NIO case study, told as product and brand-operations work. One source for the book chapter (lib/book-content.ts)
// and the standalone page (app/work/nio/page.tsx).
//
// Facts come from Esme's own account of the internship (2026-12-29) and the earlier NIO page. The platforms are under a
// non-disclosure agreement: no screens beyond the blurred ones, no metrics, no outcomes she hasn't given. Gaps are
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
  media?: NioMedia[];
  /** A closing line, after everything else. */
  note?: string;
  todo?: string[];
};

export const NIO_CASE = {
  company: "NIO",
  role: "Brand Management Intern",
  when: "Jun – Sep 2026",
  title: "ABOVE: Building a Scalable Brand Evaluation System Across NIO's Retail Network",
  facts: [
    { label: "Company", value: "NIO · Chinese smart EV company, Shanghai" },
    { label: "Role", value: "Brand Management Intern" },
    { label: "When", value: "Jun – Sep 2026" },
    { label: "My scope", value: "ABOVE (stores in China): stakeholder alignment · configuration · testing · launch readiness. Overseas: assessment coordination" },
  ],
  lead:
    "NIO runs three car brands through a retail network in China and abroad. ABOVE is NIO's internal online platform for quarterly brand evaluations of its existing stores in China. I helped move those evaluations off questionnaires and spreadsheets onto ABOVE, and separately coordinated the questionnaire-based assessments for overseas markets.",
  hero: { src: "/images/nio/nda-3.webp", alt: "A NIO platform screen, blurred under the non-disclosure agreement" } as NioMedia,
  sections: [
    {
      id: "overview",
      nav: "Overview",
      kicker: "01 · Project Overview",
      title: "At a Glance",
      text: ["A product and brand-operations role: preparing a new internal platform for the people who would evaluate on it, and coordinating the assessments it didn't cover. Design support was a small, secondary part."],
      listHeading: "What I owned",
      list: [
        { title: "Stakeholder alignment & configuration", text: "Aligned three evaluator groups and supported their role-specific questionnaires on ABOVE." },
        { title: "Launch readiness", text: "Coordinated testing, and the fix for an issue found the day before launch." },
        { title: "Overseas assessments", text: "Coordinated questionnaire distribution, collection, analysis and progress reporting for markets outside China." },
        { title: "Supporting design (secondary)", text: "User flows, documentation and small icons for the UI/UX team." },
      ],
    },
    {
      id: "challenge",
      nav: "Challenge",
      kicker: "02 · The Business Challenge",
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
        heading: "The decision, and my part",
        items: [
          "NIO decided to move the assessment process for its existing stores in China onto ABOVE, an internal online platform.",
          "My job was to help that transition land: stakeholder coordination, requirements alignment, platform configuration, testing and launch readiness.",
        ],
      },
      media: [{ src: "/images/experiment/photo-10.jpg", alt: "Onboarding presentation in the NIO office", caption: "Onboarding at NIO." }],
    },
    {
      id: "alignment",
      nav: "Alignment",
      kicker: "03 · Stakeholder Alignment & Platform Rollout",
      title: "One Platform, Three Kinds of Evaluator",
      lead: "Three groups evaluate stores through ABOVE. Each needed its own questionnaire, inside one consistent evaluation framework.",
      listHeading: "The evaluator groups",
      list: [
        { title: "Store / regional managers" },
        { title: "Brand experts" },
        { title: "Senior leadership" },
      ],
      story: {
        problem:
          "The three groups evaluate from different positions, so their evaluation responsibilities and scoring requirements weren't identical. Their questionnaires needed role-specific adjustments, while the evaluation framework had to stay the same for everyone.",
        approach:
          "Keep one consistent evaluation framework, and make role-specific adjustments to each group's questionnaire within it, on one shared platform.",
        why: "Keeping evaluation standards consistent was one of the problems with the spreadsheet process, so the framework had to be shared. Role-specific adjustments let each group evaluate what it is responsible for, so every group could do its part on ABOVE.",
        execution: [
          "Worked with my mentor and the brand stakeholders to align each group's requirements.",
          "Supported the configuration of role-specific questionnaires on ABOVE.",
          "Coordinated the brand and engineering teams in the later stages, tracking blockers, estimates and delivery dates, and score submissions across the sub-brands.",
          "Supported the assessments themselves: questionnaires, photo reviews and score consolidation.",
        ],
        result: "Role-specific questionnaires for all three evaluator groups, within one evaluation framework on ABOVE.",
      },
      todo: ["Optional: one example of a role-specific adjustment (within the NDA)."],
    },
    {
      id: "launch",
      nav: "Launch",
      kicker: "04 · Launch Readiness & Issue Resolution",
      title: "An Issue the Day Before Launch",
      story: {
        problem: "One day before the planned launch, an issue emerged with the platform.",
        approach: "Bring everyone who could resolve it into one urgent discussion, and verify the platform again before launch.",
        why: "With a day left, there was no time to pass the issue from team to team: finding it, agreeing the adjustments and checking them needed developers, designers and stakeholders in the same conversation.",
        execution: [
          "Coordinated an urgent discussion with my mentor, the developers, the designers and the relevant stakeholders.",
          "Helped identify the issue and coordinate the adjustments it needed.",
          "Sent testing links to brand experts and stakeholders, collected their feedback, and checked that the platform worked correctly.",
          "Led pre-launch testing with 14 brand experts on invitations, score submission and result records, following each issue with engineering through fix and retest.",
        ],
        result: "The adjustments were made and the platform verified before launch.",
      },
      todo: ["Did the launch go ahead on the planned date? Any feedback from the first assessment round you can share?"],
    },
    {
      id: "international",
      nav: "International",
      kicker: "05 · International Assessment Operations",
      title: "Overseas Markets, Coordinated Separately",
      story: {
        problem:
          "ABOVE was designed for NIO's existing stores in China. Overseas markets such as Germany, Hungary and Singapore still needed their brand assessments.",
        approach: "Run the overseas assessments as a separate, questionnaire-based process, and report their progress to the department every week.",
        why: "The online platform was built for the stores in China, so overseas assessments had to run outside it: through questionnaires, coordinated and tracked separately.",
        execution: [
          "Coordinated with the overseas stakeholders.",
          "Prepared and distributed the questionnaires.",
          "Tracked and collected submissions.",
          "Consolidated and analyzed the responses, and organized the results.",
          "Prepared weekly progress presentations for the department.",
        ],
        result: "Overseas assessments distributed, collected and analyzed, with the department updated every week.",
      },
    },
    {
      id: "outcome",
      nav: "Outcome",
      kicker: "06 · Additional Contributions & Outcome",
      title: "Supporting Design, and What I Delivered",
      text: ["Alongside the rollout, I supported the UI/UX design team during the transition involving Brand Proto, the existing third-party brand asset platform NIO used. A small part of the role:"],
      listHeading: "Design support",
      list: [
        { title: "User flows", text: "helped map the existing content categories into user flows" },
        { title: "Documentation", text: "supported the user-flow documentation" },
        { title: "Icons", text: "created selected small icons" },
        { title: "Copy", text: "helped with minor page titles and descriptions" },
      ],
      aside: {
        heading: "What I delivered",
        items: [
          "Three evaluator groups aligned, with role-specific questionnaires within one evaluation framework on ABOVE, for NIO's stores in China.",
          "Launch readiness: pre-launch testing with 14 brand experts, and a launch-eve issue coordinated, adjusted and verified.",
          "Overseas assessments for markets such as Germany, Hungary and Singapore, coordinated separately: distributed, collected, analyzed and reported weekly.",
          "Design support for the UI/UX team: user flows, documentation and small icons.",
        ],
      },
      note: "The work is under a non-disclosure agreement, so NIO's platform screens are shown blurred.",
      todo: ["Outcome you can share (adoption, feedback, what changed for the brand team) and what you learned. No numbers unless you have them."],
    },
  ] as NioSection[],
};
