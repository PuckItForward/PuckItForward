/**
 * SITE-WIDE SETTINGS
 * Edit the organization name, contact email, navigation, and the About Us sections here.
 */

export const site = {
  name: "PuckItForward",
  /** Default description used by search engines and link previews. */
  description:
    "PuckItForward is a student-led initiative working to make hockey more accessible for young people.",
  /** Shown on the Our Team page and in the footer. Set to null to hide it everywhere. */
  contactEmail: "puckitforward@gmail.com" as string | null,
};

export interface AboutSection {
  /** Heading on the About Us page, also used as the link text in the About Us dropdown. */
  title: string;
  /** Anchor for the section: the dropdown links to /about/#id. Lowercase letters and hyphens only. */
  id: string;
}

/**
 * The sections of the About Us page, in display order. The About Us dropdown in the
 * header is built from this list. Each section's content is written in src/pages/about.astro.
 */
export const aboutSections: AboutSection[] = [
  { title: "Who We Are", id: "who-we-are" },
  { title: "Our Story", id: "our-story" },
  { title: "How We Work", id: "how-we-work" },
  { title: "Our Impact", id: "our-impact" },
  { title: "Partnerships", id: "partnerships" },
];

export interface NavItem {
  label: string;
  /** Path inside the site, starting with "/". Base paths are added automatically. */
  href: string;
  /** Optional links shown in a dropdown under this item in the header (not in the footer). */
  children?: NavItem[];
}

/** Main navigation, in display order. The footer uses the same list, without the dropdown links. */
export const nav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About Us",
    href: "/about/",
    children: aboutSections.map((section) => ({
      label: section.title,
      href: `/about/#${section.id}`,
    })),
  },
  { label: "Media/News", href: "/media-news/" },
  { label: "Our Team", href: "/our-team/" },
  { label: "Contact Us", href: "/contact/" },
];
