import type { ComponentType } from "react";
import type { BookPage } from "@/lib/book-content";
import { HUB_ANCHORS, HubWorld, paintHub } from "./hub";
import { EOE_ANCHORS, EoeWorld, paintEoe } from "./eoe";
import { POSSE_COVER_ANCHORS, POSSE_COVER_VIEW, PosseCoverWorld, paintPosseCover } from "./posse";
import { DraftWorld, draftAnchors, paintDraft } from "./draft";
import { EOE_JOURNEY } from "./eoe-journey";
import { NIO_JOURNEY } from "./nio-journey";
import { JourneyWorld, journeySpread, type JourneyDef } from "../journey/engine";
import { LA_COVER_ANCHORS, LA_COVER_VIEW, LaCoverWorld, NIO_COVER_ANCHORS, NIO_COVER_VIEW, NioCoverWorld, paintLaCover, paintNioCover, type CoverView } from "./previews";

export type WorldDef = {
  /** Prints the spread (the page surfaces) for this world. */
  paint: (page: BookPage, index: number) => HTMLCanvasElement;
  Component: ComponentType<{ page: BookPage }>;
  /** Hotspot id → label / camera anchor, relative to the page surface. */
  anchors: (page: BookPage) => Record<string, [number, number, number]>;
  /** Journey worlds extend past the book on a fold-out panorama. */
  journey?: JourneyDef;
  /** Chapter covers: where the camera rests (landscape screens). */
  view?: CoverView;
};

const journeyWorld = (def: JourneyDef): WorldDef => ({
  paint: () => journeySpread(def),
  Component: function Journey() {
    return <JourneyWorld def={def} />;
  },
  anchors: () => ({}),
  journey: def,
});

export const WORLDS: Record<BookPage["scene"], WorldDef> = {
  hub: { paint: () => paintHub(), Component: HubWorld, anchors: () => HUB_ANCHORS },
  eoe: { paint: () => paintEoe(), Component: EoeWorld, anchors: () => EOE_ANCHORS },
  "eoe-journey": journeyWorld(EOE_JOURNEY),
  "nio-journey": journeyWorld(NIO_JOURNEY),
  "nio-preview": { paint: () => paintNioCover(), Component: NioCoverWorld, anchors: () => NIO_COVER_ANCHORS, view: NIO_COVER_VIEW },
  "eoe-preview": { paint: () => paintLaCover(), Component: LaCoverWorld, anchors: () => LA_COVER_ANCHORS, view: LA_COVER_VIEW },
  "posse-cover": { paint: () => paintPosseCover(), Component: PosseCoverWorld, anchors: () => POSSE_COVER_ANCHORS, view: POSSE_COVER_VIEW },
  draft: { paint: paintDraft, Component: DraftWorld, anchors: draftAnchors },
};
