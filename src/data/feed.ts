/**
 * MEDIA / NEWS FEED
 * =================
 * Everything on the Media/News page comes from the addFeedItem(...) calls in this file.
 *
 * HOW TO ADD SOMETHING
 * 1. Put the image file(s) in  src/assets/media/
 *    Use simple file names without spaces, e.g. 2027-02-bake-sale-1.jpg
 * 2. Add an addFeedItem({...}) call at the BOTTOM of this file (copy an example below).
 *    - type: "news"  → a full post: title, date, summary text, optional extra paragraphs,
 *                      an optional link (e.g. to a news article), and one or more images.
 *    - type: "image" → a single photo with an optional caption and date, no article text.
 *    - Every image needs "alt" text describing what it shows (for screen-reader users).
 *    - Dates are written YYYY-MM-DD, e.g. "2027-02-14".
 *    - Write plain text only. HTML such as <a href="..."> would show up on the page as code.
 *      To link to something, add  link: { url: "https://...", text: "..." }  to a news post
 *      (text is optional). Links to other websites open in a new tab.
 * 3. Commit and push. The site rebuilds and goes live in a minute or two.
 *
 * ORDER: the item added LAST (lowest in this file) appears FIRST on the page.
 *
 * NOTE: addFeedItem only runs when the site is built. Calling it in a browser does nothing.
 * If something is wrong (missing alt text, a misspelled file name, an impossible date,
 * a link without https://), the build stops with a message saying which call to fix,
 * and the live site keeps the previous version until it is fixed.
 */
import { createFeed } from "../lib/feed";

export const { addFeedItem, getFeed } = createFeed();

/* ---------------------------------------------------------------------------
   EXAMPLES: copy one, remove the comment markers, then edit.

addFeedItem({
  type: "news",
  title: "Bake sale raises funds for youth hockey",
  date: "2027-02-14",
  summary: "Thanks to everyone who came out to support our first bake sale.",
  body: [
    "An optional second paragraph.",
    "An optional third paragraph.",
  ],
  link: { url: "https://www.example.com/bake-sale-story", text: "Read the full story" }, // optional
  images: [
    { file: "2027-02-bake-sale-1.jpg", alt: "Students behind a table of baked goods in the school atrium" },
    { file: "2027-02-bake-sale-2.jpg", alt: "A display of cupcakes decorated in blue and white" },
  ],
});

addFeedItem({
  type: "image",
  image: { file: "2027-03-equipment.jpg", alt: "Bags of donated hockey gloves and helmets stacked in a hallway" },
  caption: "Equipment drop-off", // optional
  date: "2027-03-02",            // optional
});
--------------------------------------------------------------------------- */

// ===================== ADD NEW ITEMS BELOW THIS LINE =====================

addFeedItem({
  type: "news",
  title: "Youth-led initiative Puck It Forward donates $65K in used hockey gear",
  date: "2025-09-08",
  summary: "Featured on Mississauga News for donating used hockey gear!",
  link: { url: "https://www.mississauga.com/news/youth-led-initiative-puck-it-forward-donates-65k-in-used-hockey-gear/article_06ce35af-d710-5ec9-bd4c-f547ef50cbed.html" },
  images: [
    { file: "mississauga-news.webp", alt: "Picture of founders next to PuckItForward sign." },
  ],
});



addFeedItem({
  type: "news",
  title: "Equipment donation to Project Skate HC",
  date: "2026-04-13",
  summary: "We donated hockey gear to help more kids and families get on the ice!",
  body: [
    `"It means the world to not only us but also to the so many kids and families who would've never thought they could play hockey!" - Project Skate HC`,
  ],
  images: [
    { file: "projectskatehc.jpg", alt: "Three people standing in front of a storage unit packed with donated hockey bags and goalie pads." },
  ],
});
