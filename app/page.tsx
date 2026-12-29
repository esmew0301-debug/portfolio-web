import type { Metadata } from "next";
import { Fraunces } from "next/font/google";
import { BookExperience } from "@/components/book/book-experience";
import { bookOwner } from "@/lib/book-content";
import "@/components/book/book.css";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["SOFT", "opsz"], variable: "--font-book", display: "swap" });

export const metadata: Metadata = {
  title: `${bookOwner.name} — ${bookOwner.role} · The Portfolio Book`,
  description: `${bookOwner.tagline} An interactive pop-up book of product work by ${bookOwner.name}: the problems, the decisions and what was built.`,
};

// The homepage: the papercraft portfolio book. Deep links: /?open#<page id>, /?draft for the owner's review.
export default function Home() {
  return (
    <div className={fraunces.variable}>
      <BookExperience serif={fraunces.style.fontFamily} />
    </div>
  );
}
