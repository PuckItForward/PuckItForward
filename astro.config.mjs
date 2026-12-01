// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

/**
 * Where the site is published (GitHub Pages).
 *
 * The GitHub repository is "PuckItForward/puckitforward.github.io", the organization's
 * main site, so it is served at the root: https://puckitforward.github.io/ and BASE is "/".
 *
 * If the site ever moves to a sub-path (a repository with any other name is served at
 * https://puckitforward.github.io/<repo-name>/), set BASE to "/<repo-name>". Nothing else
 * needs to change, because every internal link goes through withBase() in src/lib/url.ts.
 * For a custom domain, set SITE to it, keep BASE as "/", and add public/CNAME.
 */
const SITE = "https://puckitforward.github.io";
/** @type {string} */
const BASE = "/";

// Redirect targets are not prefixed with the base path automatically, so add it here.
const HOME = BASE === "/" ? "/" : `${BASE.replace(/\/+$/, "")}/`;

export default defineConfig({
  site: SITE,
  base: BASE,
  // Old or typed links to /about still land on About Us (the home page).
  redirects: {
    "/about": HOME,
  },
  integrations: [sitemap()],
});
