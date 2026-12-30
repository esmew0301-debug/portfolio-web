"use client";

// Esme out with her cat: the avatar waving hello with her right hand, the white cat on a leash in her left, standing
// at her left side. Placed by the caller (in scene units); `height` is hers, and the cat is sized to match.

import { Avatar, wave, type Action } from "./avatar";
import { Cat, Leash } from "./cat";

/** Waving hello, face lifted toward the reader: the book's camera looks down on the world from above. */
const greet: Action = (t) => {
  const p = wave(t);
  return { ...p, j: { ...p.j, neck: [-0.14, 0.08, 0], head: [-0.32, 0.04, p.j.head?.[2] ?? 0] } };
};

export function EsmeWithCat({ height = 1.3 }: { height?: number }) {
  const k = height / 1.3;
  return (
    <group>
      <Avatar height={height} action={greet} left={<group name="leash-hand" />} />
      {/* the cat stands off her left hand, turned toward the reader and a little toward her */}
      <group position={[0.46 * k, 0, 0.22 * k]} rotation={[0, -0.55, 0]}>
        <Cat size={1.45 * k} phase={1.3} />
      </group>
      <Leash from="leash-hand" to="leash-collar" radius={0.0075 * k} sag={0.22} />
    </group>
  );
}
