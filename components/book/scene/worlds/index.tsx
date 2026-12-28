import type { ComponentType } from "react";
import type { BookPage } from "@/lib/book-content";
import { HUB_ANCHORS, HubWorld, paintHub } from "./hub";
import { EOE_ANCHORS, EoeWorld, paintEoe } from "./eoe";
import { DraftWorld, draftAnchors, paintDraft } from "./draft";
import { EOE_JOURNEY } from "./eoe-journey";
import { NIO_JOURNEY } from "./nio-journey";
import { JourneyWorld, journeyCanvases, type JourneyDef } from "../journey/engine";

export type WorldDef = {
  /** Prints the spread (the page surfaces) for this world. */
  paint: (page: BookPage, index: number) => HTMLCanvasElement;
  Component: ComponentType<{ page: BookPage }>;
  /** Hotspot id → label / camera anchor, relative to the page surface. */
  anchors: (page: BookPage) => Record<string, [number, number, number]>;
  /** Journey worlds extend past the book on a fold-out panorama. */
  journey?: JourneyDef;
};

const journeyWorld = (def: JourneyDef): WorldDef => ({
  paint: () => journeyCanvases(def).spread,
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
  draft: { paint: paintDraft, Component: DraftWorld, anchors: draftAnchors },
};
