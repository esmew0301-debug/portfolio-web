// Full case studies for the projects whose 3D world isn't built yet. Each is read as one panel, milestone by
// milestone, and becomes that project's journey when its world is built.
//
// Sources, per project: the case-study page in app/ (or the live site, for projects without one), the project write-up
// (Mahjong), lib/content.ts, and the project facts Esme confirmed in conversation (Dec 2026). Nothing here is invented:
// where a source doesn't say something, it is a draft-only `todo` and listed in docs/book-content-checklist.md.

import type { Hero, Milestone } from "./book-content";

// Every story reads in the same order: Problem → Insights → Decisions → Execution → Outcomes, then the design evidence.
// The chapter's opening (logo, title, one line, the key facts and the cover visual) is its `hero`, so no story repeats
// it in an overview section.

/* ---------------------------------------------------------------- Magazine Website -------------------------------- */
// app/work/leucadia-magazine/page.tsx, its screenshots, the user-flow sketch, and the process Esme confirmed.
// A design project: there is no live site, and none is linked.

const L = "/images/leucadia";

export const magazineHero: Hero = {
  frame: "cover",
  media: { src: `${L}/page-hero.jpg`, alt: "The redesigned Leucadia Magazine website" },
  logo: { src: `${L}/logo.png`, alt: "Leucadia Magazine", h: 30, ink: true },
  line: "Leucadia Magazine introduces readers to community stories, publications, and independent businesses. I worked on two core workflows: content discovery for readers and business participation for local merchants.",
  facts: [
    { label: "Role", value: "Product Management Intern, Posse.io" },
    { label: "When", value: "May – Jun 2026" },
    { label: "Project", value: "Website redesign (design project)" },
  ],
};

