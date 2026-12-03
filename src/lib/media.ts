import type { ImageMetadata } from "astro";

/**
 * Every image in src/assets/media/ is found here at build time, so content files
 * can refer to an image by its file name (e.g. "2027-02-bake-sale-1.jpg").
 * Astro then optimizes the image and handles its URL.
 */
export const MEDIA_FOLDER = "src/assets/media/";
export const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif"];

const modules = import.meta.glob<{ default: ImageMetadata }>(
  "/src/assets/media/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}",
  { eager: true },
);

const byFileName = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(modules)) {
  byFileName.set(path.slice(path.lastIndexOf("/") + 1), mod.default);
}

/** The optimized-image metadata for a file in src/assets/media/, or undefined if missing. */
export function resolveMedia(fileName: string): ImageMetadata | undefined {
  return byFileName.get(fileName);
}

/** All file names currently in src/assets/media/ (used in error messages). */
export function listMedia(): string[] {
  return [...byFileName.keys()].sort();
}

/** A readable error for an image file that cannot be found. */
export function missingMediaMessage(fileName: string, where: string): string {
  const available = listMedia();
  return [
    `${where}: image file "${fileName}" was not found in ${MEDIA_FOLDER}.`,
    `Put the image in that folder and use its exact file name (allowed types: ${ALLOWED_EXTENSIONS.join(", ")}).`,
    `Files currently there: ${available.length ? available.join(", ") : "(none)"}.`,
  ].join("\n");
}

/*
 * `sizes` hints for photos in Media/News cards. Keep them in step with the grid in
 * Feed.astro: full width on phones, two across (half the page each) from 48rem.
 * The page stops widening at 70rem, where each card is about 32rem wide.
 */

/** A photo that fills a card's width. */
export const FEED_CARD_SIZES = "(max-width: 48rem) 100vw, (max-width: 70rem) 50vw, 33rem";

/** Photos shown two to a row inside a card. */
export const FEED_CARD_PAIR_SIZES = "(max-width: 48rem) 50vw, (max-width: 70rem) 25vw, 15rem";

/** Pick responsive widths that never exceed the original image width. */
export function responsiveWidths(image: ImageMetadata, wanted: number[]): number[] {
  const widths = wanted.filter((w) => w <= image.width);
  return widths.length ? widths : [image.width];
}
