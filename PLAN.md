# PuckItForward Website: Implementation Plan

## Context

A PuckItForward chapter has been started at St. Aloysius Gonzaga and will run fundraisers. It needs a professional, mostly static website that a student can edit directly in source code. There will be no CMS, dashboard, login, or in-site editing. Content changes happen by editing files, committing, and redeploying. This plan is the handoff for a coding agent.

**Status: approved by the user on 2026-12-01.** Start at §10 step 1 (upgrade Node). Keep the proposal PDF and any personal data out of the repo (§3, §7).

**User-decided requirements**
- Separate routes for **About Us**, **Media/News**, and **Our Team**. **About Us is the root URL (`/`)**, and there is no separate Home page.
- **The nav bar is identical on every page and shows which page the user is on.**
- The team is **Kevin Ying, William Li, and Jacob Perri**. Aryan Moorthy is not listed.
- The name "Hockey4Youth" never appears in visible copy. Its logo appears in the footer only.
- The Media/News feed starts empty. A single `addFeedItem(...)` helper adds either **news posts** or **image-only items**.
- Colours: blue `#008bce` plus dark grey, with orange `#f5812e` used sparingly on buttons.
- Hosting is free, on a host-provided subdomain.

**Decisions made during planning (2026-12-01)**
- **Root = About Us.**
- **Email `puckitforward@gmail.com` appears on Our Team and in the footer**, phrased as "contact us" with no named person or title.
- **About copy may use the proposal's mission, focus areas, and Gonzaga chapter description only.**
- **Host on a new free GitHub organization at `https://puckitforward.github.io/`**, from a public repo.

---

## 1. Workspace state (inspected read-only, 2026-12-01)

