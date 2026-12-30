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
  line: "Leucadia Magazine covers local stories and businesses. I redesigned its website so that readers can browse past issues and businesses can apply to be featured.",
  facts: [
    { label: "Role", value: "AI Systems Intern, Posse.io" },
    { label: "When", value: "May – Jun 2026" },
    { label: "Project", value: "Website redesign (design project)" },
  ],
};

export const magazineStory: Milestone[] = [
  {
    id: "problem",
    nav: "Problem",
    kicker: "The Problem",
    title: "Problems With the Original Website",
    blocks: [
      {
        kind: "text",
        text: "The original navigation was Home, Technology, Photos, Credits, and Contact. None of those labels told readers where to find stories. Businesses that wanted to be featured had only a general contact form.",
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
    title: "How Readers and Businesses Use the Site",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Existing-site analysis", text: "Reviewed the navigation and the steps a business had to take to get in touch." },
          { title: "Comparable local magazines", text: "Compared how similar magazines organize stories and invite submissions." },
          { title: "Interviews and business research", text: "Researched 20+ local businesses, using competitive and task analysis to define what the submission process needed." },
        ],
      },
      { kind: "todo", text: "Who was interviewed (readers, businesses or both), how many, and one thing they said." },
      { kind: "subhead", text: "What each group needs" },
      {
        kind: "list",
        items: [
          { title: "Readers", text: "Browse without a fixed goal. They need clear sections and an archive they can explore." },
          { title: "Local businesses", text: "Arrive with a specific task. They need to know what to provide and whether it was received." },
        ],
      },
      { kind: "text", text: "The two needed separate places on the site so that neither got in the way of the other." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "Reorganizing Content and Submissions",
    blocks: [
      {
        kind: "decision",
        title: "Organize the site around its content",
        decision: "I replaced the old navigation with four sections: About, Archive, Submit, and Contact.",
        why: "The old menu had pages for Technology and Credits but no clear place to browse stories.",
        media: [
          { src: "/images/book/leucadia/new-home.webp", alt: "The redesigned homepage with the editorial mission", caption: "About: what the magazine is" },
          { src: "/images/book/leucadia/new-archive.webp", alt: "The editorial archive", caption: "Archive: every issue in one place" },
        ],
      },
      {
        kind: "decision",
        title: "Separate submissions from general contact",
        decision: "Businesses enter their details, check a preview, and submit. The Contact page is now only for questions.",
        why: "The old form asked only for a name, email, phone number, and comment. The preview lets a business check its entry before it goes to editorial review.",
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
    title: "User Flows, Prototype, and Testing",
    blocks: [
      {
        kind: "steps",
        items: [
          {
            n: "01",
            title: "User flows",
            text: "Sketched the route from the homepage to publications, business submission (details and photos, review, submit), and contact.",
            media: { src: `${L}/sketch.jpg`, alt: "Hand sketch of the user flow and the four-part page structure", shape: "photo" },
          },
          { n: "02", title: "Prototyping", text: "Built the flows in Figma. I reviewed feasibility with engineers and simplified interactions that would have taken too long to build." },
          { n: "03", title: "Visual design", text: "Selected ocean photography, a black-and-white palette, and typography." },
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
    title: "The Redesigned Site",
    blocks: [
      {
        kind: "media",
        items: [{ src: `${L}/walkthrough-poster.jpg`, video: "/videos/magazine_walkthrough.mp4", start: 2, alt: "A walkthrough of the redesigned Leucadia Magazine website", caption: "A walkthrough of the redesigned site" }],
      },
      {
        kind: "list",
        items: [
          { title: "Archive", text: "Every issue is on one page." },
          { title: "Submission process", text: "Each entry ends with a confirmation that it was sent for editorial review." },
          { title: "Status", text: "This was a design project. The site has no usage data, so its effect on readers and submissions hasn't been measured." },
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
  line: "An ordering app for a San Diego vegan restaurant. Customers use it to order, and staff use it to update the menu during service.",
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
    title: "Ordering and Menu Management",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Customers", text: "Browse the menu, customize items, and place an order." },
          { title: "Staff", text: "Update items and availability while orders keep coming in." },
        ],
      },
      {
        kind: "text",
        text: "Our first version put both in one app, with an ordering flow for customers and a dashboard for staff.",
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
    title: "What We Learned From Four Think-Aloud Sessions",
    blocks: [
      {
        kind: "text",
        text: "Two participants tested customer scenarios and two tested staff scenarios. Each completed a task while thinking aloud, then compared our app with DoorDash and Chick-fil-A.",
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
      { kind: "subhead", text: "Everyone finished their task, but we found four problems" },
      {
        kind: "list",
        items: [
          { title: "Hard-to-find options", text: "Participants had trouble finding customization options and overlooked the small add-on labels." },
          { title: "A crowded home screen", text: "There was too much on the first screen, and the main actions didn't stand out." },
          { title: "Unclear save status", text: "The app gave no confirmation after a save, so staff went back to check." },
          { title: "Missing entry points", text: "The app opened on the menu, with no separate way in for staff." },
        ],
      },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "Changes in Version 2",
    blocks: [
      {
        kind: "decision",
        title: "Separate login for customers and staff",
        decision: "A new welcome screen asks whether you are a customer or a staff member, then opens the matching side of the app.",
        why: "One staff participant asked for “a clear entry for customers or workers.”",
        media: [{ src: `${V}/f14.webp`, alt: "Welcome screen with Staff and Customer login" }],
      },
      {
        kind: "decision",
        title: "Different home screens",
        decision: "Customers start with the menu. Staff start with a dashboard for orders, availability, and store settings.",
        why: "Customers want to order quickly, while staff need to keep the menu accurate during a rush.",
        media: [
          { src: `${V}/f15.webp`, alt: "Customer home", caption: "Customer" },
          { src: `${V}/f23.webp`, alt: "Staff dashboard", caption: "Staff" },
        ],
      },
      {
        kind: "decision",
        title: "Confirm every save",
        decision: "An orange banner appears after every staff save.",
        why: "A participant marking an item as sold out couldn't tell whether the change had been saved.",
        media: [
          { src: `${V}/f13.webp`, alt: "Availability report without confirmation", caption: "Before" },
          { src: `${V}/f28.webp`, alt: "Availability report with a success banner", caption: "After" },
        ],
      },
      {
        kind: "decision",
        title: "Larger, grouped add-ons",
        decision: "We grouped the add-ons and increased the size of their labels and item counts.",
        why: "Participants missed them in version 1.",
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
    title: "Interface Revisions",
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
    title: "Version 2",
    blocks: [
      { kind: "text", text: "Version 2 responds to all four problems. We haven't tested it with users, so we can't yet say that it solves them." },
      {
        kind: "feature",
        items: [
          { feature: "Ordering", solution: "Menu categories open from the home screen, with a photo for each product.", media: { src: `${V}/f17.webp`, alt: "Smashburgers category" } },
          { feature: "Cart & checkout", solution: "Customers review items, apply promo codes, and choose delivery or pickup.", media: { src: `${V}/f19.webp`, alt: "Cart" } },
          { feature: "Menu management", solution: "Staff edit categories and items, including prices, availability, and add-ons.", media: { src: `${V}/f24.webp`, alt: "Menu editor" } },
          { feature: "Availability & schedule", solution: "Staff mark items as sold out, set store hours and prep times, and pause orders.", media: { src: `${V}/f29.webp`, alt: "Schedule and hours" } },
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
  line: "UniSkin Duo is a competition concept for men who are new to makeup. It pairs a lightweight foundation with a matching cleansing oil.",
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
    title: "A Foundation for Men",
    blocks: [
      {
        kind: "text",
        text: "The brief asked for a men's foundation. We began by finding out who might use one and why they didn't already.",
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
    title: "Survey, Interviews, and Competitor Review",
    blocks: [
      {
        kind: "text",
        text: "Our bilingual survey reached 208 respondents in more than three countries, although not everyone answered every question. We also interviewed users and reviewed competing products.",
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
      { kind: "subhead", text: "Conclusions" },
      {
        kind: "list",
        items: [
          { title: "Audience", text: "Male students and young professionals aged 18–30 who are new to makeup, likely have oily skin, and want a natural, long-lasting finish." },
          { title: "Competitor gap", text: "Four of the five luxury brands we reviewed sell skincare foundations, and all market them to women. None sells one with a cleansing oil." },
          { title: "Opportunity", text: "A set that covers both applying and removing makeup, for someone buying it for the first time." },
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
    title: "Customer, Product, Packaging, and Name",
    blocks: [
      {
        kind: "decision",
        title: "Choosing the customer",
        decision: "Focus on men who are new to makeup.",
        why: "Many respondents wanted natural coverage, and over half of non-users said they knew little about makeup. We chose ease of use over extra features.",
        tradeoff: "Experienced makeup users may want more than this product offers.",
      },
      {
        kind: "decision",
        title: "Choosing the product strategy",
        decision: "Pair foundation with a matching cleansing oil.",
        why: "First-time users may not know which product removes foundation.",
        alternatives: "Foundation only, leaving shoppers to find a remover on their own.",
        tradeoff: "A set costs more upfront, and customers can't choose the two products separately.",
      },
      {
        kind: "decision",
        title: "Choosing the packaging",
        decision: "Add a window to the front of the box.",
        why: "Shoppers can see the bottle and its shade before they buy.",
        tradeoff: "The opening limits how the box can be built.",
        media: [{ src: `${O}/render-angle.webp`, alt: "Rendered box with the foundation bottle visible in its window", shape: "photo" }],
      },
      {
        kind: "decision",
        title: "Choosing the names",
        decision: "Call the foundation I Come and the cleansing oil I Go.",
        why: "The names refer to putting makeup on and taking it off. Matching black-and-gold packaging shows that the products belong together.",
        tradeoff: "The names don't say what is inside, so each bottle also needs a plain product label.",
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution",
    title: "Packaging Design",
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
    title: "Final Concept and Open Questions",
    blocks: [
      {
        kind: "feature",
        items: [
          { feature: "I Come", solution: "Foundation in 20+ shades with skincare ingredients, in lightweight recycled glass.", media: { src: `${O}/final-layout-come.webp`, alt: "I Come foundation pack", shape: "photo" } },
          { feature: "I Go", solution: "Cleansing oil made with nourishing oils, in high-transparency PCR plastic.", media: { src: `${O}/final-layout-b.webp`, alt: "I Go cleansing oil pack", shape: "photo" } },
        ],
      },
      { kind: "subhead", text: "What we haven't tested" },
      {
        kind: "list",
        items: [
          { title: "Bundle demand", text: "Would customers buy the set instead of two separate products?" },
          { title: "Price acceptance", text: "Would first-time users pay the $80–100 we proposed?" },
          { title: "Shade selection", text: "Can shoppers choose the right shade through the window?" },
        ],
      },
      { kind: "lead", text: "Our survey showed interest in a men's foundation. It didn't ask about the two-product set, which was our own proposal." },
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
  line: "An online store for Leucadia 1875, an organic tequila sold in three expressions: Blanco, Reposado, and Añejo.",
  facts: [
    { label: "Role", value: "AI Systems Intern, Posse.io" },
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
    title: "Designing the Leucadia 1875 Online Store",
    blocks: [
      {
        kind: "text",
        text: "My manager at Posse.io asked me to design a luxury website for the company's tequila brand.",
      },
      { kind: "text", text: "I studied comparable luxury websites, then designed the desktop and mobile versions on my own." },
      { kind: "todo", text: "Which sites you compared, and what you took from them." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "Distinct Products, Consistent Shopping",
    blocks: [
      {
        kind: "decision",
        title: "A visual identity for each tequila",
        decision: "Blanco, Reposado, and Añejo each have their own photography and look. The page structure and the steps to buy stay the same.",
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
        title: "Matching desktop and mobile pages",
        decision: "Each mobile product page keeps the sections, order, photography, and type of the desktop page.",
        why: "A customer who finds the brand on a phone and returns on a laptop should recognize the page.",
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution",
    title: "Product Pages",
    blocks: [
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
    title: "Mobile Homepage",
    blocks: [
      {
        kind: "text",
        text: "The mobile homepage gathers the collection, a gift set, accessories, and a newsletter sign-up into one scroll. I have no sales or traffic data for the design.",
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
  line: "A concept for planning multi-stop drives by describing the day in your own words. The route can be edited on the car's display or a phone.",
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
    title: "Planning a Day With Several Stops",
    blocks: [
      {
        kind: "text",
        text: "Navigation systems usually ask for one address at a time. Through user research, competitive analysis, and task-flow analysis, I looked at where that breaks down for trips with several stops. I prioritized two things: natural-language requests, such as “Take my dog to the beach, then find somewhere for brunch,” and suggestions the driver can edit. The AI proposes a route, but the driver can add, remove, or reorder stops before or during the trip.",
      },
      {
        kind: "media",
        items: [{ src: `${P}/live-five-stops.webp`, alt: "The live demo: a five-stop San Diego trip plan beside the route map on the car's centre screen", caption: "The live demo with a five-stop day in San Diego" }],
      },
      { kind: "todo", text: "Role, team and timeline; what research or observation led to this concept." },
    ],
  },
  {
    id: "execution",
    nav: "Flows",
    kicker: "Execution: Flows",
    title: "Car and Phone Workflows",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "In the car, before the trip", text: "Plan a route, adjust it by hand or with AI, or reopen a past one. Drivers can add a stop between two destinations, swipe to remove one, and find parking near the destination." },
          { title: "In the car, on the road", text: "Reroute to a café, add a charging stop, or change the destination. Each change is supported by head-up display guidance." },
          { title: "On the phone", text: "View past routes or create a new one. Drag stops to reorder them, or tap one to edit or remove it." },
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
    title: "Interactive Demo",
    blocks: [
      {
        kind: "feature",
        items: [
          { feature: "Trip request", solution: "The assistant asks, “Where would you like to go?” Voice input is simulated, so you type your answer." },
          { feature: "Route plan", solution: "Each stop lists its arrival time, length of stay, and the drive to the next one, beside the map." },
          { feature: "Unconfirmed details", solution: "The plan flags what it isn't sure about, such as whether a stop allows dogs, so the driver can check first." },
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
  line: "An ocean trivia game for groups. Each team has a submarine, and correct answers take it deeper.",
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
    title: "Team Trivia With Submarines",
    blocks: [
      {
        kind: "bullets",
        heading: "The idea",
        items: [
          "Teams compete to take a submarine as deep as they can.",
          "Teammates work out each answer together.",
          "Quick answers are worth more, but a wrong guess never sends the submarine back up.",
          "No team knows who is ahead until the end.",
        ],
      },
      { kind: "todo", text: "Role, team, timeline, who it was made for, and why." },
    ],
  },
  {
    id: "roles",
    nav: "Roles",
    kicker: "Who Plays",
    title: "Host and Players",
    blocks: [
      {
        kind: "list",
        items: [
          { title: "Host", text: "Opens the results screen and reveals the ranking after every team has finished." },
          { title: "Players", text: "Join a team under their own name and answer its questions." },
        ],
      },
      { kind: "media", items: [{ src: "/images/ocean-dive/home.webp", alt: "Ocean Dive start screen: choose Host or Player", caption: "The first choice: Host or Player" }] },
    ],
  },
  {
    id: "design",
    nav: "Rules",
    kicker: "Game Design",
    title: "Rules and Scoring",
    blocks: [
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
  line: "A web app for people who want to play Mahjong but don't know the rules or anyone to play with. They can learn, watch, and ask questions before joining a game.",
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
    title: "Why Beginners Struggle to Join",
    blocks: [
      {
        kind: "text",
        text: "Mahjong is often played in close-knit groups with their own house rules, which makes it hard for an outsider to join. We designed for beginners, enthusiasts, and cross-cultural players.",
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
    title: "Rules Were Only Part of the Problem",
    blocks: [
      {
        kind: "text",
        text: "We shared a 23-question survey through WeChat, Instagram, Rednote, and personal networks and received 22 responses. We also read discussions on r/Mahjong and reviewed existing products, which was my part of the research.",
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
        text: "Concern about slowing others down (48%) was nearly as common as confusion about the rules (57%). Online, beginners turned to experienced players when written rules weren't enough. We concluded that newcomers need people to ask as well as rules to read.",
      },
      { kind: "lead", text: "“It is uncomfortable if the person who teaches the rule talk with a condescending attitude.” — survey respondent" },
      { kind: "text", text: "The sample was small and self-selected, and most respondents came from our own networks." },
      { kind: "todo", text: "What your competitive-space research covered (which products) and what it showed." },
    ],
  },
  {
    id: "decisions",
    nav: "Decisions",
    kicker: "Decisions",
    title: "From Rules Coach to Shared Table",
    blocks: [
      {
        kind: "decision",
        title: "V1 · AI Mahjong Coach",
        decision: "We first designed a coach for people playing at a physical table. It guided setup step by step, covered four regional styles with sourced rules, and let players ask for help publicly or privately.",
        why: "We assumed that newcomers would join if they could get clear help with the rules during play.",
        media: [
          { src: `${M}/v1-phone.webp`, alt: "AI Mahjong Coach on a phone" },
          { src: `${M}/v1-coach.webp`, alt: "AI Mahjong Coach rule help" },
        ],
      },
      {
        kind: "decision",
        title: "V2 · Mahjong Together",
        decision: "We moved to an online table where newcomers can learn the rules, watch real games, ask questions in chat, and play when they are ready.",
        why: "In V1 testing, most of the time went to explaining features. Testers had few chances to act, and the coach required a physical set of tiles.",
        alternatives: "Keep improving the instruction-focused coach.",
        tradeoff: "The online table only works if experienced players are there to answer questions.",
        media: [{ src: `${M}/concept.webp`, alt: "The concept: learn, watch, ask, play" }],
      },
    ],
  },
  {
    id: "execution",
    nav: "Execution",
    kicker: "Execution: Prototype & Testing",
    title: "Prototypes and Classroom Testing",
    blocks: [
      {
        kind: "steps",
        items: [
          { n: "1", title: "Prototype V1", text: "The AI Mahjong Coach.", media: { src: `${M}/v1-setup.webp`, alt: "V1 setup flow" } },
          { n: "2", title: "First evaluation · weeks 7–8", text: "We led a classroom walkthrough, observed testers, and followed up with a questionnaire. One tester wrote: “Not clear if I play mahjong on app or its tutorial?”" },
          { n: "3", title: "Prototype V2", text: "I led the overall prototype design. The team planned the flow and user tests, then used Claude as a coding assistant to build a working web app for class testing.", media: { src: `${M}/wireframes.webp`, alt: "V2 wireframes" } },
          {
            n: "4",
            title: "Second evaluation · week 10",
            text: "Classmates tried the app and three completed a short survey, all rating it 5 out of 5. The test raised one barrier: some players may not be familiar with Chinese characters.",
            media: { src: `${M}/eval-session.webp`, alt: "The week 10 evaluation session", shape: "photo" },
          },
          { n: "5", title: "Tile translation", text: "In response, we let players tap any tile to see its English name. We haven't evaluated this change." },
        ],
      },
    ],
  },
  {
    id: "outcome",
    nav: "Outcomes",
    kicker: "Outcomes",
    title: "Final Product and Limitations",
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
          { title: "What we learned", text: "Clearer rules don't automatically make a group easier to join." },
          { title: "Main risk", text: "The app needs enough players, including some willing to help. Our demo uses simulated players, so it doesn't test this." },
          { title: "Next step", text: "Run a pilot with a Mahjong club that already has regular players." },
          { title: "Limits", text: "Both evaluations were small, informal classroom sessions, so the results are early feedback rather than proof." },
        ],
      },
    ],
  },
];
