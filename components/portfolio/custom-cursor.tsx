"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const DEFAULT_LABEL = "View<br>Project";

export function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-custom-cursor");
    const dot = ref.current!;
    let lastLabel: string | null = null;
    gsap.set(dot, { xPercent: -50, yPercent: -50 });
    const toX = gsap.quickTo(dot, "x", { duration: 0.32, ease: "power3" });
    const toY = gsap.quickTo(dot, "y", { duration: 0.32, ease: "power3" });
    const onMove = (e: MouseEvent) => {
      toX(e.clientX);
      toY(e.clientY);
      const target = e.target as Element | null;
      const viewEl = target?.closest?.('[data-cursor="view"]');
      const isView = !!viewEl;
      // A card can swap the default "View Project" for its own text (e.g. "Try Out" on live projects).
      const custom = viewEl?.getAttribute("data-cursor-label") ?? null;
      if (label.current && custom !== lastLabel) {
        if (custom === null) label.current.innerHTML = DEFAULT_LABEL;
        else label.current.textContent = custom;
        lastLabel = custom;
      }
      const isHover =
        !isView && !!target?.closest?.("a, button, [data-cursor-hover]");
      dot.classList.toggle("is-view", isView);
      dot.classList.toggle("is-hover", isHover);
    };
    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <div ref={ref} className="custom-cursor-dot" aria-hidden>
      <span ref={label} className="cursor-label">
        View
        <br />
        Project
      </span>
    </div>
  );
}
