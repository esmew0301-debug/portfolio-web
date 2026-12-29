import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Placeholder visuals are SVGs; serve all images as-is so they can be swapped freely.
  images: { unoptimized: true },
  devIndicators: false,
  // The AI Trip Planning case study was replaced by the live demo; send old links straight to it.
  // Temporary (307) so browsers don't cache it forever if the project page ever comes back.
  async redirects() {
    return [
      // The book used to live at /book; it is the homepage now. Query (?open, ?draft) passes through, and browsers
      // keep the #page fragment across the redirect.
      { source: "/book", destination: "/", permanent: false },
      {
        source: "/work/ai-trip-planning/:path*",
        destination: "https://ai-trip-planning-eta.vercel.app/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
