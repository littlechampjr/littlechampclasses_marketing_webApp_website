export const site = {
  name: "Little Champ Junior",
  brandLine: "Online • IIT Mentors",
  domain: "www.littlechampjunior.com",
  tagline: "The Ultimate Playground for Active Brains",
  description:
    "Live, interactive classes from 1st–8th school readiness, maths, English, Science and hands-on activities led by caring IITians and NITians.",
  playfulLittleChampLogoVersion: 3,
  heroBannerSrc: "/hero-banner.svg",
  /** Home hero circle — full-bleed illustration inside rings. */
  heroCircleImageSrc:
    "/Exploring%20knowledge%20through%20interactive%20learning.png",
  contactEmail: "littlechampclasses@gmail.com",
  /** National 10-digit Indian mobile for counsellor / support (display via `formatIndianMobileDisplay`, dial via `tel:+91…`). */
  counsellorPhoneNational10: "9453503369",
  counsellorModalTitle: "Talk to a counsellor",
  counsellorModalSubtitle:
    "Have doubts? Our support team will be happy to assist you!",
  counsellorSupportImageSrc: "/counsellor-support.webp",
} as const;

/** Support hours, reply times and refund window used on Contact, Terms, Privacy and Refund pages. */
export const legal = {
  lastUpdated: "27 December 2026",
  supportHours: "10 AM to 8 PM, all 7 days",
  replyWithin: "24 hours",
  /** Full refund window for a paid program, counted from the purchase date. */
  refundDays: 7,
  /** Most live classes a child can have attended and still get a full refund. */
  refundMaxClasses: 2,
  refundProcessingDays: "5–7 working days",
} as const;

export type NavItem = { label: string; href: string };

/** Footer & nav items that open the in-app book-demo flow instead of navigating. */
export type FooterOrActionLink = NavItem | { label: string; openBookDemo: true };

/** Programs shown in the header "Courses" menu and the footer. */
export type ProgramNavItem = NavItem & { blurb: string; icon: string; tone: string };

export const programNav: ProgramNavItem[] = [
  {
    label: "School Curriculum",
    href: "/programs/after-school",
    blurb: "Maths, Science, English & SST with your school syllabus",
    icon: "🏫",
    tone: "bg-orange-50 text-orange-600",
  },
  {
    label: "Learn English",
    href: "/programs/english",
    blurb: "Phonics, reading and confident speaking",
    icon: "🗣️",
    tone: "bg-sky-50 text-sky-600",
  },
  {
    label: "Learn Maths",
    href: "/programs/maths",
    blurb: "Mental maths, patterns and problem solving",
    icon: "➗",
    tone: "bg-emerald-50 text-emerald-600",
  },
];

export const classBands: { label: string; hint: string; href: string }[] = [
  { label: "Class 1–3", hint: "Strong foundations", href: "/#programs" },
  { label: "Class 4–5", hint: "Building basics", href: "/#programs" },
  { label: "Class 6–8", hint: "Concepts & confidence", href: "/#programs" },
];

/** Primary links (the Courses menu is separate). Used by the sitemap too. */
export const mainNav: NavItem[] = [
  ...programNav.map(({ label, href }) => ({ label, href })),
  { label: "Fun Zone", href: "/fun-zone" },
  { label: "Contact", href: "/contact" },
];

/** The signed-in learner's own pages (header account menu and mobile menu). */
export const accountNav: (NavItem & { icon: string })[] = [
  { label: "My classes", href: "/dashboard", icon: "🎒" },
  { label: "My programs", href: "/my-programs", icon: "📚" },
  { label: "Class videos", href: "/class-videos", icon: "🎬" },
  { label: "Report card", href: "/report-card", icon: "📊" },
  { label: "Fun Zone", href: "/fun-zone", icon: "🚀" },
  { label: "Practice tests", href: "/tests", icon: "📝" },
  { label: "Doubts & PTM", href: "/doubts", icon: "🙋" },
];

export const footerNav: { title: string; links: FooterOrActionLink[] }[] = [
  {
    title: "Programs",
    links: [
      { label: "School Curriculum", href: "/programs/after-school" },
      { label: "Learn English", href: "/programs/english" },
      { label: "Learn Maths", href: "/programs/maths" },
      // { label: "Activity Kits", href: "/programs/activity-kits" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Book a demo class", openBookDemo: true },
      { label: "Fun Zone", href: "/fun-zone" },
      { label: "Practice tests", href: "/tests" },
      { label: "Report card", href: "/report-card" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Contact us", href: "/contact" },
      { label: "Share Feedback", href: "/feedback" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of use", href: "/policies/terms" },
      { label: "Privacy policy", href: "/policies/privacy" },
      { label: "Refund policy", href: "/policies/refund" },
      { label: "Delete account", href: "/delete-account" },
    ],
  },
];
