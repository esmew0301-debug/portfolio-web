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
  line: "A redesign of the Leucadia Magazine website for readers browsing local stories, and for businesses that want to be featured.",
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
        text: "The old site was organised around Home, Technology, Photos, Credits and Contact. It was cluttered, there was no clear way to browse the magazine's stories, and a business that wanted to be featured had nowhere to go but a generic contact form.",
      },
      {
        kind: "media",
        items: [
          { src: `${L}/old-contact.webp`, alt: "The old contact page: name, email, phone and comment", caption: "Before: the only way in for a business" },
          { src: `${L}/old-technology.webp`, alt: "The old Our Technology page", caption: "Before: Technology" },
        ],
      },
    ],
  },
  {
    id: "insights",
    nav: "Insights",
    kicker: "Research & Insights",
    title: "Two Needs, One Platform",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Existing-site analysis", text: "The old site's structure, navigation and the path a business had to take to get in touch." },
          { title: "Comparable local magazines", text: "How similar magazines structure their stories and invite submissions." },
          { title: "Interviews" },
        ],
      },
      { kind: "todo", text: "Who was interviewed (readers, businesses or both), how many, and one thing they said." },
      { kind: "subhead", text: "What it showed" },
      {
        kind: "list",
        items: [
          { title: "Readers", text: "Need to find and browse local stories, which the old structure didn't support." },
          { title: "Local businesses", text: "Need a clear way to be featured, not a generic contact form." },
        ],
      },
      { kind: "text", text: "So the redesign had to serve both without one getting in the way of the other." },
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
        title: "Prioritize content discovery",
        decision: "Four clear sections (About, Archive, Submit, Contact) and a browsable editorial archive.",
        why: "The old site gave readers no clear way to browse.",
        media: [
          { src: "/images/book/leucadia/new-home.webp", alt: "The redesigned homepage with the editorial mission", caption: "About: what the magazine is" },
          { src: "/images/book/leucadia/new-archive.webp", alt: "The editorial archive", caption: "Archive: every issue in one place" },
        ],
      },
      {
        kind: "decision",
        title: "A dedicated submission path",
        decision: "A guided three-step flow for businesses: enter the details, check a preview, submit. Contact stays, for questions only.",
        why: "Businesses had nowhere to submit beyond a generic contact form.",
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
            text: "Sketched first: homepage → publications → submit business information (enter details and photos, check, submit) → contact.",
            media: { src: `${L}/sketch.jpg`, alt: "Hand sketch of the user flow and the four-part page structure", shape: "photo" },
          },
          { n: "02", title: "Prototyping", text: "The flows were prototyped in Figma." },
          { n: "03", title: "Visual design", text: "Ocean photography, a colour palette and type for the new site." },
          { n: "04", title: "Usability testing", text: "Usability testing on the prototype." },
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
          { title: "Four clear sections", text: "About, Archive, Submit and Contact: one job each, where the old site had no clear way to browse." },
          { title: "Three-step submission", text: "Enter the details, check a preview, submit for editorial review, where businesses had only a generic contact form." },
          { title: "Contact, for questions", text: "With submissions moved out, Contact is just for questions." },
        ],
      },
      { kind: "todo", text: "Any result after hand-off (client feedback, launch status). Not stated anywhere yet." },
    ],
  },
  {
    id: "design",
    nav: "Design",
    kicker: "Design Evidence",
    title: "Contact and the Palette",
    blocks: [
      {
        kind: "media",
        items: [
          { src: `${L}/new-contact.webp`, alt: "The redesigned contact page", caption: "The new Contact page", shape: "page" },
          { src: `${L}/palette.webp`, alt: "Colour palette and type for the redesign", caption: "Palette and type", shape: "photo", small: true },
        ],
      },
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
  line: "An ordering app for a San Diego vegan burger restaurant, with a dashboard for the staff behind the counter, refined over two rounds of usability testing.",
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
          { title: "Customers", text: "Want to order quickly and trust their discounts." },
          { title: "Staff", text: "Need an accurate menu while orders pour in." },
        ],
      },
      {
        kind: "text",
        text: "So the product is a customer ordering flow plus a staff side for menu and availability. We designed version 1, then tested it.",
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
        text: "One session per scenario: two customers and two staff. Each ran a task, then compared the app with DoorDash and Chick-fil-A.",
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
          { title: "Working professional · customer", text: "Orders a group dinner, hunting for promotions.", meta: "“I'd simplify the Home page and make important actions stand out more.”" },
          { title: "Busy shift · staff", text: "An item sells out mid-rush and must be marked unavailable.", meta: "“After I hit Save, I'm not sure the change actually went through.”" },
          { title: "Opening · staff", text: "Reviews availability and restocks before customers order.", meta: "“We want a clear entry for customers or workers.”" },
        ],
      },
      { kind: "subhead", text: "Every task finished, but four problems kept coming up" },
      {
        kind: "list",
        items: [
          { title: "Hard to find", text: "Customization was hard to find; add-on text was small and mostly skipped." },
          { title: "Crowded home", text: "Participants asked for the key actions to stand out." },
          { title: "No confirmation", text: "Staff got no confirmation after saving, so they re-checked changes mid-rush." },
          { title: "No way in", text: "The app opened straight onto the menu; participants expected a login for customers or staff." },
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
        decision: "A welcome screen splits Staff Login and Customer Login.",
        why: "Version 1 opened straight onto the menu, and neither side had a clear entry of its own.",
        media: [{ src: `${V}/f14.webp`, alt: "Welcome screen with Staff and Customer login" }],
      },
      {
        kind: "decision",
        title: "Two workflows, one app",
        decision: "After login, customers browse and order; staff manage status, orders, availability and schedule from their own dashboard.",
        why: "One wants to order fast, the other keeps the menu right mid-rush.",
        media: [
          { src: `${V}/f15.webp`, alt: "Customer home", caption: "Customer" },
          { src: `${V}/f23.webp`, alt: "Staff dashboard", caption: "Staff" },
        ],
      },
      {
        kind: "decision",
        title: "Confirm every save",
        decision: "Every staff save shows an orange banner: “Your change has been saved successfully!”",
        why: "Without feedback, staff weren't sure a change had gone through.",
        media: [
          { src: `${V}/f13.webp`, alt: "Availability report without confirmation", caption: "Before" },
          { src: `${V}/f28.webp`, alt: "Availability report with a success banner", caption: "After" },
        ],
      },
      {
        kind: "decision",
        title: "Options that read clearly",
        decision: "Add-ons grouped with larger labels; bigger item counts.",
        why: "Add-on labels and counts were too small, so most participants skipped them.",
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
          { n: "1", title: "Navigation bar", text: "The drop shadow became a single thin line, consistent with the flat interface; a stronger blur behind item names." },
          { n: "2", title: "Text size", text: "Add-ons grouped with larger labels, bigger item counts, the discount badge removed." },
          { n: "3", title: "Borders & margins", text: "Tile borders removed and margins tightened, so the grid reads calmly." },
          { n: "4", title: "Save confirmation", text: "An orange banner after every save." },
          { n: "5", title: "Login entry", text: "A welcome screen that splits staff and customers before anything else." },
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
      { kind: "text", text: "Version 2 answers each of the four problems the sessions found. It has not been tested again since." },
      {
        kind: "feature",
        items: [
          { feature: "Browse & customise", solution: "Borderless category tiles one tap from Home; add-ons grouped into option sets, recommended combos first.", media: { src: `${V}/f17.webp`, alt: "Smashburgers category" } },
          { feature: "Cart, checkout & rewards", solution: "Promo code, savings and earned points shown before checkout; delivery or pickup on one tight page.", media: { src: `${V}/f19.webp`, alt: "Cart" } },
          { feature: "Manage the menu", solution: "Menu, category and item editors: price, availability and add-ons for each item.", media: { src: `${V}/f24.webp`, alt: "Menu editor" } },
          { feature: "Availability & schedule", solution: "Toggle sold-out items with every save confirmed; store hours, prep time and pausing orders.", media: { src: `${V}/f29.webp`, alt: "Schedule and hours" } },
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
  line: "UniSkin Duo: a foundation and cleansing-oil set that makes complexion products simpler for first-time male users.",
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
    title: "A Foundation for Men: Who, and What Stops Them",
    blocks: [
      {
        kind: "text",
        text: "The brief asked for a foundation for men. Before deciding what to make, we needed to know who would use it and what stops them today.",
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
    title: "A Natural Look, Little Knowledge",
    blocks: [
      {
        kind: "text",
        text: "A bilingual survey (208 respondents across 3+ countries; not every question was answered by everyone), user interviews, and a competitor scan.",
      },
      {
        kind: "list",
        items: [
          { title: "46%", text: "chose a natural look as the top foundation feature (n = 175, multi-select)" },
          { title: "76%", text: "were open to a 2-in-1 foundation concept: 30% very interested, 46% unsure it would be professional enough (n = 175)" },
          { title: "68%", text: "would try a men's foundation with essence ingredients (n = 175)" },
          { title: "53%", text: "of non-users said they don't know much about makeup (n = 32)" },
        ],
      },
      { kind: "subhead", text: "What it meant" },
      {
        kind: "list",
        items: [
          { title: "Audience", text: "A male student or young professional, 18–30, likely oily skin, new to makeup, who wants something convenient, long-lasting and natural-looking." },
          { title: "Competitor gap", text: "Four of five luxury brands sell skincare foundations, all marketed to women; none pairs a foundation with a cleansing oil." },
          { title: "Opportunity", text: "A simple first routine: one product to apply, one to remove." },
        ],
      },
      {
        kind: "gallery",
        device: "doc",
        title: "The research behind it",
        note: "One page at a time. Enlarge any page to read the fine print.",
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
    title: "Four Product Decisions",
    blocks: [
      {
        kind: "decision",
        title: "Choosing the customer",
        decision: "Focus on men new to makeup.",
        why: "They want natural coverage but don't know the products. A simple first use mattered more than extra features.",
        tradeoff: "A narrower audience. Experienced users may want more choice.",
      },
      {
        kind: "decision",
        title: "Choosing the product strategy",
        decision: "Sell a foundation and a cleansing oil as one set, not a foundation alone.",
        why: "Beginners may not know which remover to choose. A matched set gives them the whole routine in one purchase.",
        alternatives: "A foundation only: buy it, then search for a remover and guess which one works.",
        tradeoff: "Easier to start, but a higher upfront cost and less flexibility.",
      },
      {
        kind: "decision",
        title: "Designing the packaging",
        decision: "Put a viewing window in the outer box.",
        why: "Shoppers can see the product and its shade before opening the box.",
        tradeoff: "Better visibility, but the window adds constraints to the box structure, and it can't guarantee a shade match on skin.",
        media: [{ src: `${O}/render-angle.webp`, alt: "Rendered box with the foundation bottle visible in its window", shape: "photo" }],
      },
      {
        kind: "decision",
        title: "Choosing the brand expression",
        decision: "Name the pair “I Come” and “I Go”.",
        why: "The names link applying and removing, so the set reads as one routine.",
        tradeoff: "Memorable, but the names don't say what each product is, so each pack also names its type.",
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
          { title: "Iterations", text: "Three versions of the box structure by hand, then a dimensioned plan in centimetres." },
          { title: "3D model", text: "Proportions checked in Cinema 4D." },
          { title: "Render", text: "The final box with both bottles." },
        ],
      },
      {
        kind: "media",
        items: [
          { src: `${O}/sketches.webp`, alt: "Three iterations of the box structure", caption: "Iterations", shape: "web" },
          { src: `${O}/modeling-screen.webp`, alt: "The box modelled in Cinema 4D", caption: "3D model", shape: "web" },
        ],
      },
      { kind: "text", text: "A team project: the decisions above were made together." },
      { kind: "todo", text: "Your own part in the team (for example research, strategy or packaging)." },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "What We Proposed, and What We Didn't Test",
    blocks: [
      {
        kind: "feature",
        items: [
          { feature: "I Come", solution: "Foundation, 20+ shades, with skincare ingredients, in lightweight recycled glass.", media: { src: `${O}/final-layout-come.webp`, alt: "I Come foundation pack", shape: "photo" } },
          { feature: "I Go", solution: "Cleansing oil made with nourishing oils, in high-transparency PCR plastic.", media: { src: `${O}/final-layout-b.webp`, alt: "I Go cleansing oil pack", shape: "photo" } },
        ],
      },
      { kind: "subhead", text: "What we didn't test" },
      {
        kind: "list",
        items: [
          { title: "Bundle demand", text: "Would customers choose the set over buying the two products separately?" },
          { title: "Pricing", text: "What upfront price would first-time users accept? $80–100 was our proposal, not validated." },
          { title: "Shade selection", text: "Does the window give enough information to choose the right shade?" },
        ],
      },
      { kind: "lead", text: "The survey backed the foundation. The set was our judgment, and it is the next thing to test." },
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
  line: "A luxury brand website for Leucadia 1875, an organic tequila with three expressions, designed for desktop and mobile.",
  facts: [
    { label: "Role", value: "Visual & web design, at Posse.io" },
    { label: "Platforms", value: "Desktop and mobile" },
    { label: "Product", value: "Blanco, Reposado and Añejo" },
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
    title: "A Luxury Site, Designed Solo",
    blocks: [
      {
        kind: "text",
        text: "At Posse.io, my manager asked me to design a luxury website for the company's tequila brand. I designed desktop and mobile on my own.",
      },
      { kind: "text", text: "I studied comparable luxury sites and the brand's positioning before designing." },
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
        title: "Image-led, one shopping experience",
        decision: "Each expression gets its own visual identity; the shopping experience stays the same on every page.",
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
        title: "Mobile mirrors desktop",
        decision: "Each desktop product page has a mobile version with the same sections, order, photography and type.",
        why: "So the brand stays consistent on any screen.",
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
        text: "Each desktop product page runs the same path: from the product story, through serving ideas, to size, price and Add to Bag. One recording per expression:",
      },
      { kind: "subhead", text: "Blanco" },
      tequilaScene(1, "Blanco", "Double distillation and ocean-blue agave: the story, serving ideas, then size, price and Add to Bag"),
      { kind: "subhead", text: "Añejo" },
      tequilaScene(2, "Añejo", "Two years in bourbon barrels: the story, the pairings, then delivery options and Add to Bag"),
      { kind: "subhead", text: "Reposado" },
      tequilaScene(3, "Reposado", "Oak, vanilla and smoke: the story, how to enjoy it, the purchase page and the other two expressions"),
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
        text: "The delivered design covers desktop and mobile. On mobile the products are also gathered into one homepage scroll: the collection, the gift set, accessories and the newsletter.",
      },
      {
        kind: "gallery",
        device: "mobile",
        title: "The mobile homepage, top to bottom",
        items: [
          { src: `${T}/m29.webp`, alt: "Mobile homepage hero: a close-up of the Leucadia bottle", caption: "Hero" },
          { src: `${T}/m30.webp`, alt: "The hero hands off to the collection", caption: "Into the collection" },
          { src: `${T}/m31.webp`, alt: "All three expressions on the beach", caption: "The three expressions" },
          { src: `${T}/m32.webp`, alt: "Gift set: pick three, get 20% off", caption: "Gift set" },
          { src: `${T}/m33.webp`, alt: "Accessories carousel", caption: "Accessories" },
          { src: `${T}/m34.webp`, alt: "Newsletter sign-up, menus and social links", caption: "Newsletter and footer" },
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
  line: "A concept for an AI trip planner that builds multi-stop trips from what drivers want to do, across phone and car.",
  facts: [
    { label: "Type", value: "Personal project · concept · automotive UX" },
    { label: "Surfaces", value: "In-car display and a phone companion" },
    { label: "Status", value: "Live interactive demo (simulated voice, no AI model connected)" },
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
        text: "The planner starts from what the driver wants to do and builds a multi-stop trip from it, across the phone and the car. Every part stays adjustable by hand: add, remove, reorder or change stops, before the trip and on the road.",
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
          { title: "In the car, before the trip", text: "Initial route planning · manual route selection and adjustment · AI-powered route adjustment · search past routes · add a stop between two destinations, swipe to remove one · change route · find parking near the destination." },
          { title: "In the car, on the road", text: "Reroute to a café along the way · a charging stop along the route · a mid-trip destination change, each with HUD guidance." },
          { title: "On the phone", text: "View past routes · create a new route · change, delete or reorder stops: drag to reorder, tap any stop to edit or remove it." },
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
          { feature: "Ask by voice", solution: "A voice assistant asks “Where would you like to go?”; in the demo you type what you'd say." },
          { feature: "A plan you can read at a glance", solution: "Every stop with its arrival time, how long you'll stay and the drive between, next to the route on the map, then Start Route." },
          { feature: "What still needs checking", solution: "Details the planner isn't sure of are flagged, like “2 to check” and whether dogs are allowed at a stop." },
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
  line: "The Coastal Knowledge Dive: groups race to answer ocean questions, and every right answer takes their submarine deeper.",
  facts: [
    { label: "Type", value: "Personal project · pixel-art group quiz game, live on the web" },
    { label: "Roles", value: "Host presents the results · Players join a group" },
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
          "One person hosts; everyone else joins a group as a Player, with a name.",
          "Anyone in the group presses Start: seven questions, 30 seconds each.",
          "The faster a right answer, the deeper the sub dives (+30 m, +20 m or +10 m); a wrong answer costs nothing.",
          "Groups can’t see each other’s depth. The host reveals the final ranking when every team has finished.",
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
          { title: "Host", text: "Presents the results and reveals the final ranking once every team has finished." },
          { title: "Players", text: "Join a group with a name; anyone in the group can press Start Game." },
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
          { n: "1–4", title: "Join a group", text: "Pick your group and enter your name. Anyone in the group can press Start Game." },
          { n: "7", title: "Answer together", text: "Seven questions for the whole group: 30 seconds each, then a final 3… 2… 1…" },
          { n: "+30", title: "Speed matters", text: "First correct answer within 10 s = +30 m, within 20 s = +20 m, later = +10 m." },
          { n: "0", title: "Wrong is safe", text: "A wrong answer adds 0 m and the sub stays put. Try again until time runs out." },
          { n: "?", title: "A reveal at the end", text: "Other groups' depths stay secret; the host reveals the final ranking when every team has finished." },
        ],
      },
      { kind: "media", items: [{ src: "/images/ocean-dive/how-to-play.webp", alt: "Ocean Dive how-to-play rules", caption: "The rules, in the game" }] },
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
  line: "How might we help newcomers move from interested outsiders to confident participants in Mahjong communities?",
  facts: [
    { label: "Course", value: "COGS 123 Social Computing, UC San Diego · Fall 2026" },
    { label: "Team", value: "Xinyi Liu · Sihan Wang · Xintong Liu · Junyou Feng" },
    { label: "My part", value: "Competitive-space research · overall prototype design · user testing" },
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
        text: "Mahjong lives inside close groups with their own rules and house variations. We designed for beginners, enthusiasts and cross-cultural players.",
      },
      {
        kind: "list",
        items: [
          { title: "Discovery", text: "Finding players beyond your circle." },
          { title: "Knowledge", text: "Unfamiliar rules and variations." },
          { title: "Social", text: "Fear of mistakes or feeling excluded." },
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
        text: "A 23-question survey (22 respondents, shared through WeChat, Instagram, Rednote and personal networks), secondary research on r/Mahjong, and a scan of the competitive space.",
      },
      {
        kind: "list",
        items: [
          { title: "12 of 21", text: "would hesitate to join because of unclear rules" },
          { title: "10 of 21", text: "worried about slowing down the game" },
          { title: "14 of 22", text: "usually ask another player for help first" },
          { title: "13 of 22", text: "prefer to preview explanations before sharing" },
        ],
      },
      {
        kind: "text",
        text: "Worry about slowing others down (48%) was nearly as common as rule confusion (57%). Online, beginners turned to experienced players when written rules weren't enough. Newcomers need rules, but also a safe way to take part, and other people to answer them.",
      },
      { kind: "lead", text: "“It is uncomfortable if the person who teaches the rule talk with a condescending attitude.” — survey respondent" },
      { kind: "text", text: "Limitation: a small, self-selected sample recruited mainly through personal networks." },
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
        decision: "A coach for the physical table: step-by-step setup with a group check after each step, four regional styles with every rule tied to a source, and help you can ask for publicly or privately.",
        why: "Our first hypothesis: clear rule help during play would let newcomers join with confidence.",
        media: [
          { src: `${M}/v1-phone.webp`, alt: "AI Mahjong Coach on a phone" },
          { src: `${M}/v1-coach.webp`, alt: "AI Mahjong Coach rule help" },
        ],
      },
      {
        kind: "decision",
        title: "The pivot · Mahjong Together",
        decision: "A gradual pathway into participation: learn, observe real games, discuss in table chat, then play. Stay at the edge as long as you need.",
        why: "Testing V1 showed teaching alone is not participation: time went to explaining features, testers had few chances to act, and it needed physical tiles.",
        alternatives: "Keep improving the instruction-centred coach.",
        tradeoff: "The pathway depends on other people being there to answer newcomers.",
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
          { n: "2", title: "First evaluation · weeks 7–8", text: "Classroom session, guided walkthrough, observation and a post-prototype questionnaire. “Not clear if I play mahjong on app or its tutorial?”" },
          { n: "3", title: "Prototype V2", text: "Our team designed the flow, the screens and the user tests, and used Claude as a coding assistant to turn the designs into a working web app we could test in class.", media: { src: `${M}/wireframes.webp`, alt: "V2 wireframes" } },
          {
            n: "4",
            title: "Second evaluation · week 10",
            text: "An in-class test with classmates and a short survey: 5/5 overall satisfaction (3 responses). One barrier raised: some people may be unfamiliar with Chinese characters.",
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
          { feature: "Learn", solution: "Short rule lessons.", media: { src: `${M}/t-learn.webp`, alt: "Learn: short rule lessons" } },
          { feature: "Observe", solution: "Watch real games, with all four hands visible.", media: { src: `${M}/t-observe.webp`, alt: "Observe: watch real games" } },
          { feature: "Discuss", solution: "Ask in table chat.", media: { src: `${M}/t-discuss.webp`, alt: "Discuss: table chat" } },
          { feature: "Participate", solution: "Play your first hand.", media: { src: `${M}/t-participate.webp`, alt: "Participate: play your first hand" } },
        ],
      },
      {
        kind: "list",
        items: [
          { title: "What we learned", text: "Easier to understand is not the same as easier to join. Social barriers matter as much as rules." },
          { title: "Would it work?", text: "Only with enough players, and peers who answer newcomers. Our demo fills seats with simulated players, which hides this." },
          { title: "Next step", text: "Pilot it in a real Mahjong club, where regulars already exist." },
          { title: "Limits", text: "Both evaluations were small, informal classroom sessions: directions, not proof." },
        ],
      },
    ],
  },
];
