// The NIO case study, told as product and brand-operations work, for the book chapter (lib/book-content.ts). The
// classic page (app/work/nio/page.tsx) is frozen and keeps its own text.
//
// Copy supplied by Esme (2027-01-01), checked against her account of the internship (2026-12-29) and the earlier NIO page. The platforms are under a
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
  title: "ABOVE: Scaling Brand Assessment",
  facts: [
    { label: "Company", value: "NIO · Shanghai" },
    { label: "Role", value: "Product Management Intern" },
    { label: "Period", value: "Jun – Sep 2026" },
    { label: "My scope", value: "Requirements alignment, stakeholder coordination, pre-launch testing, and international assessments" },
  ],
  lead:
    "ABOVE is an internal brand assessment platform. I helped align requirements across evaluator groups, coordinated testing with brand experts, and worked with engineering and design to address issues before launch.",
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
      kicker: "The Business Problem",
      title: "Why Brand Assessment Needed to Scale",
      lead: "NIO operates three electric vehicle brands, NIO, ONVO, and Firefly, serving different customer segments. Each needs consistent standards across an expanding network of locations and markets.",
      text: [
        "Those standards cover retail environments, employee presentation, marketing materials, and customer-facing assets. As the company expanded across different brands and regions, maintaining them became increasingly difficult through a centralized management approach alone.",
        "The ABOVE initiative established a recurring assessment process through which regional teams and brand experts could evaluate brand performance, submit supporting evidence, and identify locations requiring further attention.",
        "Before the introduction of the platform, assessments relied on online questionnaires and manual score consolidation.",
      ],
      listHeading: "Each assessment cycle required",
      list: [
        { title: "Preparing questionnaires" },
        { title: "Distributing invitations" },
        { title: "Monitoring submissions" },
        { title: "Collecting supporting photographs" },
        { title: "Organizing results across multiple teams" },
      ],
      aside: {
        heading: "The underlying challenge",
        items: [
          "The challenge was not the absence of an assessment framework. It was the amount of coordination required to operate that framework consistently across a growing organization.",
          "Moving the assessment process onto a digital platform was intended to create a more structured and manageable workflow.",
        ],
      },
    },
    {
      id: "insights",
      nav: "Insights",
      kicker: "Defining Product Requirements",
      title: "Aligning Standardization With Different Evaluator Needs",
      list: [
        {
          title: "Different responsibilities",
          text: "Brand experts, regional representatives, and management took part in the assessment process with different responsibilities. They did not necessarily require identical questionnaires or evaluation configurations.",
        },
        {
          title: "Requirements alignment",
          text: "I worked with my mentor and relevant stakeholders to clarify these requirements and align platform configurations with their operational needs.",
        },
        {
          title: "One assessment framework",
          text: "The goal was to maintain a consistent assessment framework without overlooking the differences between evaluator roles.",
        },
      ],
      media: [{ src: "/images/experiment/photo-10.jpg", alt: "Onboarding presentation in the NIO office", caption: "Onboarding at NIO." }],
    },
    {
      id: "decisions",
      nav: "Decisions",
      kicker: "Decisions",
      title: "Balancing Consistency, Launch Readiness, and Market Differences",
      story: {
        problem:
          "A completely uniform questionnaire could overlook role-specific requirements. However, allowing every team to define its own assessment independently could make results more difficult to compare.",
        approach:
          "Maintain standardized assessment criteria where consistency is necessary, while adapting questionnaire configurations to the responsibilities of different evaluator groups.",
        why: "The product needed to balance consistency with operational flexibility.",
        execution: [
          "Clarified requirements for each evaluator group with my mentor and relevant stakeholders.",
          "Helped align the questionnaire configurations in ABOVE with those requirements.",
        ],
        result: "Questionnaires adapted to different evaluator groups, all based on the same assessment framework.",
      },
      more: [
        {
          problem: "Functional issues emerged close to the planned launch.",
          approach:
            "Rather than treating every request as an isolated issue, I worked with stakeholders to assess how each problem affected the broader assessment workflow and launch readiness.",
          why: "Brand experts emphasized real assessment practices, designers focused on usability, engineers considered technical feasibility and stability, and management prioritized business requirements and delivery progress. Decisions had to come back to the product's underlying objectives.",
          execution: [
            "Joined discussions with engineering, design, and brand management to clarify the problem.",
            "Helped coordinate the next steps, including retesting.",
          ],
          result:
            "An issue that surfaced the day before the planned launch was fixed and retested. It showed me why product execution requires continuous communication and clear priorities throughout development.",
        },
        {
          problem:
            "The domestic assessment platform was not yet available to all international markets. Applying the same implementation approach across every region was therefore not immediately feasible.",
          approach: "Continue with structured questionnaires for international assessments, with a unified digital platform as the longer-term direction.",
          why: "Different markets had different levels of implementation readiness. Questionnaires allowed assessments to proceed without making the entire process dependent on immediate platform availability.",
          execution: [
            "Developed and distributed questionnaires.",
            "Coordinated with regional stakeholders and consolidated scoring results.",
            "Communicated progress through recurring departmental presentations.",
          ],
          result:
            "International assessments could proceed, and relevant teams stayed informed of outstanding requirements. The experience reinforced the importance of adapting execution to operational constraints while maintaining the broader business objective.",
        },
      ],
      todo: ["Optional: one example of a role-specific adjustment (within the NDA)."],
    },
    {
      id: "execution",
      nav: "Execution",
      kicker: "Cross-functional Execution",
      title: "Translating Requirements Into Launch Priorities",
      list: [
        {
          title: "Twice-weekly product reviews",
          text: "I participated in reviews involving brand management, design, and engineering. They helped clarify outstanding requirements, identify functional issues, and evaluate implementation constraints against the planned delivery timeline.",
        },
        {
          title: "User acceptance testing",
          text: "Ahead of the planned rollout, I coordinated testing with 14 brand experts. It focused on essential assessment workflows, including invitation access, score submission, and evaluation result handling.",
        },
        {
          title: "Issue resolution",
          text: "I collected feedback, organized identified issues, and worked directly with engineers to follow up on fixes and regression testing.",
        },
        {
          title: "Why testing mattered",
          text: "A technically functional platform was not necessarily ready for operational use. It needed to work within the existing practices of its evaluators while ensuring that essential information could be submitted and recorded correctly.",
        },
        {
          title: "Brand Proto (secondary)",
          text: "Brand Proto was an existing third-party platform used to manage brand resources. NIO planned to transition toward an internally developed solution. I supported content audits, asset categorization, information architecture, and user workflow mapping, and assisted the design team with selected interface elements.",
        },
      ],
      todo: ["Did the launch go ahead on the planned date? Any feedback from the first assessment round you can share?"],
    },
    {
      id: "outcomes",
      nav: "Outcomes",
      kicker: "Outcomes",
      title: "What Was Delivered and What I Learned",
      text: ["I don't have measured results to share for the rollout. Platform screens and further details are confidential."],
      list: [
        { title: "Assessment requirements", text: "Supported the alignment of questionnaire configurations across evaluator groups." },
        { title: "Pre-launch testing", text: "Coordinated testing with 14 brand experts, consolidated their feedback into actionable product issues, and supported the assessment of launch readiness." },
        { title: "International assessments", text: "Supported assessment operations through questionnaires, consolidated scoring results, and recurring progress updates." },
        { title: "Brand resources", text: "Helped organize brand resources for a future internal platform." },
      ],
      note: "This experience taught me that product ownership is not simply about defining features or monitoring development. It requires understanding why different stakeholders have different priorities, identifying which requirements are essential, and supporting decisions that keep the product aligned with its business objectives.",
      todo: ["Outcome you can share (adoption, feedback, what changed for the brand team). No numbers unless you have them."],
    },
  ] as NioSection[],
};
