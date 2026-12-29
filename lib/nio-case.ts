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
  title: "ABOVE: Scaling Brand Governance Across a Global EV Network",
  facts: [
    { label: "Company", value: "NIO · Chinese smart EV company, Shanghai" },
    { label: "Role", value: "Brand Management Intern" },
    { label: "When", value: "Jun – Sep 2026" },
    { label: "My scope", value: "Stakeholder alignment · platform configuration · testing · launch readiness · overseas assessments" },
  ],
  lead:
    "NIO runs three car brands through a retail network across China and abroad. ABOVE is its internal platform for quarterly brand assessments. I helped move those assessments off questionnaires and spreadsheets onto ABOVE, and supported the overseas assessments while the platform covered only China.",
  hero: { src: "/images/nio/nda-3.webp", alt: "A NIO platform screen, blurred under the non-disclosure agreement" } as NioMedia,
  sections: [
    {
      id: "overview",
      nav: "Overview",
      kicker: "01 · Project Overview",
      title: "At a Glance",
      text: ["A product and brand-operations role: getting a new internal platform adopted by the people who had to use it. Design support was a small, secondary part."],
      listHeading: "What I owned",
      list: [
        { title: "Stakeholder alignment & configuration", text: "Aligned three evaluator groups' requirements and supported role-specific questionnaires on ABOVE." },
        { title: "Launch readiness", text: "Coordinated testing, and the fix for an issue found the day before launch." },
        { title: "International assessments", text: "Supported overseas assessments outside the platform, with weekly progress reports." },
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
        { title: "Collecting submissions", text: "from locations across the country" },
        { title: "Consolidating scores", text: "in Excel" },
        { title: "Checking completion", text: "that every assessment had been done" },
        { title: "Keeping standards consistent", text: "across evaluators and locations" },
        { title: "Coordinating evaluators", text: "with different roles in the assessment" },
      ],
      aside: {
        heading: "The decision, and my part",
        items: [
          "NIO decided to move the domestic assessment process onto ABOVE, an internal online platform.",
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
      lead: "Three groups would assess through ABOVE, and they didn't need the same questionnaire.",
      list: [
        { title: "Business / store representatives" },
        { title: "Brand experts" },
        { title: "Management / executives" },
      ],
      story: {
        problem:
          "Each group evaluated from a different position, so their evaluation responsibilities and scoring requirements weren't identical. One questionnaire for everyone wouldn't have matched what each group was actually responsible for.",
        approach:
          "Keep one shared platform, and configure a questionnaire for each evaluator role, instead of forcing every stakeholder through the same one.",
        why: "The move to ABOVE was meant to replace the questionnaire-and-spreadsheet process for everyone. That only works if every group can do its own part on the platform, so the platform had to fit their different needs, not the other way round.",
        execution: [
          "Worked with my mentor and the brand stakeholders to align each group's requirements.",
          "Supported the configuration of role-specific questionnaires on ABOVE.",
          "Coordinated the brand and engineering teams in the later stages, tracking blockers, estimates and delivery dates, and score submissions across the sub-brands.",
          "Supported the assessments themselves: questionnaires, photo reviews and score consolidation.",
        ],
        result: "A questionnaire configured for each evaluator group, on one shared platform.",
      },
      todo: ["What each evaluator group needed from its questionnaire, and one example of a requirement that differed (within the NDA)."],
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
        result: "The issue was adjusted and the platform verified before launch.",
      },
      todo: ["Did the launch go ahead on the planned date? Any feedback from the first assessment round you can share?"],
    },
    {
      id: "international",
      nav: "International",
      kicker: "05 · International Assessment Operations",
      title: "Overseas, Ahead of the Platform",
      story: {
        problem:
          "ABOVE covered the domestic process only. Overseas markets, including Germany, Hungary and Singapore, still needed their brand assessments.",
        approach: "Keep the overseas assessments on a separate workflow outside the platform, and report their progress to the department every week.",
        why: "The platform didn't yet cover international operations, so overseas assessments couldn't run on it at that stage. A separate, tracked workflow meant they didn't have to wait for it.",
        execution: [
          "Communicated with the overseas stakeholders.",
          "Prepared and distributed the questionnaires.",
          "Tracked submissions.",
          "Consolidated the responses and organized the results.",
          "Prepared weekly progress presentations for the department.",
        ],
        result: "Overseas responses collected, consolidated and organized, with the department updated every week.",
      },
    },
    {
      id: "outcome",
      nav: "Outcome",
      kicker: "06 · Additional Contributions & Outcome",
      title: "Supporting Design, and What I Delivered",
      text: ["Alongside the rollout, I supported the UI/UX design team during the transition involving Brand Protocol, an internal brand-resource platform. A small part of the role:"],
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
          "Requirements aligned across three evaluator groups, with role-specific questionnaires configured on ABOVE.",
          "Launch readiness: pre-launch testing with 14 brand experts, and a launch-eve issue coordinated, adjusted and verified.",
          "Overseas assessments in Germany, Hungary, Singapore and other markets, collected, consolidated and reported weekly.",
          "Design support for the UI/UX team: user flows, documentation and small icons.",
        ],
      },
      note: "The platforms are under a non-disclosure agreement, so their screens are shown blurred.",
      todo: ["Outcome you can share (adoption, feedback, what changed for the brand team) and what you learned. No numbers unless you have them."],
    },
  ] as NioSection[],
};
