// The reading panel leaving: React removes it at once (a page turn, Escape, another landmark), so a frozen copy of it
// slides out over the scene instead. Plain DOM, inert, gone after 240 ms; no copy at all for reduced motion.

const scrolls = new WeakMap<HTMLElement, number>();

/** Remember where the sheet is scrolled to, so the copy leaves showing what the visitor was reading. */
export function trackPanel(el: HTMLElement) {
  const sheet = el.querySelector<HTMLElement>(".panel-sheet");
  if (!sheet) return () => {};
  const on = () => scrolls.set(el, sheet.scrollTop);
  sheet.addEventListener("scroll", on, { passive: true });
  return () => sheet.removeEventListener("scroll", on);
}

export function panelExit(el: HTMLElement, host: HTMLElement | null) {
  if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ghost = el.cloneNode(true) as HTMLElement;
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.dataset.leaving = "true";
  ghost.style.pointerEvents = "none";
  ghost.style.animation = "none";
  // media in the copy must not start loading or playing again. A cloned video shows its poster, not the frame that
  // was playing, so a video with a frame on screen leaves as a still of that frame.
  const live = el.querySelectorAll("video");
  ghost.querySelectorAll("video").forEach((v, i) => {
    v.removeAttribute("autoplay");
    v.preload = "none";
    const src = live[i];
    if (!src || src.readyState < 2 || !src.videoWidth) return;
    const still = document.createElement("canvas");
    still.width = src.videoWidth;
    still.height = src.videoHeight;
    try {
      still.getContext("2d")?.drawImage(src, 0, 0);
    } catch {
      return;
    }
    still.className = v.className;
    still.style.cssText = v.style.cssText;
    still.style.width = `${src.clientWidth}px`;
    still.style.height = `${src.clientHeight}px`;
    still.style.display = "block";
    v.replaceWith(still);
  });
  host.appendChild(ghost);
  const sheet = ghost.querySelector<HTMLElement>(".panel-sheet");
  if (sheet) sheet.scrollTop = scrolls.get(el) ?? 0;
  const portrait = host.clientWidth <= 760;
  const a = ghost.animate(
    [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: portrait ? "translateY(28px)" : "translateX(28px)" },
    ],
    { duration: 240, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
  );
  const done = () => ghost.remove();
  a.onfinish = done;
  a.oncancel = done;
}
