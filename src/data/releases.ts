/**
 * THE RELEASES. This is the file you edit to put a new track on the page.
 *
 * Adding one:
 *
 *   1. drop the cover in `public/covers/` named by slug (`my-song.jpg`);
 *   2. copy an entry below, fill it in (keep `slug` as the FIRST key and `title`
 *      after it — the title baker parses this file with a regex, see note on
 *      `slug`);
 *   3. run `npm run generate:titles` so the display title gets its wave.
 *
 * Order in the array doesn't matter: `releases` sorts newest-first — anything
 * upcoming without a year leads, then by year descending, ties keeping file
 * order. Paste a new entry wherever it's convenient.
 *
 * Blocks deliberately carry no player and no play count. One action each, out
 * to the release's own smart link, where the fan picks their platform — the
 * page stays editorial and doesn't turn into a dashboard of other people's
 * chrome. (The one exception is `embedUrl`; see below.)
 */

/**
 * ── RELEASE DAY, IN ONE PLACE ────────────────────────────────────────────────
 *
 * Everything that has to change when a record comes out. Set `releaseAt` and
 * the page flips itself at that moment — no edit, no redeploy. The page is
 * revalidated every 60s (see `revalidate` in src/app/page.tsx), so the switch
 * lands within a minute of the timestamp.
 *
 * Before `releaseAt`:  status "upcoming", button "pre-save" → `preSaveUrl`,
 *                      share image `shareImageBefore`.
 * After  `releaseAt`:  status "out now",  button "listen"   → `listenUrl` if
 *                      set, otherwise `preSaveUrl` (a HyperFollow link becomes
 *                      a listening page on release), share image
 *                      `shareImageAfter`.
 */
export type Campaign = {
  /** ISO 8601 WITH the offset, so the moment is unambiguous. Athens is +02:00
   *  in January (EET). Don't write a bare date — that would be read as UTC. */
  releaseAt: string;
  /** Where "pre-save" goes, and the fallback for "listen" after release. */
  preSaveUrl: string;
  /** Optional. A direct Spotify track link that REPLACES the link above once
   *  the record is out. Leave empty to keep the HyperFollow page. */
  listenUrl?: string;
  /** og:image / twitter:image before release. 1200x630. */
  shareImageBefore: string;
  /** og:image / twitter:image once it's out. 1200x630. */
  shareImageAfter: string;
};

export type Release = {
  /**
   * Stable id. Becomes the block's anchor (`#unwriteme`), the key of its baked
   * warped title (`release-unwriteme` in src/lib/warped-titles.ts) and the
   * cover's filename.
   *
   * Keep it as the first key in the object: scripts/generate-warped-titles.mjs
   * and scripts/check-titles.mjs read this file as text and pair each `slug`
   * with the `title` that follows it.
   */
  slug: string;
  /** Drawn oversized as the block's display title. Uppercase in Bebas. */
  title: string;
  status: "released" | "upcoming";
  /**
   * Release year. Sorts the stack; the meta line shows it with the runtime
   * ("2026 · 4:37"). A campaigned record shows its full date instead, from
   * `campaign.releaseAt`. Null only if a record predates any of that.
   */
  year: number | null;
  /** Runtime, `m:ss`. Shown beside the year. Omit if it isn't known. */
  duration?: string;
  /**
   * The per-release smart link — the landing page where the fan chooses
   * Spotify / Apple Music / SoundCloud / YouTube. Linkfire, Feature.fm,
   * Songwhip, Hyperfollow, tr.ee: whichever service, one URL.
   *
   * This is the block's ONLY primary action, deliberately. Empty string = no
   * link yet: the block then falls back to "+ Notify me" (upcoming) or hides
   * the action (released), rather than shipping a link to nowhere.
   */
  smartLink: string;
  /**
   * Direct Spotify link. RECORDED, NOT RENDERED — kept here as the canonical id
   * for the track, for anything that might need it later (structured data, a
   * press kit). Nothing on the page links to it: `smartLink` already lands on a
   * page listing every platform, so a Spotify link beside it would only make
   * the choice for people who use something else.
   */
  spotifyUrl?: string;
  /**
   * Path under /public. Verified at build time by `npm run check:art`.
   *
   * Served locally rather than hotlinked from Spotify's CDN (`i.scdn.co`): that
   * host is for Spotify's own clients, sets its own cache and CORS rules, and
   * can change or drop an image URL when a release is re-delivered. Local files
   * also go through `next/image` without whitelisting a remote host.
   */
  artworkSrc: string;
  /** The artwork is the block — describe it, don't label it "cover art". */
  artworkAlt: string;
  /**
   * CSS object-position. Only bites when a piece isn't square: the frame is
   * square so real covers show uncropped, type and all.
   */
  focus?: string;
  /**
   * The colour this block hands the glass rail as it scrolls through — sampled
   * from the cover itself (most chromatic pixel, weighted by brightness), not
   * picked by feel.
   */
  accent: string;
  tagline?: string;
  description?: string;
  /**
   * OPTIONAL, and off unless set: an inline Spotify or SoundCloud embed on the
   * FEATURED (top) block only. Every other block ignores it. Set it only when a
   * release is worth the third-party chrome — the smart link is the default.
   */
  embedUrl?: string;
  /**
   * Keeps `description` out of the block, leaving cover, title, date and the
   * "+ Listen" action.
   *
   * The back catalogue runs this way on purpose: a sleeve and a title are all a
   * released track needs to be recognised, and four paragraphs down the stack
   * turned a discography into an essay. The upcoming record is the one that has
   * to explain itself, so IKIGAI keeps its copy and the singles don't.
   *
   * The text stays in this file either way — it's written, it's good, and it's
   * one line away from the page. Delete the flag to bring a paragraph back.
   */
  hideDescription?: boolean;
  /**
   * Set on the record currently being campaigned. Drives the block's status
   * label, its button and the site's share image — see `Campaign` above.
   */
  campaign?: Campaign;
};

