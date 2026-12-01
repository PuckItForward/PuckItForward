import type { ImageMetadata } from "astro";
import { isValidIsoDate } from "./date";
import { missingMediaMessage, resolveMedia } from "./media";

/* ==========================================================================
   Types: what you write when calling addFeedItem(...)
   ========================================================================== */

export interface FeedImageInput {
  /** File name inside src/assets/media/, e.g. "2027-02-bake-sale-1.jpg". */
  file: string;
  /** Required. Describe what the image shows, for people who cannot see it. */
  alt: string;
}

/** A full news post: text plus one or more images. */
export interface NewsPostInput {
  type: "news";
  title: string;
  /** "YYYY-MM-DD" */
  date: string;
  /** The opening paragraph, always shown. */
  summary: string;
  /** Optional extra paragraphs, one string per paragraph. */
  body?: string[];
  /** One or more images. */
  images: [FeedImageInput, ...FeedImageInput[]];
}

/** A single image with no article text. */
export interface ImageItemInput {
  type: "image";
  image: FeedImageInput;
  caption?: string;
  /** Optional, "YYYY-MM-DD" */
  date?: string;
}

export type FeedItemInput = NewsPostInput | ImageItemInput;

/* ==========================================================================
   Types: what the components receive (validated, images resolved)
   ========================================================================== */

export interface FeedImage {
  file: string;
  alt: string;
  src: ImageMetadata;
}

export interface NewsPost {
  type: "news";
  /** Stable id for #anchor links. */
  id: string;
  title: string;
  date: string;
  summary: string;
  body: string[];
  images: FeedImage[];
}

export interface ImageItem {
  type: "image";
  id: string;
  image: FeedImage;
  caption?: string;
  date?: string;
}

export type FeedItem = NewsPost | ImageItem;

/* ==========================================================================
   Validation helpers (a problem stops the build with a clear message,
   so a broken item never reaches the live site)
   ========================================================================== */

function fail(message: string): never {
  throw new Error(`[Media/News feed] ${message}`);
}

function requireText(value: unknown, field: string, where: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    fail(`${where}: "${field}" is required and must be non-empty text.`);
  }
  return value.trim();
}

function optionalText(value: unknown, field: string, where: string): string | undefined {
  if (value === undefined) return undefined;
  return requireText(value, field, where);
}

function requireDate(value: unknown, where: string): string {
  if (!isValidIsoDate(value)) {
    fail(`${where}: "date" must be a real date written as YYYY-MM-DD, e.g. "2027-02-14" (got ${JSON.stringify(value)}).`);
  }
  return value;
}

function resolveImage(input: unknown, where: string): FeedImage {
  if (!input || typeof input !== "object") {
    fail(`${where}: each image must look like { file: "name.jpg", alt: "description" }.`);
  }
  const { file: rawFile, alt: rawAlt } = input as { file?: unknown; alt?: unknown };
  const file = requireText(rawFile, "file", where);
  if (typeof rawAlt !== "string" || rawAlt.trim() === "") {
    fail(`${where}: image "${file}" needs "alt" text that describes what the image shows.`);
  }
  const alt = rawAlt.trim();
  if (alt.toLowerCase() === file.toLowerCase()) {
    fail(`${where}: the "alt" text for "${file}" is just the file name. Describe what the image shows instead.`);
  }
  const src = resolveMedia(file);
  if (!src) fail(missingMediaMessage(file, where));
  return { file, alt, src };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/* ==========================================================================
   createFeed(): returns the addFeedItem helper and the getFeed reader.
   The store is created in src/data/feed.ts (the same file as the calls) so
   the dev server's hot reload never duplicates items.
   ========================================================================== */

export function createFeed() {
  const items: FeedItem[] = [];
  const usedIds = new Set<string>();

  function uniqueId(base: string): string {
    const root = base || "item";
    let id = root;
    for (let n = 2; usedIds.has(id); n++) id = `${root}-${n}`;
    usedIds.add(id);
    return id;
  }

  /** Add one news post or one image to the Media/News feed. */
  function addFeedItem(input: FeedItemInput): void {
    const callNumber = items.length + 1;
    if (!input || typeof input !== "object") {
      fail(`addFeedItem call #${callNumber}: expected an object like { type: "news", ... } or { type: "image", ... }.`);
    }
    const label =
      input.type === "news" && typeof input.title === "string" && input.title.trim()
        ? ` (news "${input.title.trim()}")`
        : ` (${String((input as { type?: unknown }).type)})`;
    const where = `addFeedItem call #${callNumber}${label}`;

    switch (input.type) {
      case "news": {
        const title = requireText(input.title, "title", where);
        const date = requireDate(input.date, where);
        const summary = requireText(input.summary, "summary", where);

        let body: string[] = [];
        if (input.body !== undefined) {
          if (!Array.isArray(input.body)) {
            fail(`${where}: "body" must be a list of paragraphs, e.g. ["First paragraph.", "Second paragraph."].`);
          }
          body = input.body.map((p, i) => requireText(p, `body paragraph ${i + 1}`, where));
        }

        if (!Array.isArray(input.images) || input.images.length === 0) {
          fail(`${where}: a news post needs at least one image in "images".`);
        }
        const images = input.images.map((img, i) => resolveImage(img, `${where}, image ${i + 1}`));

        items.push({
          type: "news",
          id: uniqueId(`news-${date}-${slugify(title)}`),
          title,
          date,
          summary,
          body,
          images,
        });
        return;
      }

      case "image": {
        const image = resolveImage(input.image, where);
        const date = input.date === undefined ? undefined : requireDate(input.date, where);
        const caption = optionalText(input.caption, "caption", where);
        const stem = image.file.replace(/\.[^.]+$/, "");

        items.push({
          type: "image",
          id: uniqueId(`photo-${date ? `${date}-` : ""}${slugify(stem)}`),
          image,
          ...(caption !== undefined && { caption }),
          ...(date !== undefined && { date }),
        });
        return;
      }

      default: {
        const type = (input as { type?: unknown }).type;
        fail(`addFeedItem call #${callNumber}: "type" must be "news" or "image" (got ${JSON.stringify(type)}).`);
      }
    }
  }

  /** All items, newest first (the most recently added call is shown first). */
  function getFeed(): FeedItem[] {
    return [...items].reverse();
  }

  return { addFeedItem, getFeed };
}
