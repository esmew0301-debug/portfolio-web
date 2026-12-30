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
  line: "A redesign of Leucadia Magazine's website, focused on helping readers explore local stories and giving businesses a clearer way to submit their work.",
  facts: [
    { label: "Role", value: "Product Manager Intern, Posse.io" },
    { label: "When", value: "May – Jun 2026" },
    { label: "Project", value: "Website redesign (design project)" },
  ],
};

export const magazineStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "The Problem",
    title: "A Cluttered Site, Two Unmet Needs",
    blocks: [
      {
        kind: "text",
        text: "The original website was organized around Home, Technology, Photos, Credits, and Contact, which made its content difficult to browse. Businesses also had no dedicated submission process and had to rely on a general contact form.",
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
    kicker: "Research & Insights",
    title: "Two Audiences, One Platform",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Existing-site analysis", text: "Reviewed the old site's structure, navigation, and the steps a business had to take to get in touch." },
          { title: "Comparable local magazines", text: "Looked at how similar magazines organize their stories and invite submissions." },
          { title: "Interviews" },
        ],
      },
      { kind: "todo", text: "Who was interviewed (readers, businesses or both), how many, and one thing they said." },
      { kind: "subhead", text: "Two audiences, two distinct workflows" },
      {
        kind: "list",
        items: [
          { title: "Readers", text: "Come to browse. Their path is open-ended: scan the sections, dig into the archive, and read." },
          { title: "Local businesses", text: "Come to get featured. Their path is a task with a clear end: enter details, check a preview, and submit." },
        ],
      },
      { kind: "text", text: "Two audiences, two distinct workflows, one platform: the redesign had to support both without one getting in the way of the other." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "Discovery First, Then a Path In",
    blocks: [
      {
        kind: "decision",
        title: "Make stories easy to discover",
        decision: "I reorganized the site around four content sections (About, Archive, Submit, Contact) and a browsable archive.",
        why: "Readers had no clear way to browse the magazine's stories.",
        media: [
          { src: "/images/book/leucadia/new-home.webp", alt: "The redesigned homepage with the editorial mission", caption: "About: what the magazine is" },
          { src: "/images/book/leucadia/new-archive.webp", alt: "The editorial archive", caption: "Archive: every issue in one place" },
        ],
      },
      {
        kind: "decision",
        title: "Give businesses their own path",
        decision: "A guided three-step submission flow: enter the details, check a preview, and submit. Contact stays, but only for questions.",
        why: "A general contact form wasn't built for submissions, so businesses had no clear way in.",
        media: [
          { src: "/images/book/leucadia/new-submit.webp", alt: "Submit Your Business: name, category and location", caption: "1 · Enter the details" },
          { src: "/images/book/leucadia/new-preview.webp", alt: "Submission preview of a business entry", caption: "2 · Check the preview" },
          { src: "/images/book/leucadia/new-confirm.webp", alt: "Confirmation that the business has been submitted for editorial review", caption: "3 · Submitted for review", shape: "page" },
        ],
      },
      { kind: "todo", text: "Alternatives considered for the submission path, and any trade-off." },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution",
    title: "From Sketch to Tested Prototype",
    blocks: [
      {
        kind: "steps",
        items: [
          {
            n: "01",
            title: "User flows",
            text: "Sketched the flow first: homepage → publications → submit business information (enter details and photos, review, submit) → contact.",
            media: { src: `${L}/sketch.jpg`, alt: "Hand sketch of the user flow and the four-part page structure", shape: "photo" },
          },
          { n: "02", title: "Prototyping", text: "Built the flows as a prototype in Figma." },
          { n: "03", title: "Visual design", text: "Chose ocean photography, a color palette, and typography for the new site." },
          { n: "04", title: "Usability testing", text: "Ran usability tests on the prototype." },
        ],
      },
      { kind: "todo", text: "What usability testing found and what changed because of it." },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "The Redesigned Site",
    blocks: [
      {
        kind: "media",
        items: [{ src: `${L}/walkthrough-poster.jpg`, video: "/videos/magazine_walkthrough.mp4", start: 2, alt: "A walkthrough of the redesigned Leucadia Magazine website", caption: "A walkthrough of the redesigned site" }],
      },
      {
        kind: "list",
        items: [
          { title: "Four clear sections", text: "About, Archive, Submit, and Contact, each with one job." },
          { title: "Three-step submission", text: "Businesses enter their details, check a preview, and submit for editorial review." },
          { title: "Contact, for questions", text: "With submissions in their own flow, Contact is just for questions." },
        ],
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
  line: "An ordering app for a San Diego vegan restaurant, designed around two workflows: helping customers place orders and helping staff manage the menu during busy service hours.",
  facts: [
    { label: "My role", value: "UI/UX · usability testing" },
    { label: "Team", value: "Group project, COGS 187A, UC San Diego" },
    { label: "Process", value: "Version 1 → two rounds of usability testing → version 2" },
  ],
};

export const veganStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "The Problem",
    title: "Two Sides of One Counter",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Customers", text: "Need a clear way to browse, customize, and place orders." },
          { title: "Staff", text: "Need to manage menu items, availability, and incoming orders without slowing down service." },
        ],
      },
      {
        kind: "text",
        text: "So we designed one app with two sides: an ordering flow for customers and a dashboard for staff. We built version 1, then tested it.",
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
    title: "Four Think-Aloud Sessions, Four Problems",
    blocks: [
      {
        kind: "text",
        text: "We ran one think-aloud session per scenario, two with customers and two with staff. Each participant completed a task, then compared the app with DoorDash and Chick-fil-A.",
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
      { kind: "subhead", text: "Every task was completed, but four problems kept coming up" },
      {
        kind: "list",
        items: [
          { title: "Hard-to-find options", text: "Participants struggled to find customization options, and smaller add-on labels were frequently overlooked." },
          { title: "A crowded home screen", text: "The home screen felt busy at first glance. Participants wanted important actions to stand out more clearly." },
          { title: "Unclear save status", text: "Staff received no confirmation after saving changes, so they had to check again to make sure updates were applied." },
          { title: "Missing entry points", text: "Opening directly to the menu left customers and staff without a clear starting point." },
        ],
      },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "What Version 2 Changed",
    blocks: [
      {
        kind: "decision",
        title: "Two ways in",
        decision: "Customers and staff have different goals, so the app starts with separate entry points. Customers go directly to the ordering experience, while staff access their management dashboard.",
        why: "Version 1 opened straight onto the menu, so neither group had a clear place to start.",
        media: [{ src: `${V}/f14.webp`, alt: "Welcome screen with Staff and Customer login" }],
      },
      {
        kind: "decision",
        title: "Two workflows, one app",
        decision: "Customers browse the menu and customize orders. Staff manage orders, menu availability, and store operations from a dedicated dashboard.",
        why: "Customers want to order quickly; staff need to keep the menu accurate during a rush.",
        media: [
          { src: `${V}/f15.webp`, alt: "Customer home", caption: "Customer" },
          { src: `${V}/f23.webp`, alt: "Staff dashboard", caption: "Staff" },
        ],
      },
      {
        kind: "decision",
        title: "Confirm every save",
        decision: "Every staff save now shows an orange confirmation banner.",
        why: "Without feedback, staff couldn't tell whether a change had gone through.",
        media: [
          { src: `${V}/f13.webp`, alt: "Availability report without confirmation", caption: "Before" },
          { src: `${V}/f28.webp`, alt: "Availability report with a success banner", caption: "After" },
        ],
      },
      {
        kind: "decision",
        title: "Options that are easy to read",
        decision: "Add-ons are grouped, with larger labels and bigger item counts.",
        why: "In version 1, the small add-on labels and counts were easy to miss.",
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
    title: "Five Changes, One at a Time",
    blocks: [
      {
        kind: "steps",
        items: [
          { n: "1", title: "Navigation bar", text: "Replaced the drop shadow with a thin line to match the flat interface, and strengthened the blur behind item names." },
          { n: "2", title: "Text size", text: "Grouped add-ons under larger labels, enlarged item counts, and removed the discount badge." },
          { n: "3", title: "Borders & margins", text: "Removed tile borders and tightened margins so the grid feels calmer." },
          { n: "4", title: "Save confirmation", text: "Added an orange banner that appears after every save." },
          { n: "5", title: "Login entry", text: "Added a welcome screen that separates staff and customers from the start." },
        ],
      },
      { kind: "todo", text: "Your own part in the group: which screens, sessions or changes you led." },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "Version 2",
    blocks: [
      { kind: "text", text: "Version 2 addresses all four problems from testing. It hasn't been tested again since." },
      {
        kind: "feature",
        items: [
          { feature: "A clearer ordering flow", solution: "Menu categories are accessible from Home, with product photos, grouped add-ons, and a step-by-step checkout flow.", media: { src: `${V}/f17.webp`, alt: "Smashburgers category" } },
          { feature: "Cart & checkout", solution: "Review items, apply promo codes, and choose delivery or pickup in one streamlined flow.", media: { src: `${V}/f19.webp`, alt: "Cart" } },
          { feature: "Menu management", solution: "Edit menus, categories, and items, including each item's price, availability, and add-ons.", media: { src: `${V}/f24.webp`, alt: "Menu editor" } },
          { feature: "Availability & schedule", solution: "Mark items as sold out with every save confirmed, and set store hours, prep time, or pause orders.", media: { src: `${V}/f29.webp`, alt: "Schedule and hours" } },
        ],
      },
      { kind: "todo", text: "Confirm: was version 2 tested again? The classic page doesn't say." },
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
  line: "UniSkin Duo is a men's complexion-care concept developed for L'Oréal Brandstorm 2025. We paired a lightweight foundation with a matching cleansing oil to give first-time users a more approachable way to start and remove makeup.",
  facts: [
    { label: "Competition", value: "L'Oréal Brandstorm 2025" },
    { label: "Team", value: "Croissant au San Diego: Yifei Liu · Lechen Tao · Sihan Wang" },
    { label: "Status", value: "Competition concept, not launched" },
  ],
};

export const lorealStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "The Brief",
    title: "A Simpler First Step Into Makeup",
    blocks: [
      {
        kind: "text",
        text: "The brief asked for a foundation for men. Before deciding what to make, we needed to understand who would use it and what was holding them back.",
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
    kicker: "Research & Insights",
    title: "What We Learned",
    blocks: [
      {
        kind: "text",
        text: "We ran a bilingual survey (208 respondents across 3+ countries, though not everyone answered every question), interviewed users, and reviewed competitors.",
      },
      {
        kind: "list",
        items: [
          { title: "46%", text: "chose a natural look as the most important foundation feature (n = 175, multi-select)" },
          { title: "76%", text: "were open to a 2-in-1 foundation formula, not the bundle we later proposed: 30% very interested, 46% unsure it would look professional enough (n = 175)" },
          { title: "68%", text: "would try a men's foundation with skincare (essence) ingredients (n = 175)" },
          { title: "53%", text: "of non-users said they knew little about makeup (n = 32)" },
        ],
      },
      { kind: "subhead", text: "What that told us" },
      {
        kind: "list",
        items: [
          { title: "Audience", text: "Male students and young professionals, 18–30, likely with oily skin and new to makeup, who want something convenient, long-lasting, and natural-looking." },
          { title: "Competitor gap", text: "Four of the five luxury brands we reviewed sell skincare foundations, all marketed to women. None pairs a foundation with a cleansing oil." },
          { title: "Opportunity", text: "A simple first routine: one product to apply, one to remove." },
        ],
      },
      {
        kind: "gallery",
        device: "doc",
        title: "The research behind it",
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
    title: "Four Decisions That Shaped the Concept",
    blocks: [
      {
        kind: "decision",
        title: "Choosing the customer",
        decision: "Focus on men who are new to makeup.",
        why: "Research suggested that many potential users wanted natural coverage but lacked familiarity with complexion products. We prioritized an easy first experience over a feature-heavy product.",
        tradeoff: "A focused entry point may not meet the preferences of experienced makeup users.",
      },
      {
        kind: "decision",
        title: "Choosing the product strategy",
        decision: "Pair foundation with a matching cleansing oil.",
        why: "First-time users may not know which product to use for makeup removal. A matched set gives them a clear application and removal routine.",
        alternatives: "Foundation only, leaving shoppers to find a remover on their own.",
        tradeoff: "The bundle simplifies product selection, but increases the upfront purchase cost and limits flexibility.",
      },
      {
        kind: "decision",
        title: "Choosing the packaging",
        decision: "Give shoppers a view of the product before opening the box.",
        why: "The viewing window lets customers see the foundation bottle and its shade before purchasing.",
        tradeoff: "The window improves product visibility but adds constraints to the packaging structure.",
        media: [{ src: `${O}/render-angle.webp`, alt: "Rendered box with the foundation bottle visible in its window", shape: "photo" }],
      },
      {
        kind: "decision",
        title: "Choosing the brand expression",
        decision: "Build the product pair around I Come and I Go.",
        why: "The names connect the two parts of the routine: applying foundation and removing it. Matching black-and-gold packaging reinforces their relationship.",
        tradeoff: "The names create a recognizable pair, but the packaging still needs clear product labels so customers know what each bottle contains.",
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution",
    title: "From Sketch to Box",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Iterations", text: "Sketched three versions of the box structure by hand, then drew a dimensioned plan in centimeters." },
          { title: "3D model", text: "Checked the proportions in Cinema 4D." },
          { title: "Render", text: "Rendered the final box with both bottles." },
        ],
      },
      {
        kind: "media",
        items: [
          { src: `${O}/sketches.webp`, alt: "Three iterations of the box structure", caption: "Iterations", shape: "web" },
          { src: `${O}/modeling-screen.webp`, alt: "The box modeled in Cinema 4D", caption: "3D model", shape: "web" },
        ],
      },
      { kind: "text", text: "This was a team project, and we made the decisions above together." },
      { kind: "todo", text: "Your own part in the team (for example research, strategy or packaging)." },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "What We Proposed, and What Still Needs Testing",
    blocks: [
      {
        kind: "feature",
        items: [
          { feature: "I Come", solution: "Foundation in 20+ shades with skincare ingredients, in lightweight recycled glass.", media: { src: `${O}/final-layout-come.webp`, alt: "I Come foundation pack", shape: "photo" } },
          { feature: "I Go", solution: "Cleansing oil made with nourishing oils, in high-transparency PCR plastic.", media: { src: `${O}/final-layout-b.webp`, alt: "I Go cleansing oil pack", shape: "photo" } },
        ],
      },
      { kind: "subhead", text: "What we still need to validate" },
      {
        kind: "list",
        items: [
          { title: "Bundle demand", text: "Would customers choose the set over buying the two products separately?" },
          { title: "Price acceptance", text: "What upfront price would first-time users accept? We proposed $80–100, but haven't tested it." },
          { title: "Shade selection", text: "Does the window give shoppers enough information to choose the right shade?" },
        ],
      },
      { kind: "lead", text: "The research supported interest in the foundation concept. The two-product bundle was our proposed solution, and its demand, pricing, and overall appeal still need to be tested." },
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
  line: "A responsive e-commerce website for Leucadia 1875, an organic tequila brand with three distinct expressions: Blanco, Reposado, and Añejo.",
  facts: [
    { label: "Role", value: "Visual & web design, Posse.io" },
    { label: "Platforms", value: "Desktop and mobile" },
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
    kicker: "The Brief",
    title: "An Online Storefront, Designed Independently",
    blocks: [
      {
        kind: "text",
        text: "At Posse.io, I was asked to create the online storefront for Leucadia 1875, the company's tequila brand.",
      },
      { kind: "text", text: "I reviewed comparable premium spirits websites, then designed the desktop and mobile experience independently." },
      { kind: "todo", text: "Which sites you compared, and what you took from them." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "One Experience, Three Identities",
    blocks: [
      {
        kind: "decision",
        title: "Three identities, one shopping experience",
        decision: "Each expression has its own visual identity, while the shopping experience remains consistent across desktop and mobile.",
      },
      {
        kind: "gallery",
        device: "mobile",
        title: "Three identities, one layout",
        note: "The top of each mobile product page.",
        items: [
          { src: `${T}/m35.webp`, alt: "Blanco product hero on mobile", caption: "Blanco" },
          { src: `${T}/m36.webp`, alt: "Reposado product hero on mobile", caption: "Reposado" },
          { src: `${T}/m37.webp`, alt: "Añejo product hero on mobile", caption: "Añejo" },
        ],
      },
      {
        kind: "decision",
        title: "A consistent experience on every screen",
        decision: "Each mobile product page follows the same content structure and visual direction as its desktop counterpart, preserving the brand experience across devices.",
        why: "The brand should feel the same whether someone shops on a laptop or a phone.",
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution",
    title: "From Story to Add to Bag",
    blocks: [
      {
        kind: "text",
        text: "Every desktop product page follows the same path, from the product story through serving ideas to size, price, and Add to Bag. One recording per expression:",
      },
      { kind: "subhead", text: "Blanco" },
      tequilaScene(1, "Blanco", "The distillation process and agave origins, followed by serving suggestions and a clear path to product selection and purchase."),
      { kind: "subhead", text: "Añejo" },
      tequilaScene(2, "Añejo", "The bourbon-barrel aging story and tasting pairings, then delivery options and purchase."),
      { kind: "subhead", text: "Reposado" },
      tequilaScene(3, "Reposado", "The oak, vanilla, and smoky notes, with serving suggestions and the same purchase experience."),
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "Desktop and Mobile",
    blocks: [
      {
        kind: "text",
        text: "The final design covers desktop and mobile. On mobile, the homepage brings everything into one scroll: the collection, a gift set, accessories, and a newsletter sign-up.",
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
// lib/content.ts, the live demo, and the flow wireframes in reference/trip-planning. No case-study page exists, so
// role, team, research and rationale are todos. The product leads: the cover is the classic card's video.

const P = "/images/trip-planning";

export const tripHero: Hero = {
  // the classic homepage's card (components/portfolio/mosaic-home.tsx): the planner on a blue-lit car's centre screen
  media: { src: `${P}/card-interior.jpg`, alt: "The AI trip planner's in-car interface on the centre screen of a blue-lit car at night" },
  frame: "cover",
  pos: "72% 50%",
  line: "An AI-assisted trip planner that turns natural-language requests into editable multi-stop routes across a vehicle's central display and mobile app.",
  facts: [
    { label: "Type", value: "Personal project · concept · automotive UX" },
    { label: "Surfaces", value: "In-car display and a phone companion" },
    { label: "Status", value: "Interactive demo, not production-ready (simulated voice, no AI model connected)" },
  ],
};

export const tripStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "The Idea",
    title: "Plan by Intent, Not by Address",
    blocks: [
      {
        kind: "text",
        text: "Planning a day with several stops usually means entering addresses one at a time. This concept starts from what the driver wants to do instead, such as “Take my dog to the beach, then find somewhere for brunch,” and turns it into a multi-stop route on the car's display and phone. The driver stays in control: stops can be added, removed, reordered, or changed before the trip and on the road.",
      },
      {
        kind: "media",
        items: [{ src: `${P}/live-five-stops.webp`, alt: "The live demo: a five-stop San Diego trip plan beside the route map on the car's centre screen", caption: "The live demo: a five-stop day, planned and mapped" }],
      },
      { kind: "todo", text: "Role, team and timeline; what research or observation led to this concept." },
    ],
  },
  {
    id: "execution",
    nav: "Flows",
    kicker: "Execution: Flows",
    title: "Every Flow, Phone and Car",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "In the car, before the trip", text: "Plan the first route · choose and adjust a route by hand · adjust it with AI · search past routes · add a stop between two destinations, or swipe to remove one · change the route · find parking near the destination." },
          { title: "In the car, on the road", text: "Reroute to a café along the way · add a charging stop · change the destination mid-trip, each with HUD guidance." },
          { title: "On the phone", text: "View past routes · create a new route · change, delete, or reorder stops: drag to reorder, or tap any stop to edit or remove it." },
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
    nav: "Product",
    kicker: "Outcomes: the Live Demo",
    title: "What the Demo Does",
    blocks: [
      {
        kind: "feature",
        items: [
          { feature: "Ask by voice", solution: "A voice assistant asks, “Where would you like to go?” In the demo, you type what you'd say." },
          { feature: "A plan you can read at a glance", solution: "Each stop shows its arrival time, how long you'll stay, and the drive in between, next to the route on the map. Then tap Start Route." },
          { feature: "What still needs checking", solution: "Details the planner isn't sure about are flagged, such as “2 to check” or whether dogs are allowed at a stop." },
        ],
      },
      { kind: "todo", text: "Why each interaction works this way (the decisions and trade-offs), and any testing." },
    ],
  },
];

/* --------------------------------------------------------------------- Ocean Dive -------------------------------- */
// The live site only (bubbledive-sage.vercel.app) and the card video. No research or outcomes are claimed.

export const oceanHero: Hero = {
  factsBelow: true,
  media: { src: "/images/ocean-dive/card-poster.jpg", video: "/videos/ocean_dive_card.mp4", alt: "Ocean Dive gameplay: a right answer takes the submarine deeper" },
  line: "A multiplayer ocean quiz where teams answer questions to guide their submarines deeper. The faster they answer correctly, the further they dive.",
  facts: [
    { label: "Type", value: "Personal project · multiplayer pixel-art quiz game, live on the web" },
    { label: "Roles", value: "The host shows the results · Players join a team" },
  ],
};

export const oceanStory: Milestone[] = [
  {
    id: "concept",
    nav: "Concept",
    kicker: "The Game",
    title: "How Deep Does Your Ocean Knowledge Go?",
    blocks: [
      {
        kind: "bullets",
        heading: "How a game works",
        items: [
          "One person hosts. Everyone else joins a team as a Player and enters a name.",
          "Anyone on the team can press Start: seven questions, 30 seconds each.",
          "The faster the correct answer, the deeper the submarine dives (+30 m, +20 m, or +10 m). A wrong answer costs nothing.",
          "Teams can’t see each other’s depth. The host reveals the final ranking once every team has finished.",
        ],
      },
      { kind: "todo", text: "Role, team, timeline, who it was made for, and why." },
    ],
  },
  {
    id: "roles",
    nav: "Roles",
    kicker: "Who Plays",
    title: "Two Roles: Host and Players",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Host", text: "Shows the results and reveals the final ranking once every team has finished." },
          { title: "Players", text: "Join a team with a name. Anyone on the team can press Start Game." },
        ],
      },
      { kind: "media", items: [{ src: "/images/ocean-dive/home.webp", alt: "Ocean Dive start screen: choose Host or Player", caption: "The first choice: Host or Player" }] },
    ],
  },
  {
    id: "design",
    nav: "Rules",
    kicker: "Game Design",
    title: "How It Plays",
    blocks: [
      {
        kind: "steps",
        items: [
          { n: "1–4", title: "Join a team", text: "Pick your group and enter your name. Anyone on the team can press Start Game." },
          { n: "7", title: "Answer together", text: "Seven questions for the whole team, 30 seconds each, then a final 3… 2… 1…" },
          { n: "+30", title: "Speed matters", text: "A correct answer within 10 seconds earns +30 m, within 20 seconds +20 m, and after that +10 m." },
          { n: "0", title: "Wrong is safe", text: "A wrong answer adds 0 m, and the submarine stays put. Keep trying until time runs out." },
          { n: "?", title: "A reveal at the end", text: "Other teams' depths stay hidden until the host reveals the final ranking." },
        ],
      },
      { kind: "media", items: [{ src: "/images/ocean-dive/how-to-play.webp", alt: "Ocean Dive how-to-play rules", caption: "The rules, as shown in the game" }] },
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
  line: "A guided Mahjong learning experience that helps newcomers understand the rules, watch a game, ask questions, and build confidence before playing.",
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
    kicker: "The Problem",
    title: "Established Tables, Invisible Newcomers",
    blocks: [
      {
        kind: "text",
        text: "Mahjong is often played within close-knit groups that have their own rules and house variations. We designed for beginners, enthusiasts, and cross-cultural players.",
      },
      {
        kind: "list",
        items: [
          { title: "Discovery", text: "Finding players outside your own circle." },
          { title: "Knowledge", text: "Unfamiliar rules and regional variations." },
          { title: "Social", text: "Fear of making mistakes or feeling left out." },
        ],
      },
    ],
  },
  {
    id: "insights",
    nav: "Research",
    kicker: "Research & Insights",
    title: "Finding a Game ≠ Participating",
    blocks: [
      {
        kind: "text",
        text: "We ran a 23-question survey (22 respondents, shared through WeChat, Instagram, Rednote, and personal networks), reviewed discussions on r/Mahjong, and looked at existing products.",
      },
      {
        kind: "list",
        items: [
          { title: "12 of 21", text: "would hesitate to join because the rules were unclear" },
          { title: "10 of 21", text: "worried about slowing down the game" },
          { title: "14 of 22", text: "usually ask another player for help first" },
          { title: "13 of 22", text: "prefer to preview explanations before sharing" },
        ],
      },
      {
        kind: "text",
        text: "Worry about slowing others down (48%) was almost as common as confusion about the rules (57%). Online, beginners turned to experienced players when written rules weren't enough. Newcomers need the rules, but they also need a low-pressure way to take part and people who will answer their questions.",
      },
      { kind: "lead", text: "“It is uncomfortable if the person who teaches the rule talk with a condescending attitude.” — survey respondent" },
      { kind: "text", text: "Limitation: a small, self-selected sample, recruited mostly through personal networks." },
      { kind: "todo", text: "What your competitive-space research covered (which products) and what it showed." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "Build, Test, Pivot",
    blocks: [
      {
        kind: "decision",
        title: "V1 · AI Mahjong Coach",
        decision: "A coach for playing at a physical table: step-by-step setup with a group check after each step, four regional styles with every rule linked to a source, and help you can ask for publicly or privately.",
        why: "Our first hypothesis: clear rule help during play would let newcomers join with confidence.",
        media: [
          { src: `${M}/v1-phone.webp`, alt: "AI Mahjong Coach on a phone" },
          { src: `${M}/v1-coach.webp`, alt: "AI Mahjong Coach rule help" },
        ],
      },
      {
        kind: "decision",
        title: "The pivot · Mahjong Together",
        decision: "A gradual path into the game: learn the rules, watch real games, ask questions in table chat, then play. Newcomers can stay on the sidelines as long as they need.",
        why: "Testing V1 showed that teaching isn't the same as taking part: time went to explaining features, testers had few chances to act, and it required physical tiles.",
        alternatives: "Keep improving the instruction-focused coach.",
        tradeoff: "The path depends on other people being around to answer newcomers' questions.",
        media: [{ src: `${M}/concept.webp`, alt: "The concept: learn, watch, ask, play" }],
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution: Prototype & Testing",
    title: "Two Prototypes, Two Evaluations",
    blocks: [
      {
        kind: "steps",
        items: [
          { n: "1", title: "Prototype V1", text: "The AI Mahjong Coach.", media: { src: `${M}/v1-setup.webp`, alt: "V1 setup flow" } },
          { n: "2", title: "First evaluation · weeks 7–8", text: "A classroom session with a guided walkthrough, observation, and a post-prototype questionnaire. One tester wrote: “Not clear if I play mahjong on app or its tutorial?”" },
          { n: "3", title: "Prototype V2", text: "Our team designed the flow, screens, and user tests, and used Claude as a coding assistant to turn the designs into a working web app we could test in class.", media: { src: `${M}/wireframes.webp`, alt: "V2 wireframes" } },
          {
            n: "4",
            title: "Second evaluation · week 10",
            text: "An in-class test with classmates and a short survey: 5/5 overall satisfaction (3 responses). One barrier came up: some people may not be familiar with Chinese characters.",
            media: { src: `${M}/eval-session.webp`, alt: "The week 10 evaluation session", shape: "photo" },
          },
          { n: "5", title: "Tile translation", text: "Added after that feedback: tap any tile to see its English name. Not yet formally evaluated." },
        ],
      },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "A Place at the Table",
    blocks: [
      {
        kind: "feature",
        items: [
          { feature: "Learn", solution: "Short lessons on the rules.", media: { src: `${M}/t-learn.webp`, alt: "Learn: short rule lessons" } },
          { feature: "Observe", solution: "Watch real games with all four hands visible.", media: { src: `${M}/t-observe.webp`, alt: "Observe: watch real games" } },
          { feature: "Discuss", solution: "Ask questions in table chat.", media: { src: `${M}/t-discuss.webp`, alt: "Discuss: table chat" } },
          { feature: "Participate", solution: "Play your first hand.", media: { src: `${M}/t-participate.webp`, alt: "Participate: play your first hand" } },
        ],
      },
      {
        kind: "list",
        items: [
          { title: "What we learned", text: "Making the rules easier to understand doesn't automatically make the game easier to join. Social barriers matter as much as the rules." },
          { title: "Would it work?", text: "Only with enough players, and peers willing to answer newcomers. Our demo fills seats with simulated players, which hides this." },
          { title: "Next step", text: "Pilot it in a real Mahjong club that already has regular players." },
          { title: "Limits", text: "Both evaluations were small, informal classroom sessions. They suggest a direction; they don't prove it." },
        ],
      },
    ],
  },
];
