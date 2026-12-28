// A few small paper ribbons drifting down from the top of the screen when a project chapter opens.
// Plain DOM + the Web Animations API: no React state, only transform and opacity (composited), every element removed
// when its fall ends. One burst at a time; nothing at all for visitors who prefer reduced motion.

import { RIBBON_COLORS } from "@/lib/book-ribbons";

let active = false;

export function ribbonBurst(host: HTMLElement | null, pageId: string) {
  const colors = RIBBON_COLORS[pageId];
  if (!host || !colors || active) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  active = true;

  const W = host.clientWidth, H = host.clientHeight;
  const count = W < 760 ? 11 : 18;
  const layer = document.createElement("div");
  layer.className = "ribbon-layer";
  layer.setAttribute("aria-hidden", "true");
  host.appendChild(layer);

  let left = count;
  const done = () => {
    if (--left > 0) return;
    layer.remove();
    active = false;
  };

  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "ribbon";
    // narrow strips, a few shorter and squarer like snipped paper
    const w = 4 + Math.random() * 3.5;
    const h = Math.random() < 0.3 ? 7 + Math.random() * 4 : 13 + Math.random() * 9;
    const c = colors[i % colors.length];
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.background = `linear-gradient(90deg, ${c}, ${c} 55%, color-mix(in srgb, ${c} 82%, #000))`;
    // spread across the width, evenly with some jitter, so they never clump
    const x0 = ((i + 0.2 + Math.random() * 0.6) / count) * W;
    el.style.left = `${x0}px`;
    layer.appendChild(el);

    const fall = H * (0.7 + Math.random() * 0.4);
    const sway = 18 + Math.random() * 34;
    const dir = Math.random() < 0.5 ? -1 : 1;
    const spin = (180 + Math.random() * 360) * dir;
    const flips = 2 + Math.floor(Math.random() * 3);
    const frames: Keyframe[] = [];
    const N = 8;
    for (let k = 0; k <= N; k++) {
      const t = k / N;
      const x = Math.sin(t * Math.PI * 2 * 0.9 + i) * sway * dir;
      const y = -30 + t * (fall + 30);
      // the flutter: the strip turns edge-on and back as it falls
      const flip = Math.cos(t * Math.PI * flips);
      frames.push({
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(spin * t).toFixed(1)}deg) scaleX(${(0.25 + 0.75 * Math.abs(flip)).toFixed(2)})`,
        opacity: t < 0.08 ? t / 0.08 : t > 0.75 ? Math.max(0, 1 - (t - 0.75) / 0.25) : 1,
      });
    }
    const a = el.animate(frames, {
      duration: 2600 + Math.random() * 1700,
      delay: Math.random() * 650,
      easing: "cubic-bezier(0.25, 0.1, 0.45, 1)",
      fill: "both",
    });
    a.onfinish = done;
    a.oncancel = done;
  }
}
