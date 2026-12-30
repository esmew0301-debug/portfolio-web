// Temporary review page for the avatar (not linked; removed once the avatar is approved).
import type { Metadata } from "next";
import Lab from "@/components/book/scene/avatar/lab";

export const metadata: Metadata = { title: "Avatar lab", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const q = await searchParams;
  const one = (v: string | string[] | undefined, d: string) => (typeof v === "string" ? v : d);
  return <Lab view={one(q.view, "full")} act={one(q.act, "idle")} outfit={one(q.outfit, "casual")} role={typeof q.role === "string" ? q.role : undefined} />;
}
