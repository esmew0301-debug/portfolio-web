import { footerLinks } from "@/lib/content";

// Site footer, kept minimal (after zegzulka.com): Gmail / GitHub / LinkedIn text links on the left, the year at the start of the right-hand
// third. Black with light text; on light case-study pages (html[data-case-theme="light"]) it turns white with dark
// text (see .site-footer in globals.css). The earlier "Let's Collaborate!" footer is in git history.
// `dark` keeps it black on pages that are always dark (NIO). `hrefBase` is still passed by pages; unused now.
export function CreativeCTA({ dark }: { hrefBase?: string; dark?: boolean }) {
  return (
    <footer id="case-more" className={`site-footer ${dark ? "site-footer-dark" : ""} grid grid-cols-3 bg-black px-4 pb-4 pt-16 text-[16px] text-white md:px-[14px]`}>
      <nav aria-label="Contact" className="col-span-2 flex flex-wrap gap-x-5 gap-y-1 md:col-span-1">
        {footerLinks.map((l) => (
          <a
            key={l.label}
            href={l.href}
            {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="w-fit transition-opacity hover:opacity-60"
          >
            {l.label}
          </a>
        ))}
      </nav>
      <span aria-hidden className="hidden md:block" />
      <span>2026</span>
    </footer>
  );
}
