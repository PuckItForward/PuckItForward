# PuckItForward website

The PuckItForward website, built with [Astro](https://astro.build) as a static site and published with GitHub Pages.

- **Live site:** https://puckitforward.github.io/
- **Pages:** Home, About Us, Media/News, Our Team, Contact Us

> **This repository is public.** Anything committed, including its history, can be seen by anyone. Never commit personal email addresses, phone numbers, draft documents, or photos without consent.

---

## How to edit content

| To change… | Edit this file |
|---|---|
| Media/News posts and photos | `src/data/feed.ts` (images go in `src/assets/media/`) |
| Team members (names, titles, bios, photos) | `src/data/team.ts` |
| Contact email, navigation, About Us focus cards | `src/data/site.ts` |
| Home page headline, buttons and photo | `src/pages/index.astro` (photo file: `src/assets/hero/`) |
| About Us page text | `src/pages/about.astro` |
| Our Team page text | `src/pages/our-team.astro` |
| Contact Us page wording | `src/pages/contact.astro` (the email itself is `contactEmail` in `src/data/site.ts`) |
| Colours, fonts, spacing | `src/styles/global.css` (the `:root` tokens at the top) |
| Logos | `src/assets/brand/` |
| Footer logos (add, remove or reorder) | `src/components/Footer.astro` (files in `src/assets/brand/`) |

### Add a news post or a photo

1. Put the image file(s) in `src/assets/media/`. Use simple names without spaces, e.g. `2027-02-bake-sale-1.jpg`.
2. Open `src/data/feed.ts` and add one `addFeedItem({...})` call **at the bottom**. The newest item at the bottom shows first on the page.

A full news post (text plus one or more images):

```ts
addFeedItem({
  type: "news",
  title: "Bake sale raises funds for youth hockey",
  date: "2027-02-14",                 // YYYY-MM-DD
  summary: "Opening paragraph, always shown.",
  body: ["Optional extra paragraph.", "Another one."],   // optional
  link: { url: "https://www.example.com/bake-sale-story", text: "Read the full story" },   // optional
  images: [
    { file: "2027-02-bake-sale-1.jpg", alt: "Students behind a table of baked goods" },
  ],
});
```

The optional `link` shows as a link at the end of the post's text, for example to a news article about the event. `text` is optional too. Without it, the link reads "Read more on example.com", using the website's name. Links to other websites open in a new tab. You can also link to a page on this site, e.g. `url: "/our-team/"`.

A single photo (no article text):

```ts
addFeedItem({
  type: "image",
  image: { file: "2027-03-equipment.jpg", alt: "Donated hockey gloves and helmets stacked in a hallway" },
  caption: "Equipment drop-off",      // optional
  date: "2027-03-02",                 // optional
});
```

Rules the build checks for you:

- Every image needs **`alt` text** that describes what the image shows, for people using screen readers.
- The `file` must exist in `src/assets/media/` with exactly that name (jpg, jpeg, png, webp, or avif).
- Dates must be real dates written as `YYYY-MM-DD`.
- A news post needs a title, date, summary, and at least one image.
- A `link` must be a full web address starting with `https://` (or `/` for a page on this site).
- Text is shown exactly as typed, so HTML such as `<a href="...">` isn't allowed in titles, summaries, paragraphs or captions. Use `link` instead.

If something is wrong, the build stops with a message naming the `addFeedItem` call to fix. The live site keeps the previous version until it is fixed.

`addFeedItem` only runs when the site is built. Calling it in a browser does nothing. Changes only appear after you commit and push.

### Edit the team

In `src/data/team.ts`, each person is one line. `role`, `bio`, and `photo` are optional; add them only once they're confirmed. Add a photo only with the person's consent.

```ts
{ name: "William Li", role: "Co-Founder", bio: "One or two sentences.", photo: { file: "william-li.jpg", alt: "Headshot of William Li" } },
```

### Edit on github.com (no software needed)

You can make every change above in the browser:

- Open the file on GitHub and click the pencil icon to edit.
- Upload images with **Add file → Upload files** inside `src/assets/media/`.
- Commit to `main`, then watch the **Actions** tab. A green check means it's live; a red cross means the build found a problem, and clicking it shows the message.

---

## Working locally (optional)

Requires **Node.js 22.23.4 or newer** (Node 24 LTS recommended; see `.node-version`).

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (first time only) |
| `npm run dev` | Preview at http://localhost:4321/ with live reload |
| `npm run build` | Type-check and build the site into `dist/` (the same as the deploy does) |
| `npm run preview` | Serve the built `dist/` folder locally |

If your system Node is older and you use [fnm](https://github.com/Schniz/fnm), run `fnm use` in this folder first. It reads `.node-version`.