| Item | Finding |
|---|---|
| `C:\Users\chees\PuckItForward` | **Empty**: no files, not a git repo. Greenfield. |
| Tooling | Node **v22.15.1**, npm 11.6.2, git 2.43.0. No `gh` CLI, no pnpm. |
| **Node version gap** | Astro's install docs (checked today; the current major is v7) require **Node ≥ 22.23.4**, even-numbered majors only. The local Node is too old. **Install Node 24 LTS before scaffolding.** Astro's GitHub Action also defaults to Node 24. |
| `puckitforward logo.JPEG` | 500×500 JPEG on a **pure white (#FFFFFF)** background. Blue circle with crossed sticks and puck, arched "Puck It Forward" wordmark, "SINCE 2024". Below ~80px the arched text and "SINCE 2024" become illegible. |
| `Partner logo.JPG` | 800×751 JPEG on pure white. Shield with "H4Y", "HOCKEY 4 YOUTH™" text, navy and orange. The name is part of the image itself. |
| `Footer inspo.jpeg` | A social-post screenshot. The useful part is the **horizontal row of evenly spaced logos on a light band, separated from content above by a thin dark rule**. Ignore the other organizations' logos and the Facebook UI ("View insights", "Boost post"). |
| Proposal PDF | Draft reference only; see §7 for what may be published. |

---

## 2. Stack recommendation

**Astro (current major) + TypeScript (strict) + plain CSS with custom-property tokens, output as static HTML.**

- The site is informational: three pages plus a feed. Astro outputs static HTML with **zero client JavaScript by default**, which makes it fast, cheap to host, and easy to secure.
- `.astro` components take typed `Props`, so cards, layouts, and the feed are reusable without React. No UI framework is needed.
- The content lives in typed TypeScript modules. Mistakes such as a missing `alt` or a wrong `type` fail `astro check`/build before anything deploys.
- `astro:assets` (`<Picture>`) optimizes feed photos at build time: responsive AVIF/WebP, intrinsic width and height so the layout doesn't shift, lazy loading, and mandatory `alt`.
- There is no database, API, SSR adapter, or client-side framework. Nothing in the requirements needs one.

Dependencies (keep the list minimal): `astro`, `typescript`, `@astrojs/check`, `@astrojs/sitemap`, and self-hosted fonts via Fontsource (§5).

---

## 3. Routes, structure, content model

### Route map

| Route | File | Purpose |
|---|---|---|
| `/` | `src/pages/index.astro` | **About Us** (landing page). See "About Us content" below. |
| `/media-news/` | `src/pages/media-news.astro` | Full feed, with an empty state until items exist. |
| `/our-team/` | `src/pages/our-team.astro` | The three team cards, plus a "Get in touch" block (`id="contact"`) with the org email. |
| `/about/` | `redirects` in `astro.config.mjs` | `{ "/about": "/" }` generates a static redirect page, so a typed or shared `/about` link still works. |
| 404 | `src/pages/404.astro` | Branded not-found page; GitHub Pages serves `404.html` automatically. |

### Navigation (one component, every page)

- **Placement:** `Header.astro` is rendered once inside `SiteLayout.astro`, so every page, including 404, gets the same nav.
- **Items:** these come from `data/site.ts` and appear in this order: **About Us** (`/`), **Media/News** (`/media-news/`), **Our Team** (`/our-team/`). The logo also links to `/`.
- **Current page:** the matching item gets `aria-current="page"` plus a visible indicator that doesn't rely on colour alone: a 3px `--blue-500` underline bar and weight 600. Matching compares `Astro.url.pathname` against the item's href, with base and trailing slash normalized. The 404 page marks no item.
- **Order:** The nav and footer links share the same array, so they never drift apart.

### File structure

```
astro.config.mjs            site: "https://puckitforward.github.io", no base, redirects, sitemap
tsconfig.json               extends astro/tsconfigs/strict
package.json                "build": "astro check && astro build"
.github/workflows/deploy.yml
public/
  favicon.png, apple-touch-icon.png   (derived from the logo's circle mark)
  robots.txt
src/
  assets/
    brand/puckitforward-logo.jpg      (copied from Downloads, web-safe name)
    brand/puckitforward-mark.png      (derived crop: circle + sticks only, for header/favicon)
    brand/partner-logo.jpg            (copied; footer only)
    media/.gitkeep                    (future feed images go here)
  styles/global.css                   tokens, reset, base typography, utilities
  layouts/SiteLayout.astro            <html lang="en-CA">, <head> title/description/OG/canonical, skip link, Header, <main>, Footer
  components/
    Header.astro  Footer.astro  Button.astro  PageIntro.astro
    Feed.astro  NewsCard.astro  MediaImage.astro  TeamMember.astro
  data/
    site.ts       org name, nav items, contactEmail, per-page meta descriptions, focus areas
    team.ts       team array
    feed.ts       ← THE file editors touch to add news/images (addFeedItem calls)
  lib/
    feed.ts       types, createFeed() factory, validation, ordering
    media.ts      import.meta.glob resolver for src/assets/media/*
    url.ts        withBase(path) using import.meta.env.BASE_URL (future-proofs a base path/custom domain)
    date.ts       formatDate("YYYY-MM-DD") → "February 14, 2027" (en-CA, timeZone UTC)
  pages/ index.astro (About Us)  media-news.astro  our-team.astro  404.astro
README.md         includes a short "How to edit content" section (team, pages, feed, images, deploy)
```

**Editing model:** structured, repeated content (nav, team, feed, focus areas, email) lives in `src/data/*.ts`. One-off page prose lives directly in each page file, inside clearly commented sections.

**Do not commit** the proposal PDF, `Footer inspo.jpeg`, or any personal email addresses. The repo is public (§6).

### About Us content (`/`), limited to the approved sources

The approved sources are the proposal's mission paragraph, its "We will focus on" list, and its chapter paragraph. The agent edits them for the web and the user reviews the wording in preview before the first deploy.

- **Intro band:**
  - Full logo lockup, `h1` "About Us", and a mission lead. The lead is based on the mission paragraph: student-led, making hockey more accessible for youth regardless of financial circumstances, through equipment donations, fundraising, and community partnerships.
  - **Drop the word "nonprofit".**
  - Buttons: one **orange primary** "Get in touch" → `/our-team/#contact`, and one secondary (blue outline) "Media/News" → `/media-news/`.
- **"What we focus on":** three cards (Fundraising · Community outreach · Student leadership), each with a one-line description from the proposal list. They are stored as an array in `data/site.ts`.
- **"Our chapter at St. Aloysius Gonzaga":** a short paragraph saying a student executive team runs the chapter and organizes fundraisers and events.
  - Leave out the student-council, timing, approval, and proceeds-transfer details. Those count as logistics.
- **Excluded:**
  - Impact numbers ($120,000+, the NWT league), partner names, and the media story.
  - Any partner mention in text.
  - Personal contacts.

### Team data (`src/data/team.ts`)

```ts
export interface TeamMember {
  name: string;
  role?: string;                        // omit until titles are confirmed
  bio?: string;                         // omit until supplied
  photo?: { file: string; alt: string } // file in src/assets/media/ (or assets/team/)
}
export const team: TeamMember[] = [
  { name: "Kevin Ying" },
  { name: "William Li" },
  { name: "Jacob Perri" },
];
```

- **Card content:** `TeamMember.astro` renders the name (heading) and, only when present, the role, bio, and photo. With no photo it shows a blue initials monogram, decorative and `aria-hidden`.
- **Layout:** cards sit in a responsive grid: 3 across on desktop, 1 across on mobile.
- **Contact block:** below the cards is **"Get in touch"** (`id="contact"`). The text adapts the user's supplied wording: *"If you would like to partner with us or would like more information about our organization, please contact us at **puckitforward@gmail.com**."* The email is a `mailto:` link, and no person or title is named.

---

## 4. Media feed: one `addFeedItem` helper, two item types

### Types (`src/lib/feed.ts`)

```ts
export interface FeedImageInput {
  file: string;   // filename inside src/assets/media/, e.g. "2027-02-bake-sale-1.jpg"
  alt: string;    // required, non-empty, describes the image
}

export interface NewsPostInput {
  type: "news";
  title: string;
  date: string;                                   // "YYYY-MM-DD"
  summary: string;                                // lead text, always shown
  body?: string[];                                // optional extra paragraphs
  images: [FeedImageInput, ...FeedImageInput[]];  // one or more
}

export interface ImageItemInput {
  type: "image";
  image: FeedImageInput;
  caption?: string;
  date?: string;                                  // optional "YYYY-MM-DD"
}

export type FeedItemInput = NewsPostInput | ImageItemInput;   // discriminated on `type`
```

The normalized output types (`NewsPost`, `ImageItem`, `FeedItem`) add a stable `id` (for `#anchor` links) and resolved `ImageMetadata` for each image.

### Helper and store

- `lib/feed.ts` exports `createFeed()`, which returns `{ addFeedItem, getFeed }`.
- `data/feed.ts` calls `export const { addFeedItem, getFeed } = createFeed();`, followed by the editor's `addFeedItem(...)` calls. The store must live in the same module as the calls. This keeps the Astro dev server's hot reload from duplicating items when the file is re-run.
- **Validation at build time** (a failure throws, so the build fails with a message naming the item):
  - `type` is `"news"` or `"image"`.
  - News posts have a non-empty `title` and `summary`, a valid `date`, and at least 1 image.
  - Every image has a non-empty `alt`, and its `file` exists in `src/assets/media/` with an allowed extension (jpg, jpeg, png, webp, avif). Files resolve through `lib/media.ts` using Astro's documented `import.meta.glob<{ default: ImageMetadata }>("/src/assets/media/*.{jpg,jpeg,png,webp,avif}")` pattern.
  - Any `date` given is a real calendar date.
- **Ordering:** the most recently *added* call shows first. Editors add new items at the bottom of `data/feed.ts`. Dates are for display only, and undated image items need no special case. A comment at the top of the file documents this.
- **Starts empty.** `data/feed.ts` ships with zero calls and one commented-out example of each type. No fabricated content.
- **Persistence:** `addFeedItem` runs only during the build. Calling it in a browser does nothing. Every addition is a source edit followed by a commit, push, and automatic redeploy. The README states this plainly.

### Example (as it will appear, commented, in `data/feed.ts`)

```ts
addFeedItem({
  type: "news",
  title: "Bake sale raises funds for youth hockey",
  date: "2027-02-14",
  summary: "Thanks to everyone who came out ...",
  body: ["Optional second paragraph ..."],
  images: [
    { file: "2027-02-bake-sale-1.jpg", alt: "Students behind a table of baked goods in the school atrium" },
  ],
});

addFeedItem({
  type: "image",
  image: { file: "2027-03-equipment.jpg", alt: "Bags of donated hockey gloves and helmets stacked in a hallway" },
  caption: "Equipment drop-off",   // optional
  date: "2027-03-02",              // optional
});
```

This changes the brief's example on purpose. Images are referenced by **filename in `src/assets/media/`**, not a `/images/...` path in `public/`. The reasons: Astro optimizes them, typos fail the build instead of producing a broken image, and URL paths are handled automatically.

### Rendering (props-driven components)

- **`Feed.astro`**: props `{ items: FeedItem[]; headingLevel?: 2 | 3; emptyMessage?: string }`.
  - Renders a `<ul role="list">` and switches on `item.type`, sending `"news"` to `<NewsCard post={item} />` and `"image"` to `<MediaImage item={item} />`.
  - Empty state: a heading **"No updates yet"**, then "News and photos from our fundraisers and events will appear here."
  - Layout: CSS grid where news cards span the full row and image items fill a 2–3 column grid on wide screens. Everything stacks in one column on mobile.
- **`NewsCard.astro`**: renders `<article id>` with a title heading (level set by prop), `<time datetime>`, summary, and body paragraphs.
  - Images: 1 image is shown as a full-width `<figure>`. 2 or more images form a small responsive gallery.
  - Each image is an `<Picture formats={["avif","webp"]}>` with `widths`/`sizes` and lazy loading.
- **`MediaImage.astro`**: renders a `<figure>` with `<Picture>`. A `<figcaption>` (caption · date) appears only when at least one of them exists.
- **Alt text rules** (enforced and documented):
  - Alt is required on every feed and team image.
  - It describes what is shown and does not repeat the caption.
  - Brand logos use `"PuckItForward logo"`.
  - Purely decorative graphics use `alt=""`.

---

## 5. Visual system

### Colour tokens (in `global.css` as CSS custom properties)

| Token | Value | Use |
|---|---|---|
| `--blue-500` | `#008bce` | Brand blue: large headings and accents, borders, monograms, focus ring, active-nav underline. |
| `--blue-700` | `#0077B3` *(derived)* | Body-size links, secondary/blue button (white text). |
| `--blue-800` | `#006DA4` *(derived)* | Hover and active states. |
| `--charcoal` | `#343A40` *(design choice: user specified "dark grey", no hex)* | Body text, footer bar background. |
| `--ink` | `#212529` *(derived)* | Text on orange buttons. |
| `--orange` | `#f5812e` | **Primary CTA buttons only** (plus at most a small accent). Never large fills. |
| `--surface` | `#FFFFFF` / `--surface-alt: #F5F7F9` | Page background / alternating section bands. |
| `--border` | `#DEE2E6` | Card and rule borders. |
| `--blue-on-dark` | `#8FD3F5` *(derived)* | Accent text and links on the charcoal footer. |

**Contrast findings that drive these tokens** (approximate WCAG ratios; the coding agent re-verifies with a checker):
- `#008bce` on white is about **3.8:1**. It passes for large text and UI components but **fails for body-size text**, so body links and small text use `#0077B3` (about 4.9:1).
- White text on `#008bce` is also about 3.8:1, so blue buttons use the `#0077B3` background (white text about 4.9:1).
- **White on `#f5812e` is about 2.6:1, which fails.** `#343A40` on orange is about 4.4:1, just under AA. Orange buttons therefore use `--ink #212529` text (about 5.9:1).
- `#343A40` on white is about 11.5:1 (body text). White on `#343A40` is about 11.5:1 (footer). `#8FD3F5` on `#343A40` is about 7:1.

### Typography and layout

- **Headings:** *Barlow Semi Condensed* 600–700, which feels athletic but stays professional. **Body:** *Inter* (variable). Both are OFL-licensed and self-hosted via `@fontsource`, so there are no third-party font requests. A system-stack fallback is included. Font choice is a design suggestion and can be swapped via tokens.
- **Sizes:** body 17px with line height 1.6. The fluid `clamp()` scale runs from h1 at about 36–56px down to h3. Text is capped at about 68ch line length. The content container is max 1120px. Spacing follows an 8px scale.
- **Look:** cards with a 1px border, 8px radius, and a very soft shadow. Flat colour with no gradients and no decorative orange. Section rhythm alternates white and `--surface-alt` bands.
- **Header:**
  - White background with a thin bottom border.
  - Left side: the cropped circle mark (about 44px) plus the live-text wordmark "PuckItForward" in charcoal, linking to `/`. Right side: the nav, with the current-page indicator described in §3.
  - **No hamburger and no JS.** At narrow widths the three short links wrap to a centred row under the logo.
  - The full arched-wordmark logo appears large only in the About Us intro band.
- **Buttons (`Button.astro`):** `variant="primary"` is orange with ink text. `variant="secondary"` is a blue outline or `#0077B3` fill with white text. Both get a visible `:focus-visible` ring and a min 44px height.

### Footer (layout modelled on `Footer inspo.jpeg`)

1. A thin **charcoal rule** (2px) separates the page content from the footer, echoing the dark line in the inspiration.
2. A **logo band on pure white**, required because both JPEGs have #FFFFFF backgrounds and would show as boxes on a tinted band. It holds two logos, centred and evenly spaced like the inspiration row: the **PuckItForward logo** and the **partner logo**. Each is about 96–112px tall, scaled down on mobile, side by side, wrapping if needed.
   - **No visible caption, heading, or link text names the partner.** The image is not linked unless the user later asks.
   - The partner image's alt text is `"Hockey 4 Youth logo"`. This is truthful and non-visible, but screen readers will announce it; see Assumptions A4.
3. A **charcoal bar** with the same three nav links (white text), the **contact email** (`mailto:`, `--blue-on-dark`), and `© {build year} PuckItForward`.

### Accessibility checklist

- Skip-to-content link, plus `header`/`nav`/`main`/`footer` landmarks.
- One `h1` per page with a logical heading order.
- Visible focus styles. Underlined links in body text. `prefers-reduced-motion` respected (there is no motion planned anyway).
- `lang="en-CA"`. Required alt text. Images carry intrinsic dimensions. Tap targets ≥ 44px.
- No analytics or cookies, so no consent banner is needed.

---

## 6. Hosting and deployment

### Decision: GitHub Pages from a new free GitHub organization, at `https://puckitforward.github.io/`

Verified against current docs today:
- On **GitHub Free (personal accounts and free organizations), Pages publishes only from public repositories.** The published site is public either way.
- **Repo:** the organization site repo must be named **`puckitforward.github.io`**. A user or organization site is served at the root, so Astro's config is `site: "https://puckitforward.github.io"` with **no `base`**.
- Limits:
  - Published site max **1 GB**.
  - Soft bandwidth **100 GB/month**.
  - Deployments time out after **10 minutes**.
  - The 10-builds-per-hour soft limit **doesn't apply** to custom Actions workflows.
- Pages "is not intended for… e-commerce" or sites *primarily* facilitating commercial transactions. An informational site that takes no payments is fine. **Don't add on-site payment or donation processing.**
- Setup: in the repo, go to **Settings → Pages → Source → "GitHub Actions"** and add Astro's `deploy.yml`. Copy it from the Astro GitHub deploy guide at build time; today it uses `actions/checkout@v7`, `withastro/action@v6`, and `actions/deploy-pages@v5`, with permissions `contents: read`, `pages: write`, `id-token: write`, triggered on push to `main` plus `workflow_dispatch`. Commit `package-lock.json`, because the action detects npm from it.
- **Ownership:** add **at least 2 organization owners**, so access survives a graduation or handover.
- **If `puckitforward` is taken:** use a close variant (e.g. `puckitforwardorg`, giving `puckitforwardorg.github.io`). Only the `site` value changes. `withBase()` also keeps a later move to a project path or a custom domain config-only.
- **Later custom domain:** buy one (not free), add `public/CNAME`, and set `site`.

### Vercel: not recommended for this organization

Vercel's terms (updated Oct 19, 2026) limit Hobby to "**personal or non-commercial use**". I found no nonprofit, school, or organization carve-out. Hobby lacks team collaboration, so only one person's account could manage the site. Vercel may also disable Hobby deployments at its discretion. A club site that promotes fundraisers sits in a grey zone, and Pro costs $20 per developer seat per month.

### Editing and deploy flow

1. Edit `src/...`. For a feed item, drop the image in `src/assets/media/` and add an `addFeedItem` call. This can be done locally, or entirely on github.com using "Add file → Upload files" plus the web editor.
2. Locally: `npm run dev` to preview, then `npm run build` (runs `astro check` and the build).
3. Commit and push to `main`. The Actions workflow builds and deploys in about 1–2 minutes.
4. If validation fails, the workflow fails and the **live site stays on the previous version**. Check the repo's Actions tab.

---

## 7. Content rules for the coding agent

- **Never in visible copy:** "Hockey4Youth", "Hockey 4 Youth", or "H4Y". This includes page titles, meta descriptions, and OG text. The only exception is the partner logo image and its alt text.
- **Never publish:**
  - Personal emails from the PDF, Aryan Moorthy, and the proceeds-transfer or fundraising-logistics section.
  - Unconfirmed impact claims: the $120,000+ figure, the NWT league, the partner list, and the Mississauga News story.
  - "Nonprofit" or "charity" wording unless registered status is confirmed.
- **Never invent:** team titles, bios, headshots, feed items, statistics, testimonials, or event dates.
- **Approved for use:**
  - The org name and logo, the three team names, the org email (Our Team and footer), nav labels, and the empty-state copy.
  - The About content limited to the mission, focus areas, and chapter description (§3).
- Discrepancies in the PDF to raise with the user, not silently "fix", if those items are ever published:
  - William's title: "Founder" (PDF) vs "Co-Founder" (user text).
  - "Vic Johnson" (PDF) vs "Vic Johnston Community Centre" (inspiration image).
  - "Bechoko" (PDF); the community's official spelling is Behchokǫ̀.

---

## 8. Assumptions and risks

**Assumptions**
- A1. Canadian English (`en-CA`, "centre").
- A2. Team cards show **names only**, in the order Kevin Ying, William Li, Jacob Perri.
- A3. The header uses a **cropped circle mark derived from the supplied JPEG** plus a live-text wordmark, because the full logo is illegible at header size. Ask for an SVG or transparent PNG master if one exists.
- A4. The partner logo's alt text names the organization. It is non-visible, and truthful alt text is required. If the user wants it unnamed even for screen readers, the fallback is `alt="Partner logo"`.
- A5. News posts require at least 1 image, as specified. This is easy to relax later.
- A6. Full posts render inline on Media/News. There are no per-post pages; ids allow `#anchor` links, and per-post routes can be added later.

**Risks**
- **Public repo.** Everything committed, *including git history*, is public. Keep the PDF, inspiration image, and personal data out from the first commit.
- **Node too old locally** (v22.15.1 is below Astro's minimum 22.23.4). Upgrade first.
- **Partner logo permission.** It carries a ™. Confirm the partner organization approves its logo appearing on the site.
- **School name and student photos.** Check St. Aloysius Gonzaga's policy on clubs using the school name. Get photo consent, likely for minors, before posting people in the feed.
  - Optimized `<Picture>` outputs drop EXIF metadata. Don't link to raw originals, which could leak GPS data.
- **Logo quality.** The 500px JPEGs are adequate but not crisp on high-DPI screens at large sizes. A vector or high-res master would help.
- **GitHub org name** may be taken. The fallback variant is in §6.
- **Email on a public page** will attract some spam. This is acceptable for a Gmail address with filtering.

---

## 9. Remaining items (non-blocking; gather later)

- Team titles (William: "Founder" vs "Co-Founder"; Kevin and Jacob: unknown), bios, and headshots with consent.
- An SVG or transparent PNG logo master.
- An optional footer tagline (the inspiration image has one; none supplied).
- Confirmation that the partner organization approves its logo use, and that the school is fine with its name appearing.

---

## 10. Build sequence for the coding agent (after approval)

1. **Prereqs.** Install Node 24 LTS and confirm `node -v` ≥ 22.23.4.
2. **Scaffold** in `C:\Users\chees\PuckItForward`. Run `npm create astro@latest . -- --template minimal`, choosing TypeScript strict. Then `git init`, and add a `.gitignore` covering `node_modules`, `dist`, and `.astro`.
3. **Install dependencies.** Add `@astrojs/check`, `typescript`, `@astrojs/sitemap`, and the Fontsource packages. Set `"build": "astro check && astro build"`.
4. **Copy assets** with web-safe names into `src/assets/brand/`.
   - Derive `puckitforward-mark.png` (circle crop) and the favicons. Keep the original files untouched in Downloads.
   - **Do not copy** the PDF or `Footer inspo.jpeg` into the repo.
5. **Styles.** Write `global.css` with the tokens, reset, typography, and utilities.
6. **Shell.** Build `SiteLayout`, `Header` (shared nav with `aria-current`), `Footer`, `Button`, and `PageIntro`, plus `lib/url.ts`.
7. **Data and library code.** Write `lib/media.ts`, `lib/date.ts`, `lib/feed.ts`, `data/site.ts`, `data/team.ts`, and `data/feed.ts` (empty, with commented examples).
8. **Feed and team components.** Build `Feed`, `NewsCard`, `MediaImage`, and `TeamMember`.
9. **Pages.** Build `index` (About Us), `media-news`, `our-team` (with `#contact`), and `404`, using only approved copy.
10. **Config.** Set `astro.config.mjs` (`site: "https://puckitforward.github.io"`, `redirects: { "/about": "/" }`, sitemap) and add `.github/workflows/deploy.yml` from Astro's guide.
11. **README.** Write "How to edit content": add a feed item, edit the team, edit page text, preview, deploy, and read a failed build.
12. **Hand off for account steps.** The user creates the GitHub org and the `puckitforward.github.io` public repo, pushes, and sets Pages Source to GitHub Actions. Account creation stays with the user.

---

## 11. Verification

- `npm run build` passes with zero `astro check` errors. `npm run preview` serves `/`, `/media-news/`, and `/our-team/`. `/about` redirects to `/`, and an unknown path renders the 404 page.
- **Nav:** on each page the same three links appear in the same order. Exactly one has `aria-current="page"` and the visible underline. On 404 none does. The logo returns to `/`.
- **Empty state:** Media/News shows "No updates yet".
- **Feed test (local only, never committed):**
  - Temporarily add one news post with 2 images and one image-only item with no caption or date, using a throwaway image.
  - Confirm the rendering, ordering, gallery, `<time>` output, and `#anchor` ids.
  - Then remove the items and the image.
- **Validation tests:** each of these must fail the build with a clear message:
  - An empty `alt`.
  - A missing file.
  - A bad date `"2027-02-30"`.
  - A news post with `images: []` (fails at type check).
- **Contact:** the Our Team `#contact` block and the footer both show a working `mailto:puckitforward@gmail.com`. The About "Get in touch" button lands on `#contact`.
- **Responsive check:** 375px, 768px, and 1280px widths. The nav wraps cleanly without JS, the footer logos scale or wrap, and nothing scrolls horizontally.
- **Accessibility:** Lighthouse/axe accessibility ≥ 95. Keyboard-only navigation with a visible focus ring. Spot-check contrast of the button and link tokens.
- **Copy audit:** `grep -ri "hockey4youth\|hockey 4 youth\|h4y"` over `src/` and `dist/` returns only the alt attribute. There are no personal emails, no "Aryan", no "nonprofit", and no impact figures.
- **After the first deploy:** the Actions run is green, the live URL serves all routes and the 404 page, and the pages pass a mobile check.
