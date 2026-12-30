# Portfolio Book: missing content checklist

This is for development only. It is never shown to visitors. Open `/book?draft` to see these gaps marked inside the book. On the public `/book`, a missing fact is simply left out.

Rule: nothing gets filled in by guessing. Each item needs Esme's own words, or a source in the existing case study.

Re-audited on 2026-12-28 against:
- the live homepage;
- every case-study page in `app/`;
- the Experiment page;
- `lib/content.ts`;
- the Mahjong write-up;
- `reference/`;
- the two live sites (AI Trip demo, Ocean Dive);
- the project facts Esme confirmed in conversation.

Everything those sources already answer is now in the book (`lib/book-content.ts`, `lib/book-stories.ts`). Only genuinely missing facts are listed below.

## Project scope (decided 2026-12-28)

- [x] **RIMAC**: kept out of the project book. It isn't a full case study, but could go in a separate "other work" section later.
- [x] **Magazine Website**:
  - Its own page (`magazine-website`), separate from Posse.io and from the Tequila website.
  - It's a design project with no live site. There is no View Website button, and the missing site is not treated as a gap.
- [x] **Posse.io**: removed as a project (2026-12-28). Tequila and Magazine stay as independent projects; the
  employer is still named in their role facts and in Experience (confirmed 2026-12-29: employer only, never a project
  or cover label).
