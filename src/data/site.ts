/**
 * SITE-WIDE SETTINGS
 * Edit the organization name, contact email, navigation, and the About Us focus areas here.
 */

export const site = {
  name: "PuckItForward",
  /** Default description used by search engines and link previews. */
  description:
    "PuckItForward is a student-led initiative working to make hockey more accessible for young people.",
  /** Shown on the Our Team page and in the footer. Set to null to hide it everywhere. */
  contactEmail: "puckitforward@gmail.com" as string | null,
};

export interface Chapter {
  /** School or place where the chapter runs. */
  name: string;
  /** People running the chapter, in display order. */
  people: string[];
}

/**
 * The "Our chapters" list on the About Us page, in display order.
 * Add a chapter by adding a line, e.g. { name: "Another School", people: ["First Last"] }.
 * The section is hidden if this list is empty.
 */
export const chapters: Chapter[] = [
  { name: "St. Aloysius Gonzaga", people: ["Aryan Moorthy", "William Li"] },
];

export interface NavItem {
  label: string;
  /** Path inside the site, starting with "/". Base paths are added automatically. */
  href: string;
}

/** Main navigation, in display order. The footer uses the same list. */
export const nav: NavItem[] = [
  { label: "About Us", href: "/" },
  { label: "Media/News", href: "/media-news/" },
  { label: "Our Team", href: "/our-team/" },
];

export interface FocusArea {
  title: string;
  description: string;
}

/** The "What we focus on" cards on the About Us page. */
export const focusAreas: FocusArea[] = [
  {
    title: "Fundraising",
    description:
      "Organizing bake sales, school events, and other initiatives that support youth hockey accessibility.",
  },
  {
    title: "Community outreach",
    description: "Raising awareness about the financial barriers that keep young people out of sport.",
  },
  {
    title: "Student leadership",
    description:
      "Giving students the chance to organize events, manage initiatives, and contribute to their communities.",
  },
];
