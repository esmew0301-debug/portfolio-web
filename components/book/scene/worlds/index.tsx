import type { ComponentType } from "react";
import type { BookPage } from "@/lib/book-content";
import { HUB_ANCHORS, HubWorld, paintHub } from "./hub";
import { EOE_ANCHORS, EoeWorld, paintEoe } from "./eoe";
import { EOE_JOURNEY } from "./eoe-journey";
import { NIO_JOURNEY } from "./nio-journey";
import { JourneyWorld, journeySpread, type JourneyDef } from "../journey/engine";
import { VEGAN_ANCHORS, VEGAN_VIEW, VeganCoverWorld, paintVegan } from "./vegan";
import { LOREAL_ANCHORS, LOREAL_VIEW, LorealCoverWorld, paintLoreal } from "./loreal";
import { TEQUILA_ANCHORS, TEQUILA_VIEW, TequilaCoverWorld, paintTequila } from "./tequila";
import { MAGAZINE_ANCHORS, MAGAZINE_VIEW, MagazineCoverWorld, paintMagazine } from "./magazine";
import { OCEAN_ANCHORS, OCEAN_VIEW, OceanCoverWorld, paintOcean } from "./ocean";
import { MAHJONG_ANCHORS, MAHJONG_VIEW, MahjongCoverWorld, paintMahjong } from "./mahjong";
import { TRIP_ANCHORS, TRIP_VIEW, TripCoverWorld, paintTrip } from "./trip";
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
  "trip-cover": { paint: () => paintTrip(), Component: TripCoverWorld, anchors: () => TRIP_ANCHORS, view: TRIP_VIEW },
  "vegan-cover": { paint: () => paintVegan(), Component: VeganCoverWorld, anchors: () => VEGAN_ANCHORS, view: VEGAN_VIEW },
  "loreal-cover": { paint: () => paintLoreal(), Component: LorealCoverWorld, anchors: () => LOREAL_ANCHORS, view: LOREAL_VIEW },
  "tequila-cover": { paint: () => paintTequila(), Component: TequilaCoverWorld, anchors: () => TEQUILA_ANCHORS, view: TEQUILA_VIEW },
  "magazine-cover": { paint: () => paintMagazine(), Component: MagazineCoverWorld, anchors: () => MAGAZINE_ANCHORS, view: MAGAZINE_VIEW },
  "ocean-cover": { paint: () => paintOcean(), Component: OceanCoverWorld, anchors: () => OCEAN_ANCHORS, view: OCEAN_VIEW },
  "mahjong-cover": { paint: () => paintMahjong(), Component: MahjongCoverWorld, anchors: () => MAHJONG_ANCHORS, view: MAHJONG_VIEW },
};