- [x] **Order** (2026-12-29): internships first (NIO, End of an Era, Tequila, Magazine), then personal and student
  projects (AI Trip Planning, Vegan Kitchen, L'Oréal, Ocean Dive, Mahjong Together).
- [x] **Cover labels** (2026-12-29): the top-left tag says what the project is (type · what it is · where); the cover
  card gives the role or category and one sentence on what the work did. Trip and Ocean Dive are personal projects.
- [x] **Milestone counts** (2026-12-28): simple projects 3–4, medium 4–5, full 5–6. Thin milestones were merged, never
  padded: Magazine 5, Vegan 6, L'Oréal 5, Tequila 5, Trip 4, Ocean 3, Mahjong 6, NIO 6 sections. End of an Era has 9 sections in
  one scroll (2026-12-29).
- [x] **Mahjong images**:
  - Copied unchanged into `public/images/mahjong/writeup/`.
  - Now used in the Mahjong story.
  - Team credit stays as given: competitive-space research, overall prototype design and user testing.

## Contents (hub)

- [ ] About: a personal note on what got you into product and what you're looking for next.

## End of an Era

Restructured 2026-12-29 (second pass) from the classic page, which is the source of truth: Problem & Context → Mind Map
& User Flows (the classic `mindmap.webp`) → the Planner experience → the Non-Planner experience → Decisions behind the
two → Working with the engineers and the owner → Execution & Outcomes → a Gallery of the remaining screens. Each screen
appears once: 8 are shown in the sections, the gallery holds the other 47 plus the two component sheets. Role: Product
Development Intern, core member of the design team, working with the engineers and the founder ("founder", as on the
resume; confirmed 2026-12-30). Responsibilities are Esme's own account: gathering and clarifying requirements with the engineers and the
owner; coordinating with engineering; weekly progress and task reports to the owner; mind maps; user flows; defining and
documenting the Planner and Non-Planner experiences; translating requirements into structured workflows. The chapter
title is now just "End of an Era".

Still missing:
- [ ] **User-flow diagrams**: none are in the repo. An export of one or two (e.g. step 11, Planner and Non-Planner).
- [ ] Context: what triggered this part of the product (launch plan, user feedback, the owner's roadmap).
- [ ] Evidence behind the Planner / Non-Planner split (interviews, owner input, support questions).
- [ ] Decisions: which were yours and which were made with the owner or team; alternatives and trade-offs.
- [ ] Collaboration: one example of something that changed after a weekly review.
- [ ] Outcome: what shipped or the feedback received (no numbers unless they're real); what you learned.

## NIO (under NDA)

Rewritten 2026-12-29 as a product-management and brand-operations case study (`lib/nio-case.ts`, book only: `/work/nio`
is the frozen classic page again). Order: Problem → Insights → Decisions → Execution → Outcomes. The cover is the
black-and-white car (`/images/nio/page-hero.jpg`); the blurred NDA image was removed with no substitute, and no
platform screen is shown. One scrolling panel with a section jump bar; the 3D journey was retired. Esme's own account of
the internship is the source: role, the questionnaire-and-Excel process before ABOVE, the three evaluator groups and
role-specific questionnaires, the launch-eve issue, overseas assessments (Germany, Hungary, Singapore) and the secondary
design support. Kept from the earlier page: Jun – Sep 2026, the brand/engineering coordination, testing with 14 brand
experts, questionnaires, photo reviews and score consolidation.

Spelling: **ABOVE**, all caps (confirmed 2026-12-29). **Brand Proto** is the existing third-party brand asset platform
NIO used (confirmed 2026-12-29; not "Brand Protocol"). Scope (confirmed 2026-12-29): ABOVE was designed for NIO's
existing stores in China; overseas markets (e.g. Germany, Hungary, Singapore) were assessed separately by
questionnaire, which Esme coordinated: distribution, collection, analysis and progress reporting. Evaluator groups:
store/regional managers, brand experts, senior leadership; role-specific questionnaire adjustments within one
consistent evaluation framework (no specific requirements given: none are written).

Still missing (draft-only notes in the chapter):
- [ ] Optional: one example of a role-specific questionnaire adjustment (within the NDA).
- [ ] Whether the launch went ahead on the planned date; any feedback from the first assessment round.
- [ ] The outcome you can share (adoption, feedback, what changed for the brand team), and what you learned.
- [ ] **A new cover or section image** to replace the removed NDA screen, if you want one (Esme to provide).

## Magazine Website (Leucadia Magazine)

- [ ] Interviews: who was interviewed (readers, businesses or both), how many, and one thing they said.
- [ ] Usability testing: what it found and what changed because of it.
- [ ] Decisions: alternatives considered for the submission path, and any trade-off.
- [ ] Outcome: anything after hand-off (client feedback, launch status).

## Vegan Kitchen

- [ ] Your own part in the group: which screens, sessions or changes you led.
- [ ] When (term / year).
- [ ] Was version 2 tested again? The classic page doesn't say.

## L'Oréal Brandstorm 2025

- [ ] Your own part in the team.
- [ ] User interviews: how many, and what they added beyond the survey. The page documents the survey and the persona, but not the interviews.

## Tequila Website (Leucadia 1875)

- [ ] When. The Posse.io internship ran Apr – Jun 2026, but the page doesn't date this project.
- [ ] Which luxury sites you compared, and what you took from them.
- [ ] What happened to the design after hand-off (built, launched, feedback).

## AI Trip Planning

There is no case-study page. The book uses the live demo, the card text and the car and phone flow wireframes in `reference/trip-planning`.

- [ ] Role, team and timeline. (Context: personal project, confirmed 2026-12-29.)
- [ ] What research or observation led to the concept.
- [ ] Why the main interactions work the way they do (decisions and trade-offs), and any testing.

## Ocean Dive

The book uses the live site and video only: the Host/Player roles and the how-to-play rules. No research or outcomes are claimed.

- [ ] Role, team, timeline, who it was made for, and why. (Context: personal project, confirmed 2026-12-29.)

## Mahjong Together

- [ ] What your competitive-space research covered (which products) and what it showed.

## Links checked

| Project | Link | Status |
|---|---|---|
| AI Trip Planning | https://ai-trip-planning-eta.vercel.app/ | 200 OK, loads the in-car demo |
| Ocean Dive | https://bubbledive-sage.vercel.app/ | 200 OK, loads the game |
| Mahjong Together | https://mahjongtogether.vercel.app/ | 200 OK |
| Mahjong Together write-up | https://xil278.github.io/mahjong-together-portfolio/ | 200 OK |

- Magazine Website and Tequila Website have no live site and no View Website button.
- All "View in Figma" links have been removed from the book.

## Media added in this pass

These were converted to webp from `reference/` and from screenshots of the live sites:
- `public/images/trip-planning/`: `live-five-stops.webp`, `wireframes-car.webp`, `wireframes-phone.webp`.
- `public/images/ocean-dive/`: `home.webp`, `how-to-play.webp` (screenshots of the live game).
- `public/images/leucadia-tequila/scene-1-poster.jpg` … `scene-3-poster.jpg` (2026-12-29): the first frame of each
  desktop recording (`tequila_scene1..3.mp4`), used as its poster in the book.

## Media presentation (2026-12-29)

- Every frame fits its picture: the paper border is drawn on the image or video itself, so there is no letterboxing.
- Phone screens (Tequila) sit in swipeable rows at one shared height, tagged "Mobile website".
- Dense documents (L'Oréal product outline and competitor analysis) show one page at a time at the sheet's full width.
- (Superseded by the second revision below: the Tequila laptop recording is no longer used, and End of an Era shows
  each screen once.)

## Second revision (2026-12-29): covers, order and image rules

**Classic site frozen.** Every classic file was restored from commit 1102967 (`lib/content.ts`, `app/experiment`, and
the six case-study pages); the only change kept is each page's back link, `/#work` → `/classic#work`, because the classic
homepage now lives at `/classic`. `tools/classic_freeze_check.sh` diffs them against 1102967 and fails on anything else.
`components/portfolio/no-widows.tsx` (shared by both sites through `app/layout.tsx`) keeps its earlier performance rewrite.
The book never edits classic content: where it needs different wording (NIO's role in the experience list), it overrides
it in `lib/book-content.ts`.

**Covers.** Every chapter opens on its classic cover, in the book's typography: logo (if any), kicker, a short title,
one line and the key facts on the left; the cover on the right, unframed. NIO: the b/w car. End of an Era:
`page-hero-v3.jpg`. Tequila: `page-hero.jpg`. Magazine: `page-hero.jpg`. AI Trip Planning: the classic card's video.
Vegan Kitchen: `page-hero-v3.jpg`. L'Oréal: the b/w box render `card-box-v5.jpg`. Ocean Dive and Mahjong Together:
their card videos. White logos (Tequila, L'Oréal, Magazine) are shown in ink so they read on paper.

**Order.** Every story: Problem → Insights → Decisions → Execution → Outcomes, then design evidence. A section nav sits
under the opening and wraps rather than scrolls.

**Image rules** (`components/book/panel.tsx`, `MediaGroup`; sizes from `lib/media-sizes.json`, written by
`tools/media_sizes.py`, which must be re-run after any media change):
- Phones: one width (170 px) everywhere; a row of phones shares one frame shape; long rows scroll sideways.
- Full-page captures: one width (250 px), scrollable inside the frame.
- Website screens, recordings and documents: the sheet's width (two side by side share it), natural height.
- Photos, renders and sketches: one row height, all the same shape within a row, and a row always fits the sheet.
- Decorative support (the Magazine palette) is marked `small` and never outsizes the product evidence.
- Removed duplicates: Magazine `new-home` / `new-preview` (once each now), Mahjong `t-observe` / `t-discuss` (outcome only),
  L'Oréal `sketch-structure` (dropped), the Tequila laptop recording (it repeated scene 1; the three scene recordings
  now run full width, one per expression).