export const magazineStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "The Business Problem",
    title: "A Platform Serving Two Different User Groups",
    blocks: [
      {
        kind: "text",
        text: "The existing website presented editorial content and business-related information without clearly distinguishing the needs of its two main user groups. Readers needed a straightforward way to discover stories and browse previous publications. Local businesses needed to understand how to participate and submit information for potential editorial coverage.",
      },
      {
        kind: "text",
        text: "Participation relied on a generic contact form rather than a dedicated submission workflow. The challenge was therefore not limited to improving the website's appearance. It involved creating a clearer product structure around two distinct user objectives.",
      },
      {
        kind: "media",
        items: [
          { src: `${L}/old-contact.webp`, alt: "The old contact page: name, email, phone and comment", caption: "Before: the only option for businesses" },
          { src: `${L}/old-technology.webp`, alt: "The old Our Technology page", caption: "Before: the Technology page" },
        ],
      },
    ],
  },
  {
    id: "insights",
    nav: "Insights",
    kicker: "Customer Discovery",
    title: "Understanding Participation Barriers",
    blocks: [
      {
        kind: "text",
        text: "I conducted customer discovery across more than 20 local businesses. The objective was to understand how businesses approached participation and how readers interacted with local publication content.",
      },
      {
        kind: "list",
        items: [
          { title: "Conversations and registrations", text: "Combined direct conversations with a review of existing registration information." },
          { title: "Consumer interviews", text: "Looked at how readers interacted with local publication content." },
          { title: "Competitive analysis", text: "Compared how similar local magazines organize stories and invite submissions." },
        ],
      },
      {
        kind: "text",
        text: "Rather than immediately assuming that the issue could be resolved through a more prominent registration button, I examined the broader participation journey and the information users needed before taking action.",
      },
      { kind: "todo", text: "How many direct conversations and consumer interviews, and one thing they said." },
      { kind: "subhead", text: "Two product priorities" },
      {
        kind: "list",
        items: [
          { title: "Readers", text: "Make editorial content easier to discover." },
          { title: "Local businesses", text: "Provide a clearer and more structured participation process." },
        ],
      },
      { kind: "text", text: "These priorities shaped the information architecture and functional requirements of the redesigned website." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "Separating Reader and Business Journeys",
    blocks: [
      {
        kind: "text",
        text: "I reframed the website as a platform serving two distinct types of users rather than a single editorial browsing experience. Separating their objectives helped establish more meaningful requirements for each journey, without forcing either group to navigate through unrelated content or actions.",
      },
      {
        kind: "decision",
        title: "Improve editorial content discovery",
        decision: "Introduce four clearly organized content sections, About, Archive, Submit, and Contact, and a browsable archive for previous publications.",
        why: "This structure was intended to make both current and historical content more accessible. The archive was treated as part of content discovery rather than simply a collection of older issues.",
        media: [
          { src: "/images/book/leucadia/new-home.webp", alt: "The redesigned homepage with the editorial mission", caption: "About: what the magazine is" },
          { src: "/images/book/leucadia/new-archive.webp", alt: "The editorial archive", caption: "Archive: every issue in one place" },
        ],
      },
      {
        kind: "decision",
        title: "Create a structured business submission workflow",
        decision: "Organize participation into three clear stages: enter business information, review the submission, and submit.",
        why: "A generic contact form leaves the purpose and expected information relatively open-ended. A structured workflow clarifies the process for businesses and supports more consistent information collection for the publication team. The review stage lets them identify incomplete or incorrect information before submission.",
        media: [
          { src: "/images/book/leucadia/new-submit.webp", alt: "Submit Your Business: name, category and location", caption: "1 · Enter business information" },
          { src: "/images/book/leucadia/new-preview.webp", alt: "Submission preview of a business entry", caption: "2 · Review the submission" },
          { src: "/images/book/leucadia/new-confirm.webp", alt: "Confirmation that the business has been submitted for editorial review", caption: "3 · Submit", shape: "page" },
        ],
      },
      { kind: "todo", text: "Alternatives considered for the submission path, and any trade-off." },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution",
    title: "Product Development and Prioritization",
    blocks: [
      {
        kind: "steps",
        items: [
          {
            n: "01",
            title: "User flows",
            text: "Translated research findings into requirements and mapped the routes to publications, business submission, and contact.",
            media: { src: `${L}/sketch.jpg`, alt: "Hand sketch of the user flow and the four-part page structure", shape: "photo" },
          },
          { n: "02", title: "Prototyping", text: "Built interactive prototypes to refine the content structure and submission workflow around the identified user needs." },
          { n: "03", title: "Prioritization", text: "Considered user value, implementation feasibility, and available resources. I prioritized the functions that directly supported content discovery and business participation." },
          { n: "04", title: "Usability testing", text: "Tested the prototype with users." },
        ],
      },
      { kind: "todo", text: "What usability testing found and what changed because of it." },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "A Clearer Structure for Both Journeys",
    blocks: [
      {
        kind: "media",
        items: [{ src: `${L}/walkthrough-poster.jpg`, video: "/videos/magazine_walkthrough.mp4", start: 2, alt: "A walkthrough of the redesigned Leucadia Magazine website", caption: "A walkthrough of the redesigned site" }],
      },
      {
        kind: "list",
        items: [
          { title: "Delivered", text: "A redesigned publication experience, clearer content organization, and a dedicated three-step business submission workflow." },
          { title: "My contribution", text: "Connected customer discovery with product requirements, feature prioritization, and prototype development." },
          { title: "Status", text: "This was a design project, so its effect on readers and submissions has not been measured." },
        ],
      },
      { kind: "subhead", text: "Proposed success metrics" },
      {
        kind: "list",
        items: [
          { title: "Business submissions", text: "Completion rate, abandonment rate, time required to complete a submission, and completeness of submitted information." },
          { title: "Content discovery", text: "Reader engagement with current and archived content." },
        ],
      },
      { kind: "text", text: "These metrics would help determine whether the redesigned workflows supported the platform's objectives after implementation." },
      { kind: "subhead", text: "What I learned" },
      {
        kind: "text",
        text: "This project taught me to distinguish between improving an existing interface and reconsidering the product requirements behind it. The most important change was recognizing that readers and participating businesses approached the same platform with different objectives. Defining those objectives clearly made subsequent product decisions more focused.",
      },
      { kind: "todo", text: "Any result after hand-off (client feedback, launch status). Not stated anywhere yet." },
    ],
  },
  {
    id: "design",
    nav: "Design",
    kicker: "Design Evidence",
    title: "Contact Page and Palette",
    blocks: [
      {
        kind: "media",
        items: [
          { src: `${L}/new-contact.webp`, alt: "The redesigned contact page", caption: "The new Contact page", shape: "page" },
        ],
      },
      { kind: "palette", heading: "Color palette", colors: [{ hex: "#FFFFFF", name: "White" }, { hex: "#000000", name: "Black" }] },
    ],
  },
];

/* ---------------------------------------------------------------- Vegan Kitchen ----------------------------------- */
// app/playground/vegan-kitchen/page.tsx (participants, quotes, findings and the five changes).

const V = "/images/vegan";

export const veganHero: Hero = {
  frame: "cover",
  media: { src: `${V}/page-hero-v3.jpg`, alt: "The staff dashboard and welcome screen on two phones" },
  logo: { src: `${V}/logo.png`, alt: "Vegan Kitchen", h: 52 },
  line: "Val's Vegan Kitchen is a restaurant ordering and management application concept. Customers browse and order food, while staff manage menu information and operational availability.",
  facts: [
    { label: "My role", value: "Product research, prototyping, and usability testing" },
    { label: "Team", value: "Academic team project, COGS 187A, UC San Diego" },
    { label: "Process", value: "An initial prototype, refined through two rounds of usability testing" },
  ],
};

export const veganStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "The Problem",
    title: "Customers and Staff Have Different Objectives",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Customers", text: "Want to discover products, customize orders, understand pricing, and complete purchases." },
          { title: "Staff", text: "Need to maintain accurate menu information, update product availability, and manage restaurant-related tasks efficiently." },
        ],
      },
      {
        kind: "text",
        text: "Although both groups interact with the same restaurant product, their responsibilities and information requirements are fundamentally different. The product needed to accommodate these differences while maintaining a coherent experience.",
      },
      {
        kind: "media",
        items: [
          { src: `${V}/f01.webp`, alt: "Version 1 home", caption: "Version 1: customer home" },
          { src: `${V}/f08.webp`, alt: "Version 1 staff dashboard", caption: "Version 1: staff dashboard" },
        ],
      },
    ],
  },
  {
    id: "insights",
    nav: "Testing",
    kicker: "Usability Testing & Insights",
    title: "Testing the Initial Prototype",
    blocks: [
      {
        kind: "text",
        text: "We evaluated the initial version through task-based usability testing. Two participants tested customer scenarios and two tested staff scenarios, thinking aloud as they worked. Each then compared our app with DoorDash and Chick-fil-A.",
      },
      {
        kind: "media",
        items: [
          { src: `${V}/interviewee-1-v2.jpg`, alt: "Xinyang.L, customer participant", caption: "Xinyang.L", tag: "Customer", shape: "photo" },
          { src: `${V}/interviewee-2-v3.jpg`, alt: "Frank.F, customer participant", caption: "Frank.F", tag: "Customer", shape: "photo" },
          { src: `${V}/interviewee-3.jpg`, alt: "Lexi.L, staff participant", caption: "Lexi.L", tag: "Staff", shape: "photo" },
          { src: `${V}/interviewee-4.jpg`, alt: "Kelly.Y, staff participant", caption: "Kelly.Y", tag: "Staff", shape: "photo" },
        ],
      },
      {
        kind: "list",
        items: [
          { title: "Student · customer", text: "Orders lunch during a 20-minute class break.", meta: "“I'm trying to figure out where the actual menu starts.”" },
          { title: "Working professional · customer", text: "Orders dinner for a group and looks for promotions.", meta: "“I'd simplify the Home page and make important actions stand out more.”" },
          { title: "Busy shift · staff", text: "An item sells out mid-rush and has to be marked unavailable.", meta: "“After I hit Save, I'm not sure the change actually went through.”" },
          { title: "Opening · staff", text: "Reviews availability and restocks before customers order.", meta: "“We want a clear entry for customers or workers.”" },
        ],
      },
      { kind: "subhead", text: "Everyone finished their task, but four issues emerged" },
      {
        kind: "list",
        items: [
          { title: "Customization", text: "Participants had difficulty locating customization options and overlooked the small add-on labels." },
          { title: "Information hierarchy", text: "The home screen was crowded, and important actions were difficult to identify." },
          { title: "Save feedback", text: "Staff received no confirmation after saving changes, so they went back to check." },
          { title: "Entry points", text: "The app opened on the menu, with no distinct entry for customers and employees." },
        ],
      },
      { kind: "text", text: "The findings helped the team reconsider which problems required functional changes rather than visual refinement alone." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "Designing Around Responsibilities",
    blocks: [
      {
        kind: "decision",
        title: "Introduce role-based entry points",
        decision: "Our team introduced separate entry points for customers and restaurant staff.",
        why: "The initial experience did not clearly establish who was entering. One staff participant asked for “a clear entry for customers or workers.”",
        media: [{ src: `${V}/f14.webp`, alt: "Welcome screen with Staff and Customer login" }],
      },
      {
        kind: "decision",
        title: "Give each role its own workflow",
        decision: "Direct customers toward menu browsing and ordering, and give staff access to operational management tools.",
        why: "The two groups did not share the same primary objectives. Each experience can prioritize the information and actions relevant to that user's responsibilities.",
        media: [
          { src: `${V}/f15.webp`, alt: "Customer home", caption: "Customer" },
          { src: `${V}/f23.webp`, alt: "Staff dashboard", caption: "Staff" },
        ],
      },
      {
        kind: "decision",
        title: "Make operational changes explicit",
        decision: "Show explicit confirmation feedback after changes are saved.",
        why: "Staff testing revealed uncertainty about whether updates had been saved. This was a potential operational problem because menu information and availability needed to be maintained accurately.",
        media: [
          { src: `${V}/f13.webp`, alt: "Availability report without confirmation", caption: "Before" },
          { src: `${V}/f28.webp`, alt: "Availability report with a success banner", caption: "After" },
        ],
      },
      {
        kind: "decision",
        title: "Simplify product discovery and customization",
        decision: "Reorganize product information and group customization options more clearly.",
        why: "Certain menu items, add-ons, and important actions were difficult to identify. Customers needed to understand available choices before proceeding to the cart and checkout.",
        media: [
          { src: `${V}/f04.webp`, alt: "Version 1 item page with small add-on text", caption: "Before" },
          { src: `${V}/f18.webp`, alt: "Version 2 item page with grouped, larger add-ons", caption: "After" },
        ],
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution",
    title: "Supporting Interface Revisions",
    blocks: [
      {
        kind: "steps",
        items: [
          { n: "1", title: "Navigation bar", text: "Replaced the drop shadow with a thin line and strengthened the blur behind item names." },
          { n: "2", title: "Text size", text: "Set a larger size for labels and counts, and removed the discount badge." },
          { n: "3", title: "Borders & margins", text: "Removed tile borders and tightened the margins to make the grid less busy." },
          { n: "4", title: "Save confirmation", text: "Added the orange banner to staff screens." },
          { n: "5", title: "Login entry", text: "Added the welcome screen before the menu." },
        ],
      },
      { kind: "todo", text: "Your own part in the group: which screens, sessions or changes you led." },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "Revised Customer and Staff Prototypes",
    blocks: [
      {
        kind: "text",
        text: "The team completed two rounds of usability testing and developed revised customer and staff prototypes. The iteration introduced role-specific entry points, clearer ordering workflows, and explicit feedback for operational updates. Its effect on ordering or staff efficiency has not been measured.",
      },
      {
        kind: "feature",
        items: [
          { feature: "Ordering", solution: "Menu categories open from the home screen, with a photo for each product.", media: { src: `${V}/f17.webp`, alt: "Smashburgers category" } },
          { feature: "Cart & checkout", solution: "Customers review items, apply promo codes, and choose delivery or pickup.", media: { src: `${V}/f19.webp`, alt: "Cart" } },
          { feature: "Menu management", solution: "Staff edit categories and items, including prices, availability, and add-ons.", media: { src: `${V}/f24.webp`, alt: "Menu editor" } },
          { feature: "Availability & schedule", solution: "Staff mark items as sold out, set store hours and prep times, and pause orders.", media: { src: `${V}/f29.webp`, alt: "Schedule and hours" } },
        ],
      },
      { kind: "subhead", text: "What I learned" },
      {
        kind: "text",
        text: "This project demonstrated why products serving multiple user groups should be designed around their actual responsibilities rather than a single generic user journey. The most useful testing findings were those that revealed problems in the underlying workflow, not simply preferences about interface appearance.",
      },
      { kind: "todo", text: "Confirm: what did the second round of testing cover, and was version 2 in it? The classic page doesn't say." },
    ],
  },
];

/* --------------------------------------------------------------------- L'Oréal ----------------------------------- */
// app/playground/loreal/page.tsx and its research images, in its order: the set, research, four decisions, sketch to
// box, what we didn't test, the team. A team project: the decisions were made together.

const O = "/images/loreal";

export const lorealHero: Hero = {
  frame: "cover",
  pos: "50% 55%",
  media: { src: `${O}/card-box-v5.jpg`, alt: "A black-and-white render of the UniSkin Duo box with both bottles" },
  logo: { src: `${O}/logo.png`, alt: "L'Oréal", h: 22, ink: true },
  line: "Our team developed UniSkin Duo, a concept combining a foundation with a matching cleansing oil. It addresses barriers that may prevent men with limited makeup experience from entering the category.",
  facts: [
    { label: "My part", value: "Consumer research, competitive analysis, concept development, and supporting design" },
    { label: "Team", value: "Croissant au San Diego: Yifei Liu · Lechen Tao · Sihan Wang" },
    { label: "Status", value: "L'Oréal Brandstorm 2025 competition concept, not launched" },
  ],
};

export const lorealStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "Market Opportunity",
    title: "Lowering the Barrier to Entry",
    blocks: [
      {
        kind: "text",
        text: "Men who are new to cosmetics may face challenges beyond finding a suitable foundation. They may have limited familiarity with product categories, application methods, shade selection, and makeup removal. Our team explored whether simplifying the overall routine could address these barriers more effectively than focusing solely on the foundation itself.",
      },
      {
        kind: "media",
        items: [{ src: "/images/book/loreal/cover.webp", alt: "The I Come foundation and the I Go cleansing oil side by side", caption: "The set we proposed: I Come and I Go", shape: "photo" }],
      },
    ],
  },
  {
    id: "insights",
    nav: "Research",
    kicker: "Consumer Research",
    title: "What the Research Supported",
    blocks: [
      {
        kind: "text",
        text: "Our research included consumer interviews, a survey with 208 respondents, and a competitive review of existing cosmetics products. Not everyone answered every question, so each finding has its own sample.",
      },
      {
        kind: "list",
        items: [
          { title: "46%", text: "selected a natural look as an important foundation feature (175 responses, multiple selection)" },
          { title: "76%", text: "expressed interest or openness toward a 2-in-1 foundation formula: 30% were very interested, and 46% were unsure it would be professional enough (175 respondents). This does not confirm demand for the two-product set" },
          { title: "68%", text: "would try, or might try, a men's foundation with skincare ingredients (175 respondents)" },
          { title: "53%", text: "of non-users reported that they did not know much about makeup (32 non-users)" },
        ],
      },
      { kind: "subhead", text: "Conclusions" },
      {
        kind: "list",
        items: [
          { title: "Audience", text: "Male students and young professionals aged 18–30 who are new to makeup, likely have oily skin, and want a natural, long-lasting finish." },
          { title: "Competitor gap", text: "Four of the five luxury brands we reviewed sell skincare foundations, and all market them to women. None sells one with a cleansing oil." },
          { title: "Opportunity", text: "A concept focused on making the complete routine easier to understand, from application to removal." },
        ],
      },
      {
        kind: "gallery",
        device: "doc",
        title: "Research documents",
        note: "One page at a time. Enlarge any page to read the details.",
        items: [
          { src: `${O}/outline-portrait.webp`, alt: "Product outline: the client portrait, a male student or young professional, 18–30, new to makeup", tag: "Product outline", caption: "The client portrait: who the product is for, their traits and their needs" },
          { src: `${O}/brands.webp`, alt: "Analysis of L'Oréal's men's brands: Men Expert, Biotherm Homme and Garnier Men", tag: "Competitor analysis", caption: "L'Oréal's own men's lines: positioning, R&D and price" },
          { src: `${O}/competitors-estee.webp`, alt: "Luxury foundations compared: Estée Lauder product pages and ingredients", tag: "Competitor analysis", caption: "Luxury foundations: product pages and ingredient lists" },
          { src: `${O}/competitors-others.webp`, alt: "Luxury foundations compared, including Chanel, Dior, YSL and Givenchy", tag: "Competitor analysis", caption: "More luxury foundations: skincare foundations, all marketed to women" },
        ],
      },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "Making Men's Makeup More Approachable",
    blocks: [
      {
        kind: "decision",
        title: "Focus on men new to makeup",
        decision: "Our team selected men with limited makeup experience as the primary target audience.",
        why: "This allowed the concept to address a more specific set of problems, including uncertainty around product selection and the overall makeup routine.",
        tradeoff: "A narrower customer segment makes the problem easier to define but may limit the concept's relevance to experienced users seeking greater customization.",
      },
      {
        kind: "decision",
        title: "Deliver a complete routine",
        decision: "The team proposed combining a foundation with a matching cleansing oil, so beginners could get a more complete routine in one purchasing decision.",
        why: "The research indicated that limited product knowledge could be a barrier to adoption. A matched pair was intended to reduce uncertainty about what additional products might be required.",
        alternatives: "Sell the foundation alone and leave beginners to identify a remover independently.",
        tradeoff: "Bundling may simplify the initial decision, but it could increase the upfront price and reduce customers' flexibility to choose products separately. Its commercial viability would require further validation.",
      },
      {
        kind: "decision",
        title: "Make the product visible",
        decision: "Include a viewing window in the outer packaging so the product is visible before purchase.",
        why: "This supports product recognition.",
        tradeoff: "The window cannot independently guarantee an appropriate shade match, and it adds constraints to the box structure.",
        media: [{ src: `${O}/render-angle.webp`, alt: "Rendered box with the foundation bottle visible in its window", shape: "photo" }],
      },
      {
        kind: "decision",
        title: "Connect the two products through naming",
        decision: "Name the foundation I Come and the cleansing oil I Go.",
        why: "The names communicate the complementary roles of application and removal within the routine.",
        tradeoff: "The names don't identify the product, so labels state the actual function of each item.",
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution",
    title: "Developing the Packaging Concept",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Iterations", text: "Three hand sketches of the box structure, followed by a plan with dimensions in centimeters." },
          { title: "3D model", text: "A Cinema 4D model to check the proportions." },
          { title: "Render", text: "The final box with both bottles." },
        ],
      },
      {
        kind: "media",
        items: [
          { src: `${O}/sketches.webp`, alt: "Three iterations of the box structure", caption: "Iterations", shape: "web" },
          { src: `${O}/modeling-screen.webp`, alt: "The box modeled in Cinema 4D", caption: "3D model", shape: "web" },
        ],
      },
      { kind: "text", text: "The three of us made these decisions together." },
      { kind: "todo", text: "Your own part in the team (for example research, strategy or packaging)." },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "Final Concept and Further Validation",
    blocks: [
      {
        kind: "text",
        text: "The project resulted in a consumer product concept supported by market research, customer segmentation, competitive analysis, and product positioning. The final deliverables included the proposed two-product routine, packaging concepts, and competition presentation materials.",
      },
      {
        kind: "feature",
        items: [
          { feature: "I Come", solution: "Foundation in 20+ shades with skincare ingredients, in lightweight recycled glass.", media: { src: `${O}/final-layout-come.webp`, alt: "I Come foundation pack", shape: "photo" } },
          { feature: "I Go", solution: "Cleansing oil made with nourishing oils, in high-transparency PCR plastic.", media: { src: `${O}/final-layout-b.webp`, alt: "I Go cleansing oil pack", shape: "photo" } },
        ],
      },
      { kind: "subhead", text: "Further validation" },
      {
        kind: "list",
        items: [
          { title: "Bundle demand", text: "Whether customers would prefer the set over buying the two products separately." },
          { title: "Willingness to pay", text: "Whether first-time users would accept the $80–100 we proposed." },
          { title: "Use and satisfaction", text: "Shade selection confidence before purchase, and product satisfaction after actual use." },
        ],
      },
      { kind: "lead", text: "The survey supported several aspects of the product direction, but it did not establish confirmed demand for the final bundle." },
      {
        kind: "text",
        text: "This project taught me to distinguish between evidence supporting a particular customer need and evidence validating a proposed commercial solution. Consumer interest in a product feature does not automatically establish demand for a complete product offering.",
      },
    ],
  },
  {
    id: "team",
    nav: "Team",
    kicker: "The Team",
    title: "Croissant au San Diego",
    blocks: [
      {
        kind: "media",
        items: [{ src: `${O}/team.jpg`, alt: "Yifei Liu, Lechen Tao, and Sihan Wang with the L'Oréal Brandstorm 2025 screen", caption: "Yifei Liu · Lechen Tao · Sihan Wang", shape: "photo" }],
      },
    ],
  },
];

/* --------------------------------------------------------------------- Tequila ----------------------------------- */
// app/web/leucadia-tequila/page.tsx. No public live site: no View Website link.

const T = "/images/leucadia-tequila";

export const tequilaHero: Hero = {
  frame: "cover",
  media: { src: `${T}/page-hero.jpg`, alt: "A Leucadia 1875 bottle on the website's hero" },
  logo: { src: `${T}/logo.png`, alt: "Leucadia 1875", h: 34, ink: true },
  line: "Leucadia 1875 is a tequila brand offering three expressions. I worked on a digital brand and shopping experience that communicates the identity of each product while staying consistent across the website.",
  facts: [
    { label: "Role", value: "Product Management Intern, Posse.io" },
    { label: "Platforms", value: "Desktop and mobile prototypes" },
    { label: "Product", value: "Blanco, Reposado, and Añejo" },
  ],
};

const tequilaScene = (n: 1 | 2 | 3, name: string, caption: string) => ({
  kind: "media" as const,
  items: [{ src: `${T}/scene-${n}-poster.jpg`, video: `/videos/tequila_scene${n}.mp4`, alt: `${name} on the desktop site: product story to Add to Bag`, tag: "Desktop website", caption }],
});

export const tequilaStory: Milestone[] = [
  {
    id: "problem",
    nav: "Brief",
    kicker: "The Business Challenge",
    title: "Balancing Brand Storytelling With Commerce",
    blocks: [
      {
        kind: "text",
        text: "Premium consumer products require customers to understand what makes them distinctive before making a purchase decision. However, a website that focuses entirely on brand storytelling can make essential purchase information difficult to find. The challenge was to communicate the identity of each tequila expression without introducing unnecessary complexity into the shopping process.",
      },
      {
        kind: "text",
        text: "I reviewed comparable luxury product websites to understand how premium brands communicate product identity, present information, and guide customers toward purchase decisions. The research informed the product's content structure and shopping experience rather than simply providing visual references.",
      },
      { kind: "todo", text: "Which sites you compared, and what you took from them." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "Three Expressions, One Shopping Framework",
    blocks: [
      {
        kind: "decision",
        title: "Distinct presentations, one structure",
        decision: "Develop distinct presentations for Blanco, Reposado, and Añejo while retaining a consistent information hierarchy and purchasing workflow.",
        why: "Each product could communicate its own identity without requiring customers to learn a different way to browse information or navigate toward purchase.",
        tradeoff: "Entirely separate experiences would increase development complexity and make the website less consistent. An identical presentation would limit the ability to communicate meaningful product differences.",
      },
      {
        kind: "gallery",
        device: "mobile",
        title: "Blanco, Reposado, and Añejo on mobile",
        note: "The top of each mobile product page.",
        items: [
          { src: `${T}/m35.webp`, alt: "Blanco product hero on mobile", caption: "Blanco" },
          { src: `${T}/m36.webp`, alt: "Reposado product hero on mobile", caption: "Reposado" },
          { src: `${T}/m37.webp`, alt: "Añejo product hero on mobile", caption: "Añejo" },
        ],
      },
      {
        kind: "decision",
        title: "A consistent responsive structure",
        decision: "Follow the same product structure on desktop and mobile: product introductions, relevant stories, product information, and purchasing options.",
        why: "This was intended to maintain brand recognition and predictable navigation. Mobile was adapted to smaller screens without introducing a separate product journey.",
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution",
    title: "Weighing Experience Against Implementation",
    blocks: [
      {
        kind: "text",
        text: "I discussed technical feasibility and implementation considerations with engineers. Rather than evaluating every interaction solely on visual appeal, I considered its contribution to the product experience and the resources required to implement it. The priority was to preserve the essential product discovery and purchase workflows while keeping the experience practical to develop.",
      },
      {
        kind: "text",
        text: "On desktop, each page opens with the story of the tequila, continues with serving ideas, and ends with size, price, and Add to Bag.",
      },
      { kind: "subhead", text: "Blanco" },
      tequilaScene(1, "Blanco", "Double distillation and ocean-blue agave, then serving ideas and purchase."),
      { kind: "subhead", text: "Añejo" },
      tequilaScene(2, "Añejo", "Two years in bourbon barrels, then pairings, delivery options, and purchase."),
      { kind: "subhead", text: "Reposado" },
      tequilaScene(3, "Reposado", "Oak, vanilla, and smoke, then how to enjoy it, purchase, and the other two expressions."),
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "Desktop and Mobile Prototypes",
    blocks: [
      {
        kind: "text",
        text: "I developed desktop and mobile prototypes for the three tequila expressions, supported by a shared product information structure and shopping experience. They demonstrate how distinct brand identities could coexist within a consistent e-commerce framework. Sales and conversion have not been measured.",
      },
      {
        kind: "text",
        text: "This project reinforced that a premium digital experience is not defined by visual complexity alone. Product storytelling, information clarity, and purchase accessibility need to work together to support the same business objective.",
      },
      {
        kind: "gallery",
        device: "mobile",
        title: "The mobile homepage, top to bottom",
        items: [
          { src: `${T}/m29.webp`, alt: "Mobile homepage hero: a close-up of the Leucadia bottle", caption: "A close-up of the bottle" },
          { src: `${T}/m30.webp`, alt: "The hero hands off to the collection", caption: "The collection opens" },
          { src: `${T}/m31.webp`, alt: "All three expressions on the beach", caption: "All three expressions" },
          { src: `${T}/m32.webp`, alt: "Gift set: pick three, get 20% off", caption: "Gift set: pick three, save 20%" },
          { src: `${T}/m33.webp`, alt: "Accessories carousel", caption: "Accessories" },
          { src: `${T}/m34.webp`, alt: "Newsletter sign-up, menus and social links", caption: "Newsletter sign-up and footer" },
        ],
      },
      { kind: "todo", text: "What happened to the design after hand-off (built, launched, feedback)." },
    ],
  },
];

/* ---------------------------------------------------------------- AI Trip Planning -------------------------------- */
// Research, testing and decisions: Esme's own account (2027-01-01); there is no test record in the repo. Screens: the live
// demo, which states that its voice is simulated and no AI model is connected, and the wireframes in reference/trip-planning. The product leads: the cover is the classic card's video.

const P = "/images/trip-planning";

export const tripHero: Hero = {
  // the classic homepage's card (components/portfolio/mosaic-home.tsx): the planner on a blue-lit car's centre screen
  media: { src: `${P}/card-interior.jpg`, alt: "The AI trip planner's in-car interface on the centre screen of a blue-lit car at night" },
  frame: "cover",
  pos: "72% 50%",
  line: "I independently conceptualized and developed this trip planner from 0 to 1. It explores how conversational AI can simplify personalized, multi-stop planning without asking users to organize every destination, preference, and constraint by hand.",
  facts: [
    { label: "Role", value: "Independent AI product development · personal project" },
    { label: "My work", value: "Market research, competitive analysis, product requirements, prototype development, user testing, and AI conversation design" },
    { label: "Status", value: "Prototype. The public demo uses simulated voice and a demo interpreter, with no AI model connected" },
  ],
};

export const tripStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "Identifying the Product Opportunity",
    title: "Reducing Planning Effort in an Automotive Environment",
    blocks: [
      {
        kind: "text",
        text: "Planning a multi-stop trip involves coordinating destinations, travel preferences, route order, driving duration, and other practical constraints. Conventional planning experiences may require users to search for places individually, compare options, and manually adjust their itineraries. Within an automotive interface, these interactions can introduce additional effort and complexity.",
      },
      {
        kind: "text",
        text: "The product objective was not simply to add an AI assistant to a vehicle interface. It was to help users move from a travel intention to a relevant itinerary with less unnecessary effort.",
      },
      {
        kind: "media",
        items: [{ src: `${P}/live-five-stops.webp`, alt: "The live demo: a five-stop San Diego trip plan beside the route map on the car's centre screen", caption: "The live demo with a five-stop day in San Diego" }],
      },
      { kind: "subhead", text: "Initial hypothesis: would users naturally provide enough information?" },
      {
        kind: "text",
        text: "My initial hypothesis was that users would communicate their travel preferences and constraints through natural language without requiring structured guidance. The first prototype therefore prioritized direct itinerary generation. Users described the trip they wanted to take, and the AI generated a multi-stop itinerary from the information provided. This minimized the interaction required to obtain a recommendation.",
      },
      { kind: "subhead", text: "Testing the initial assumption" },
      {
        kind: "text",
        text: "I conducted an initial round of usability testing with approximately 10 users. It revealed a difference between the behavior I had anticipated and the information users actually provided. They frequently omitted relevant preferences, including budget, preferred driving duration, passenger needs, and travel constraints.",
      },
      {
        kind: "text",
        text: "Although the AI could generate an itinerary from a short request, the recommendation was not always sufficiently aligned with the user's actual needs. Feedback was 40% positive and 60% dissatisfied. Producing an itinerary quickly was not sufficient to create a satisfactory planning experience.",
      },
      { kind: "subhead", text: "Root cause: the product relied too heavily on user input" },
      {
        kind: "text",
        text: "My approach assumed that users knew which information was relevant to the planning process. In practice, they often expressed a general travel goal without specifying the constraints necessary to generate an appropriate recommendation. The product depended on users identifying information that the system itself could help them establish.",
      },
      {
        kind: "text",
        text: "Incomplete inputs could reduce recommendation relevance, create additional replanning effort, and potentially lead users to abandon the process. This changed the product question from how quickly AI could generate a route to how effectively the system could understand the trip before generating it.",
      },
      { kind: "todo", text: "Timeline, and the original test notes behind the 40% and 100% feedback figures." },
    ],
  },
  {
    id: "execution",
    nav: "Decisions",
    kicker: "Redesigning the AI Conversation",
    title: "From Passive Responses to Proactive Clarification",
    blocks: [
      {
        kind: "text",
        text: "Based on the initial findings, I revised the AI conversation logic through prompt engineering. Instead of treating the first user message as a complete set of requirements, the system was designed to evaluate whether essential travel information was missing and ask targeted follow-up questions before generating an itinerary.",
      },
      { kind: "subhead", text: "Revised product logic" },
      {
        kind: "list",
        items: [
          { title: "1. Interpret", text: "Interpret the user's travel request." },
          { title: "2. Identify", text: "Identify relevant preferences and constraints." },
          { title: "3. Check", text: "Determine whether essential information is missing." },
          { title: "4. Clarify", text: "Ask targeted clarification questions when necessary." },
          { title: "5. Generate", text: "Generate a personalized itinerary using the available context." },
        ],
      },
      {
        kind: "text",
        text: "The initial version optimized for immediate output, but user testing suggested that recommendation relevance required a better understanding of user preferences. Proactive clarification shifts part of the planning responsibility from the user to the system. Users no longer have to know every detail they should provide.",
      },
      { kind: "subhead", text: "Trade-off: recommendation quality vs. conversational friction" },
      {
        kind: "text",
        text: "Generating an itinerary immediately minimizes the time before users receive an output, but insufficient information can lead to repeated adjustments. Asking every possible question first would make the conversation unnecessarily lengthy and reduce the convenience of using AI. I compared three approaches.",
      },
      {
        kind: "list",
        items: [
          { title: "Immediate generation", text: "Fast initial responses, but greater dependence on the completeness of the user's original request." },
          { title: "Mandatory preference questionnaire", text: "More structured information collection, but greater interaction effort and reduced conversational flexibility." },
          { title: "Selected: proactive clarification", text: "Ask for additional information only when relevant preferences or constraints are missing, while retaining the flexibility of conversational input." },
        ],
      },
      {
        kind: "text",
        text: "The product goal was to collect enough context to improve the recommendation without creating unnecessary interaction.",
      },
      { kind: "subhead", text: "Supporting workflows" },
      {
        kind: "list",
        items: [
          { title: "In the car, before the trip", text: "Plan a route, adjust it by hand or with AI, or reopen a past one." },
          { title: "In the car, on the road", text: "Reroute to a café, add a charging stop, or change the destination." },
          { title: "On the phone", text: "View past routes or create a new one, then reorder, edit, or remove stops." },
        ],
      },
      {
        kind: "gallery",
        device: "desktop",
        title: "The wireframes",
        items: [
          { src: `${P}/wireframes-car.webp`, alt: "Wireframe flows for the in-car display, before and after starting the trip", caption: "Car flows" },
          { src: `${P}/wireframes-phone.webp`, alt: "Wireframe flows for the phone: past routes, new route, change, delete and reorder stops", caption: "Phone flows" },
        ],
      },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Validation & Outcomes",
    title: "Evaluating the Revised Conversation Logic",
    blocks: [
      {
        kind: "text",
        text: "Following the redesign, I conducted additional prototype testing to evaluate feedback on the revised AI interaction.",
      },
      {
        kind: "list",
        items: [
          { title: "Before", text: "40% positive feedback in the initial evaluation." },
          { title: "After", text: "100% positive feedback in follow-up prototype testing." },
          { title: "Change", text: "An improvement of 60 percentage points between prototype evaluations." },
        ],
      },
      {
        kind: "text",
        text: "The results provided encouraging evidence for the revised conversation approach. They come from small prototype evaluations, not a controlled experiment or production data.",
      },
      { kind: "subhead", text: "The interactive demo" },
      {
        kind: "feature",
        items: [
          { feature: "Trip request", solution: "The assistant asks, “Where would you like to go?” Voice input is simulated, so you type your answer." },
          { feature: "Route plan", solution: "Each stop lists its arrival time, length of stay, and the drive to the next one, beside the map." },
          { feature: "Unconfirmed details", solution: "The plan flags what it isn't sure about, such as whether a stop allows dogs, so the driver can check first." },
        ],
      },
      { kind: "subhead", text: "Defining product success" },
      {
        kind: "text",
        text: "I established optimization objectives around four metrics. Together, they would help evaluate whether proactive clarification improves recommendation relevance without creating unnecessary interaction.",
      },
      {
        kind: "list",
        items: [
          { title: "First-pass itinerary acceptance", text: "The proportion of generated itineraries that users accept without requesting another. This would show whether the system collects sufficient context on its first meaningful attempt." },
          { title: "Replanning frequency", text: "The number of times users request adjustments or new recommendations before accepting an itinerary. Repeated replanning may indicate that important preferences were not understood during the initial conversation." },
          { title: "Time to value", text: "The time between the initial travel request and an itinerary the user considers useful. A faster first response does not necessarily create value if the user must repeatedly revise its output." },
          { title: "User abandonment", text: "The proportion of users who leave before receiving or accepting an itinerary. This would help identify whether clarification introduces excessive friction." },
        ],
      },
      {
        kind: "text",
        text: "These are proposed metrics for further evaluation, rather than results that have already been measured in production.",
      },
      { kind: "subhead", text: "What I learned" },
      {
        kind: "text",
        text: "The project resulted in a working trip planning prototype, a revised conversation strategy, and a clearer framework for evaluating recommendation quality. It also challenged my initial assumption about user behavior.",
      },
      {
        kind: "text",
        text: "An effective AI experience needs to understand when a user's request is incomplete and determine how to obtain the information necessary to provide meaningful assistance. I learned to evaluate AI interactions through downstream user outcomes, including recommendation acceptance, repeated effort, and time to value, rather than treating response speed or visual sophistication as sufficient indicators of success.",
      },
    ],
  },
];

/* --------------------------------------------------------------------- Ocean Dive -------------------------------- */
// The live site only (bubbledive-sage.vercel.app) and the card video. No research or outcomes are claimed.

export const oceanHero: Hero = {
  factsBelow: true,
  media: { src: "/images/ocean-dive/card-poster.jpg", video: "/videos/ocean_dive_card.mp4", alt: "Ocean Dive gameplay: a right answer takes the submarine deeper" },
  line: "An interactive web-based quiz that turns ocean-related knowledge into a shared learning activity through game mechanics and role-based participation.",
  facts: [
    { label: "Role", value: "Independent product development · personal academic project, live on the web" },
    { label: "Workflows", value: "The Host presents the results · Players join a team and answer questions" },
  ],
};

export const oceanStory: Milestone[] = [
  {
    id: "concept",
    nav: "Concept",
    kicker: "Product Objective",
    title: "Learning Through Participation",
    blocks: [
      {
        kind: "text",
        text: "I wanted to explore how educational information could be presented through an interactive experience rather than a purely static format. The product was designed around questions, participation, and immediate engagement with the learning material.",
      },
      {
        kind: "bullets",
        heading: "How the quiz supports this",
        items: [
          "Teams compete to take a submarine as deep as they can.",
          "Teammates work out each answer together.",
          "Quick answers are worth more, but a wrong guess never sends the submarine back up.",
          "No team knows who is ahead until the end.",
        ],
      },
      { kind: "todo", text: "Course and timeline, and who it was made for." },
    ],
  },
  {
    id: "roles",
    nav: "Roles",
    kicker: "Product Decision",
    title: "Separate the Host and Player Experiences",
    blocks: [
      {
        kind: "text",
        text: "Separating these responsibilities supports a shared activity in which one person can coordinate the experience while others focus on participation.",
      },
      {
        kind: "list",
        items: [
          { title: "Host", text: "Facilitates the activity and reveals the ranking after every team has finished." },
          { title: "Players", text: "Participate by joining a team and answering questions." },
        ],
      },
      { kind: "media", items: [{ src: "/images/ocean-dive/home.webp", alt: "Ocean Dive start screen: choose Host or Player", caption: "The first choice: Host or Player" }] },
    ],
  },
  {
    id: "design",
    nav: "Rules",
    kicker: "Product Development",
    title: "From Concept to Working Website",
    blocks: [
      {
        kind: "text",
        text: "I independently developed the product concept, interaction flow, interface, and working website. This involved defining how users enter the experience, select their role, and engage with the quiz.",
      },
      {
        kind: "steps",
        items: [
          { n: "1–4", title: "Join a team", text: "Choose a team, from 1 to 4, and enter a name. Any teammate can press Start Game." },
          { n: "7", title: "Answer together", text: "There are seven questions, with 30 seconds for each." },
          { n: "+30", title: "Score by speed", text: "A correct answer earns 30 m within 10 seconds, 20 m within 20 seconds, and 10 m after that." },
          { n: "0", title: "No penalty", text: "A wrong answer adds 0 m. Teams can keep trying until time runs out." },
          { n: "?", title: "Hidden scores", text: "Other teams' depths stay hidden during the game." },
        ],
      },
      { kind: "media", items: [{ src: "/images/ocean-dive/how-to-play.webp", alt: "Ocean Dive how-to-play rules", caption: "The rules, as shown in the game" }] },
      {
        kind: "text",
        text: "The project resulted in an interactive web experience with distinct Host and Player workflows. Future evaluation could examine quiz participation, completion rates, and whether the interactive format supports users' understanding of the educational content. These outcomes have not been formally measured.",
      },
    ],
  },
];

/* ----------------------------------------------------------------- Mahjong Together ------------------------------- */
// The team's write-up (xil278.github.io/mahjong-together-portfolio) and its images, copied to /images/mahjong/writeup.
// Team project: Esme's part is competitive-space research, overall prototype design and user testing.

const M = "/images/mahjong/writeup";

export const mahjongHero: Hero = {
  // shown at 78% of its column so it doesn't overpower the title and line beside it
  scale: 0.78,
  factsBelow: true,
  media: { src: "/images/mahjong/card-poster.jpg", video: "/videos/mahjong_together_card.mp4", alt: "Mahjong Together: watch a game or play together online" },
  line: "A social learning and gameplay platform that explores how newcomers can gradually participate in Mahjong communities through learning, observation, discussion, and gameplay.",
  facts: [
    { label: "Course", value: "COGS 123 Social Computing, UC San Diego · Fall 2026" },
    { label: "Team", value: "Xinyi Liu · Sihan Wang · Xintong Liu · Junyou Feng" },
    { label: "My part", value: "Competitive research · overall prototype design · user testing" },
  ],
};

export const mahjongStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "The Product Problem",
    title: "Finding Players Is Not the Same as Feeling Ready to Play",
    blocks: [
      {
        kind: "text",
        text: "Mahjong is often played within established groups that have their own rules, customs, and social dynamics. Beginners may experience three kinds of difficulty.",
      },
      {
        kind: "list",
        items: [
          { title: "Discovery", text: "Finding opportunities to participate." },
          { title: "Knowledge", text: "Understanding the rules." },
          { title: "Social confidence", text: "Feeling comfortable making mistakes in front of experienced players." },
        ],
      },
      {
        kind: "text",
        text: "Our team initially explored ways to connect players, but further research suggested that accessibility involved more than matchmaking.",
      },
    ],
  },
  {
    id: "insights",
    nav: "Research",
    kicker: "User Research",
    title: "Barriers of Knowledge and Social Confidence",
    blocks: [
      {
        kind: "text",
        text: "Our team conducted an exploratory survey with 22 respondents, alongside competitive and secondary research. The competitive-space research was my part.",
      },
      {
        kind: "list",
        items: [
          { title: "12 of 21", text: "indicated that unclear rules could make them hesitate to join" },
          { title: "10 of 21", text: "expressed concern about slowing down a game" },
          { title: "14 of 22", text: "reported that they would usually ask another player for help first" },
        ],
      },
      { kind: "text", text: "These findings suggested that participation barriers involved both knowledge and social confidence." },
      { kind: "lead", text: "“It is uncomfortable if the person who teaches the rule talk with a condescending attitude.” (Survey respondent)" },
      { kind: "text", text: "The survey was exploratory and involved a limited, self-selected sample." },
      { kind: "todo", text: "What your competitive-space research covered (which products) and what it showed." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "From Instruction to Participation",
    blocks: [
      {
        kind: "text",
        text: "The first concept, Mahjong Mate, focused on helping users discover players, coordinate games, and connect across communities. However, finding a group does not necessarily resolve uncertainty about the rules or concerns about participating in an unfamiliar social setting. This led the team to explore a direction centered around learning support.",
      },
      {
        kind: "decision",
        title: "First pivot · AI Mahjong Coach",
        decision: "The first prototype introduced structured instructions, rule clarification, and AI-assisted support for players at a physical Mahjong table.",
        why: "Our hypothesis was that accessible rule explanations and in-game guidance could help beginners participate more confidently.",
        media: [
          { src: `${M}/v1-phone.webp`, alt: "AI Mahjong Coach on a phone" },
          { src: `${M}/v1-coach.webp`, alt: "AI Mahjong Coach rule help" },
        ],
      },
      {
        kind: "decision",
        title: "Second pivot · Mahjong Together",
        decision: "Rather than focusing exclusively on teaching rules, create a gradual pathway into participation: learn, observe, discuss, and participate.",
        why: "Information can reduce knowledge barriers, but social participation also requires opportunities to observe, ask questions, and engage without immediately committing to gameplay. Users can take part at different levels of confidence.",
        alternatives: "Keep improving the instruction-focused coach.",
        tradeoff: "The pathway depends on other people being there, including experienced players willing to answer questions.",
        media: [{ src: `${M}/concept.webp`, alt: "The concept: learn, watch, ask, play" }],
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution: Prototype & Testing",
    title: "Using Evaluation to Challenge Our Assumptions",
    blocks: [
      {
        kind: "steps",
        items: [
          { n: "1", title: "Prototype V1", text: "The AI Mahjong Coach offered users a way to ask for help during different stages of gameplay.", media: { src: `${M}/v1-setup.webp`, alt: "V1 setup flow" } },
          { n: "2", title: "First evaluation · weeks 7–8", text: "In an informal classroom evaluation, users required considerable explanation before interacting independently, and the prototype depended on physical tiles. One tester wrote: “Not clear if I play mahjong on app or its tutorial?” This challenged our assumption that clearer instructions were sufficient to enable participation." },
          { n: "3", title: "Prototype V2", text: "I contributed the overall prototype design. The team planned the flow and user tests, then used Claude as a coding assistant to build a working web app for class testing.", media: { src: `${M}/wireframes.webp`, alt: "V2 wireframes" } },
          {
            n: "4",
            title: "Second evaluation · week 10",
            text: "The team received an overall satisfaction rating of 5 out of 5 from three survey responses. The feedback also identified a potential accessibility barrier for players unfamiliar with Chinese characters.",
            media: { src: `${M}/eval-session.webp`, alt: "The week 10 evaluation session", shape: "photo" },
          },
          { n: "5", title: "Tile translation", text: "The team introduced interactive tile translations in response. This feature was not formally evaluated." },
        ],
      },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "A Participation-centered Platform",
    blocks: [
      {
        kind: "feature",
        items: [
          { feature: "Learn", solution: "Access introductory explanations of essential Mahjong rules.", media: { src: `${M}/t-learn.webp`, alt: "Learn: short rule lessons" } },
          { feature: "Observe", solution: "Watch gameplay to understand how rules are applied in practice.", media: { src: `${M}/t-observe.webp`, alt: "Observe: watch real games" } },
          { feature: "Discuss", solution: "Ask questions and interact with others while observing the game.", media: { src: `${M}/t-discuss.webp`, alt: "Discuss: table chat" } },
          { feature: "Participate", solution: "Join a game when the user feels ready to play.", media: { src: `${M}/t-participate.webp`, alt: "Participate: play your first hand" } },
        ],
      },
      {
        kind: "list",
        items: [
          { title: "Delivered", text: "Two prototype directions, ending in a platform that combines rule learning, observation, discussion, and digital gameplay. I contributed competitive research, prototype design, and user testing." },
          { title: "Main risk", text: "The app needs enough players, including some willing to help. Our demo uses simulated players, so it doesn't test this." },
          { title: "Next step", text: "Run a pilot with a Mahjong club that already has regular players." },
          { title: "Limits", text: "Both evaluations were small, informal classroom sessions, so the results are early feedback rather than proof." },
        ],
      },
      { kind: "subhead", text: "What I learned" },
      {
        kind: "text",
        text: "Solving an initial usability or knowledge problem does not necessarily address the underlying reason users hesitate to participate. The most important iteration was not adding more instructional content. It was reconsidering the product objective and recognizing that beginners also needed a socially accessible way to engage.",
      },
    ],
  },
];
