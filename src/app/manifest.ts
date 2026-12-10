import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

/**
 * Installable-app metadata — mostly here so Android home screens and Chrome's
 * install prompt use the brand avatar instead of a screenshot of the page.
 *
 * `theme_color` matches the `viewport.themeColor` in layout.tsx (the page's own
 * near-black), not the navy inside the avatar: it tints browser chrome around
 * the site, so it should be the site's background, not the logo's.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.artist,
    short_name: site.artist,
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0b0b0d",
    theme_color: "#0b0b0d",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      // Maskable: Android crops to its own shape, and the mark is already a
      // circle on a filled ground, so it survives the crop.
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
