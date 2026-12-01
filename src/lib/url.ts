/**
 * URL helpers that keep internal links working whether the site is served from
 * the domain root ("/") or from a sub-path such as "/PuckItForward/".
 * The base path comes from `base` in astro.config.mjs.
 */

const RAW_BASE = import.meta.env.BASE_URL;
const BASE = RAW_BASE.endsWith("/") ? RAW_BASE : `${RAW_BASE}/`;

/** True for links that should not be prefixed (external, mailto, in-page anchors). */
function isExternal(path: string): boolean {
  return /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path);
}

/**
 * Prefix an internal path with the site's base path.
 * withBase("/our-team/") → "/PuckItForward/our-team/" (or "/our-team/" at the root).
 */
export function withBase(path: string): string {
  if (isExternal(path)) return path;
  return BASE + path.replace(/^\/+/, "");
}

/** Normalize a pathname for comparison: no base, leading and trailing slash. */
function normalizePath(pathname: string): string {
  let path = pathname.split(/[?#]/)[0] ?? "/";
  const baseNoSlash = BASE.slice(0, -1);
  if (baseNoSlash && (path === baseNoSlash || path.startsWith(BASE))) {
    path = path.slice(baseNoSlash.length);
  }
  if (!path.startsWith("/")) path = `/${path}`;
  path = path.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
  if (!path.endsWith("/")) path = `${path}/`;
  return path.toLowerCase();
}

/** True when `currentPathname` (Astro.url.pathname) is the page that `href` points to. */
export function isCurrentPath(currentPathname: string, href: string): boolean {
  return normalizePath(currentPathname) === normalizePath(href);
}
