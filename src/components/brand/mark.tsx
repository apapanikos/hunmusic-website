/* eslint-disable @next/next/no-img-element --
 * These are static SVGs. Routing them through next/image would mean turning on
 * `dangerouslyAllowSVG` for the whole project, and the optimizer has nothing to
 * do with a 3.6KB vector anyway.
 */
import { cn } from "@/lib/utils";

/*
 * The logo, as flat files rather than inline SVG or next/image.
 *
 * - `<img>` because an SVG gains nothing from the image optimizer, and routing
 *   it through next/image would mean turning on `dangerouslyAllowSVG` for the
 *   whole project to render three static brand files.
 * - width/height are set on every instance so the bar never reflows as the mark
 *   loads; the files are their own intrinsic size otherwise.
 * - The lavender cut is the one that belongs on this page: the site runs on
 *   near-black, and lavender (#CFC8FF) is the brand's light-on-dark value. The
 *   white cut is in public/brand for anywhere that isn't this background.
 */

/** Wordmark aspect: 3377.4 x 1043.4 in the source viewBox. */
const WORDMARK_RATIO = 3377.4 / 1043.4;

export function Wordmark({ width = 132, className }: { width?: number; className?: string }) {
  return (
    <img
      src="/brand/hun-wordmark-lavender.svg"
      alt="hun"
      width={width}
      height={Math.round(width / WORDMARK_RATIO)}
      className={cn("block h-auto select-none", className)}
      draggable={false}
    />
  );
}

/**
 * The circular "h" avatar — for places too narrow for the word: the phone bar
 * at small widths, and the desktop rail, which runs vertically and would have
 * to rotate a wordmark to fit.
 */
export function AvatarMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <img
      src="/brand/hun-avatar-navy.svg"
      alt="hun"
      width={size}
      height={size}
      className={cn("block select-none", className)}
      draggable={false}
    />
  );
}