const RELEASES: readonly Release[] = [
  {
    slug: "ikigai",
    title: "IKIGAI",
    status: "upcoming",
    year: 2027,
    campaign: {
      releaseAt: "2027-01-15T19:30:00+02:00",
      preSaveUrl: "https://distrokid.com/hyperfollow/hun17/ikigai",
      listenUrl: "", // TODO (optional): Spotify track link, once it exists
      shareImageBefore: "/share/pre-release-1200x630.jpg",
      shareImageAfter: "/share/ikigai-1200x630.jpg",
    },
    smartLink: "", // unused while `campaign` is set — the campaign owns the link
    artworkSrc: "/covers/ikigai.jpg",
    artworkAlt: "ikigai cover",
    focus: "50% 50%",
    accent: "#CFC8FF",
    tagline: "the reason you keep going",
    description:
      "starts as light held still, breaks open into the low end, and carries a voice from glass to grit.",
  },
  {
    slug: "unwriteme",
    title: "unwriteme",
    status: "released",
    year: 2026,
    duration: "4:37",
    smartLink: "https://tr.ee/iE_Iqv2PDG",
    spotifyUrl: "https://open.spotify.com/track/3ijZKh1rJXHlh9WYvsCLYJ",
    hideDescription: true, // Sleeve + title + "+ Listen" only; copy stays below.
    artworkSrc: "/covers/unwriteme.jpg",
    artworkAlt: "unwriteme cover",
    accent: "#A49BE8",
    description:
      "A song about rethinking life's obstacles and reimagining the way we see life, carried through emotion rather than narrative — built around a repetitive, intense main vocal loop FX that holds the tension, before a final outro drop breaks away from the rest of the track and releases it.",
  },
  {
    slug: "get-you-tough-get-you-tender",
    title: "Get you Tough. Get you Tender",
    status: "released",
    year: 2021,
    duration: "4:16",
    smartLink: "https://tr.ee/uyok_c85iP",
    spotifyUrl: "https://open.spotify.com/track/0B4OYDHALPtTCzTprcpXE4",
    hideDescription: true, // Sleeve + title + "+ Listen" only; copy stays below.
    artworkSrc: "/covers/get-you-tough-get-you-tender.jpg",
    artworkAlt:
      "Cover for Get you Tough. Get you Tender: a tall panel of pale iridescent light on near-black, the title set twice — once solid, once ghosted beneath it.",
    accent: "#A6D9F9",
    description:
      "Parallel synth layers and grooves move in tandem, dressed in ear candy throughout, anchored by a simple, looping vocal FX motif.",
  },
  {
    slug: "thisaugust",
    title: "Thisaugust",
    status: "released",
    year: 2020,
    duration: "3:46",
    smartLink: "https://tr.ee/tgChztEdSE",
    spotifyUrl: "https://open.spotify.com/track/266xqRsgBvXQkAy7fSwklj",
    hideDescription: true, // Sleeve + title + "+ Listen" only; copy stays below.
    artworkSrc: "/covers/thisaugust.jpg",
    artworkAlt:
      "Cover for Thisaugust: dense smeared reds and corals shot through with teal, like paint dragged across glass.",
    accent: "#CF222D",
    description:
      "Set in the same sonic world as Ofyouandme., but pushed further — more tension threaded through the arrangement, with tempo and mood shifting underneath the listener as the track unfolds.",
  },
  {
    slug: "ofyouandme",
    title: "Ofyouandme.",
    status: "released",
    year: 2020,
    duration: "3:56",
    smartLink: "https://tr.ee/bfls0rlo-6",
    spotifyUrl: "https://open.spotify.com/track/7bbesP3nGc3zO8Ne38kblF",
    hideDescription: true, // Sleeve + title + "+ Listen" only; copy stays below.
    artworkSrc: "/covers/ofyouandme.jpg",
    artworkAlt:
      "Cover for Ofyouandme.: turquoise and magenta paint strokes over black, swelling into orange down the right side.",
    accent: "#1DCAB1",
    description:
      "Melodic synths and lead lines drift over syncopated drum grooves, opening into ambient breaks with layered vocal FX — a track that moves between tension and release without ever settling.",
  },
];

