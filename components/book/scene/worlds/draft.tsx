"use client";

// A page whose own diorama isn't built yet: the project's colour on the ground, a signboard with its title (which
// opens the summary and the link to the full case study), and a small grove. Honest about being in progress.

import { useMemo } from "react";
import type { BookPage } from "@/lib/book-content";
import { Card, Hotspot, Pop, BoxFold } from "../pieces";
import { shade, type Pt } from "../paper";
import { Flat, MEADOW, MOSS, Pine, SAGE, Tree, bushSpec, flowerSpec, folios, makeGround, paperPath, rockSpec, scatter, signSpec, torn } from "../kit";

const PATH: Pt[] = [[-9.6, 3.8], [-5.5, 2.6], [-2.0, 2.9], [0.4, 1.6], [2.6, 2.4], [5.8, 1.6], [9.6, 2.6]];

export const draftAnchors = (): Record<string, [number, number, number]> => ({ summary: [0.4, 2.9, -1.0] });

function mix(a: string, b: string, t: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(ch(a, i) * (1 - t) + ch(b, i) * t).toString(16).padStart(2, "0")).join("")}`;
}

export function paintDraft(page: BookPage, index: number) {
  return makeGround(100 + index, mix("#EEE6D6", page.accent, 0.1), (g) => {
    torn(g, [[-9.4, -6.2], [-2.2, -6.2], [-1.4, -3.2], [-4.6, -0.6], [-9.4, -0.8]], mix("#C3C7A4", page.accent, 0.18));
    torn(g, [[2.0, -6.2], [9.4, -6.2], [9.4, -1.0], [4.4, -1.6]], mix("#C3C7A4", page.accent, 0.25));
    torn(g, [[-2.2, -3.0], [3.0, -3.1], [3.2, 0.6], [-2.4, 0.8]], mix("#DCCFB4", page.accent, 0.2));
    paperPath(g, PATH, 0.7, mix("#D7C29F", page.accent, 0.15), "rgba(120,100,76,0.45)");
    const p = index * 2 - 1;
    folios(g, String(p), String(p + 1));
  });
}

export function DraftWorld({ page }: { page: BookPage }) {
  const fill = useMemo(
    () => scatter(200 + page.id.length, 40, { x0: -8.6, x1: 8.6, z0: -4.6, z1: 5.6 }, [{ path: PATH, r: 0.7 }, { x: 0.3, z: -1.2, r: 2.8 }], 0.85),
    [page.id],
  );
  const wall = mix("#F1E8D8", page.accent, 0.25);
  return (
    <group>
      <Hotspot id="summary">
        <Pop at={[1.3, -1.9]} pivotZ={-0.65}>
          <BoxFold
            k={`draft-house-${page.id}`}
            w={1.7}
            d={1.3}
            h={1.4}
            gable={0.7}
            wall={wall}
            roof={page.accent}
            facade={(p) => {
              p.rect(-0.2, 0, 0.4, 0.65, shade(page.accent, -0.3), 0.18);
              for (const x of [-0.55, 0.55]) p.rect(x - 0.18, 0.6, 0.36, 0.36, "#F2CF7A", 0.03, { lift: 0.4 });
            }}
          />
        </Pop>
        <Flat at={[-0.9, -0.6]} spec={signSpec(`draft-sign-${page.id}`, [page.chip, "Read the summary"], { w: 2.3, h: 0.86, board: "#F3EDE1", size: 0.28 })} />
        {/* a folded note: this page's diorama is still being made */}
        <Pop at={[-0.4, 0.6]} rotY={-0.2}>
          <Card
            k="draft-note"
            outline={[[-0.55, 0], [0.55, 0], [0.55, 0.5], [0.4, 0.62], [-0.55, 0.62]]}
            base="#FBF6EA"
            print={(p) => {
              p.text("page in progress", 0, 0.34, 0.11, "#806B53", { weight: 600 });
              p.line([[-0.4, 0.18], [0.4, 0.18]], "#CBB99B", 0.015);
            }}
            px={512}
          />
        </Pop>
      </Hotspot>
      {fill.map(([x, z], i) => {
        const kind = i % 6;
        if (kind === 0) return <Tree key={i} at={[x, z]} seed={i} g={i % 2 ? MEADOW : SAGE} />;
        if (kind === 1) return <Pine key={i} at={[x, z]} seed={i} g={MOSS} scale={0.9} />;
        if (kind === 2 || kind === 4) return <Flat key={i} at={[x, z]} spec={bushSpec(i % 6, i % 2 ? MEADOW : MOSS)} />;
        if (kind === 3) return <Flat key={i} at={[x, z]} spec={flowerSpec(i % 4, page.accent)} />;
        return <Flat key={i} at={[x, z]} spec={rockSpec(i % 5)} />;
      })}
    </group>
  );
}
