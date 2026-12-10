import type { Metadata } from "next";

import { ScrollProgress } from "@/components/scroll-progress";
import { SiteNav } from "@/components/site-nav";
import { About } from "@/components/sections/about";
import { Hero } from "@/components/sections/hero";
import { Releases } from "@/components/sections/releases";
import { SiteFooter } from "@/components/sections/site-footer";
import { Subscribe } from "@/components/sections/waitlist";
import { campaignRelease, clockNow, isOut, releaseMeta, shareImage } from "@/data/releases";
import { site } from "@/lib/site";

/**
 * Re-rendered at most once a minute.
 *
 * This is what lets release day happen without a deploy: the page reads the
 * clock on the server, so at 19:30 Athens the IKIGAI block turns itself from
 * "pre-save" into "listen" and the share image switches with it. Pure static
 * would freeze whatever was true at build time; 60s is the cost of not
 * touching anything on the night.
 */
export const revalidate = 60;

/**
 * Share card. Lives here rather than in layout.tsx because it changes with the
 * campaign — and a segment can export `metadata` or `generateMetadata`, never
 * both, so the time-dependent half belongs to the page.
 *
 * Worth knowing on the day: Facebook, X and co. cache og:image hard. The swap
 * is correct for anyone sharing a fresh link; existing cards may need a manual
 * re-scrape (see README).
 */
export async function generateMetadata(): Promise<Metadata> {
  const now = clockNow();
  const release = campaignRelease;
  const campaign = release?.campaign;
  const out = campaign ? isOut(campaign, now) : false;

  const image = shareImage(now);
  // "hun — ikigai, 15.01.2027" until it lands, "hun — ikigai, out now" after.
  const title =
    release && campaign
      ? `${site.artist} — ${release.title.toLowerCase()}, ${out ? "out now" : releaseMeta(release)}`
      : site.artist;
  // The record's own line, lowercase as written — no genre labels anywhere near
  // the share card.
  const description = release?.description ?? site.description;

  return {
    openGraph: {
      title,
      description,
      url: site.url,
      siteName: site.artist,
      type: "profile",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: out ? "ikigai cover" : "a street photo titled ikigai",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/**
 * One page, stacked full-bleed blocks, hard hairline seams. The filter-nav on
 * top scrolls to blocks — no routes. Section ids are stable (#top #releases
 * #about #subscribe): the nav, the skip link and the notify buttons all anchor
 * to them. Each release inside #releases also has its own id (its slug), so a
 * single record can be linked to directly.
 */
export default function Page() {
  return (
    <>
      <ScrollProgress />
      <SiteNav />
      <a
        href="#subscribe"
        className="sr-only focus:not-sr-only focus:fixed focus:top-16 focus:left-4 focus:z-[80] focus:bg-foreground focus:px-5 focus:py-2 focus:text-sm focus:text-background"
      >
        Skip to mailing list
      </a>

      <main className="flex flex-1 flex-col">
        <Hero />
        <Releases />
        <About />
        <Subscribe />
      </main>

      <SiteFooter />
    </>
  );
}