/** Sort key: unannounced-upcoming first, then newest year down. */
function rank(release: Release): number {
  return release.year ?? Number.POSITIVE_INFINITY;
}

/**
 * The stack, newest first.
 *
 * Copied before sorting so the source array stays as written; `Array.prototype
 * .sort` is stable, so entries sharing a year hold their file order (which is
 * what keeps Thisaugust above Ofyouandme.).
 */
export const releases: readonly Release[] = [...RELEASES].sort((a, b) => rank(b) - rank(a));

/**
 * True when at least one visible release can actually be listened to.
 *
 * The section's intro copy promises the blocks "open where you already listen",
 * which is a lie while every listenable single is hidden — so the copy follows
 * the data rather than being maintained by hand.
 */
export const hasListenableRelease = releases.some((release) => release.smartLink !== "");

/**
 * The block's meta line: "15.01.2027" for the campaigned record, "2026 · 4:37"
 * for the back catalogue, a bare year when no runtime is known.
 *
 * The campaign date is sliced out of the ISO string rather than formatted
 * through `Date`, so it reads the same in every timezone — `releaseAt` already
 * carries the offset that makes 19:30 mean 19:30 in Athens.
 */
export function releaseMeta(release: Release): string {
  if (release.campaign) {
    const [year, month, day] = release.campaign.releaseAt.slice(0, 10).split("-");
    return `${day}.${month}.${year}`;
  }
  const year = release.year === null ? "" : String(release.year);
  return release.duration ? `${year} · ${release.duration}` : year;
}

/** The record currently being campaigned, if any. Drives the share image too. */
export const campaignRelease: Release | undefined = releases.find((release) => release.campaign);

/** Has the campaigned record come out yet? */
export function isOut(campaign: Campaign, now: Date = new Date()): boolean {
  return now.getTime() >= Date.parse(campaign.releaseAt);
}

/**
 * Where the button points. After release a Spotify link takes over if one has
 * been filled in; otherwise the HyperFollow URL stays, since that page turns
 * into a listening page by itself on release day.
 */
export function campaignHref(campaign: Campaign, out: boolean): string {
  return out && campaign.listenUrl ? campaign.listenUrl : campaign.preSaveUrl;
}

/**
 * The 1200x630 og:image for the page right now — the titled street photo until
 * the record is out, its cover afterwards.
 */
export function shareImage(now: Date = new Date()): string {
  if (!campaignRelease?.campaign) return "/share/pre-release-1200x630.jpg";
  const { shareImageBefore, shareImageAfter } = campaignRelease.campaign;
  return isOut(campaignRelease.campaign, now) ? shareImageAfter : shareImageBefore;
}

/**
 * "Now", with a development-only override so release day can be rehearsed:
 *
 *     RELEASE_CLOCK=2027-01-15T19:31:00+02:00 npm run dev
 *
 * Ignored in production builds, so a stray env var can never freeze the site
 * in the wrong state.
 */
export function clockNow(): Date {
  const override = process.env.RELEASE_CLOCK;
  if (override && process.env.NODE_ENV !== "production") {
    const parsed = Date.parse(override);
    if (!Number.isNaN(parsed)) return new Date(parsed);
  }
  return new Date();
}
