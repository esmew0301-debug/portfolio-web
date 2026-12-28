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
- [x] **Posse.io**:
  - The internship itself: product discovery across both products.
  - It doesn't repeat the Magazine or Tequila media; it points to their pages.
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

Now in the book:
- ABOVE rollout support (questionnaires, photo reviews, score consolidation).
- Coordination between brand and engineering.
- Testing with 14 experts.
- Brand Protocol work: requirements analysis, content audit, information architecture, and flows and concepts in Figma with the brand and design teams.

Still missing:
- [ ] The problem each platform solved for the brand teams, within the NDA.
- [ ] What triggered each project, and who used each platform.
- [ ] One example of a blocker you cleared or a trade-off you negotiated between the teams.
- [ ] What the expert testing found (themes), and what changed because of it.
- [ ] One information gap the content audit found, and how the structure addressed it.
- [ ] The outcome you can share (launch, adoption, feedback), and what you learned.

## Posse.io

- [ ] What the 20+ business interviews revealed, and which product they informed.
- [ ] What "reviewed registration information" covered, in one line.
- [ ] One example of a feasibility-driven revision: what changed, and why.
- Media: there are no Posse.io platform artifacts. The only images are of the company's own LinkedIn and homepage, which aren't Esme's work, so the page has no images of its own.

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

- [ ] Role, team, timeline and context (course, internship or personal).
- [ ] What research or observation led to the concept.
- [ ] Why the main interactions work the way they do (decisions and trade-offs), and any testing.

## Ocean Dive

The book uses the live site and video only: the Host/Player roles and the how-to-play rules. No research or outcomes are claimed.

- [ ] Role, team, timeline, who it was made for, and why.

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
