import type { ComponentType } from "react";
import type { BookPage } from "@/lib/book-content";
import { HUB_ANCHORS, HubWorld, paintHub } from "./hub";
import { EOE_ANCHORS, EoeWorld, paintEoe } from "./eoe";
import { DraftWorld, draftAnchors, paintDraft } from "./draft";

export type WorldDef = {
  /** Prints the spread (the page surfaces) for this world. */
  paint: (page: BookPage, index: number) => HTMLCanvasElement;
  Component: ComponentType<{ page: BookPage }>;
  /** Hotspot id → label / camera anchor, relative to the page surface. */
  anchors: (page: BookPage) => Record<string, [number, number, number]>;
};

export const WORLDS: Record<BookPage["scene"], WorldDef> = {
  hub: { paint: () => paintHub(), Component: HubWorld, anchors: () => HUB_ANCHORS },
  eoe: { paint: () => paintEoe(), Component: EoeWorld, anchors: () => EOE_ANCHORS },
  draft: { paint: paintDraft, Component: DraftWorld, anchors: draftAnchors },
};
