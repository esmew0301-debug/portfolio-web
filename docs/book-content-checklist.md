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
  padded: Magazine 5, Vegan 6, L'Oréal 5, Tequila 5, Trip 4, Ocean 3, Mahjong 6, NIO 6 sections. End of an Era keeps 7, one per
  landmark of its 3D journey.
- [x] **Mahjong images**:
  - Copied unchanged into `public/images/mahjong/writeup/`.
  - Now used in the Mahjong story.
  - Team credit stays as given: competitive-space research, overall prototype design and user testing.

## Contents (hub)

- [ ] About: a personal note on what got you into product and what you're looking for next.

## End of an Era

Now in the book:
- 20+ tasks and scenarios, about one-third of the product.
- Requirements and dependencies.
- Weekly prototype reviews with the founder, engineering and interns, and iteration on their feedback.

Still missing:
- [ ] Context: what the product looked like before your work, and what triggered this part of it.
- [ ] Decisions: which key decisions were yours and which were made with the team.
- [ ] Decisions: the alternatives you considered, and the trade-off behind each choice.
- [ ] Execution: who owned the design system and component set, and one example of a change that came out of a weekly review.
- [ ] Outcome: what shipped or the feedback received. No numbers unless they're real.
- [ ] Outcome: what you learned, and what you'd do next.

## NIO (under NDA)

Rewritten 2026-12-29 as a product-management and brand-operations case study (`lib/nio-case.ts`, used by the book
chapter and `/work/nio`). One scrolling panel with a section jump bar; the 3D journey was retired. Esme's own account of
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

## Magazine Website (Leucadia Magazine)

- [ ] Interviews: who was interviewed (readers, businesses or both), how many, and one thing they said.
- [ ] Usability testing: what it found and what changed because of it.
- [ ] Decisions: alternatives considered for the submission path, and any trade-off.

## Vegan Kitchen

- [ ] Your own part in the group: which screens, sessions or changes you led.
- [ ] When (term / year).

## L'Oréal Brandstorm 2025

- [ ] Your own part in the team.
- [ ] User interviews: how many, and what they added beyond the survey. The page documents the survey and the persona, but not the interviews.

## Tequila Website (Leucadia 1875)

- [ ] When. The Posse.io internship ran Apr – Jun 2026, but the page doesn't date this project.
- [ ] Which luxury sites you compared, and what you took from them.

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
