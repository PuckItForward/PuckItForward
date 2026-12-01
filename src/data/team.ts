/**
 * OUR TEAM
 * ========
 * The people shown on the Our Team page, in display order.
 *
 * Optional fields (leave them out until they are confirmed):
 *   role:  a title, e.g. "Co-Founder"
 *   bio:   one or two sentences
 *   photo: { file: "kevin-ying.jpg", alt: "Headshot of Kevin Ying" }
 *          (put the image in src/assets/media/, and only with the person's consent)
 */

export interface TeamMember {
  name: string;
  role?: string;
  bio?: string;
  photo?: { file: string; alt: string };
}

export const team: TeamMember[] = [
  { name: "Kevin Ying" },
  { name: "William Li" },
  { name: "Jacob Perri" },
];
