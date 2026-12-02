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

export interface NavItem {
  label: string;
  /** Path inside the site, starting with "/". Base paths are added automatically. */
  href: string;
}

/** Main navigation, in display order. The footer uses the same list. */
export const nav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about/" },
  { label: "Media/News", href: "/media-news/" },
  { label: "Our Team", href: "/our-team/" },
  { label: "Contact Us", href: "/contact/" },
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
