const DEFAULT_SITE_URL = "https://strawapp.vercel.app";

function resolveSiteUrl(): string {
  const candidate = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!candidate) return DEFAULT_SITE_URL;
  try {
    return new URL(candidate).toString().replace(/\/$/, "");
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const siteConfig = {
  name: "Straw",
  tagline: "Your AI assistant manager for the whole operation",
  description:
    "Straw helps restaurants, catering teams, and campus departments coordinate staffing, communication, inventory, forecasting, and daily tasks, with operating rules and approvals you control.",
  url: resolveSiteUrl(),
  ogImage: "/opengraph-image",
  email: "strawapp.ai@gmail.com",
} as const;

export type NavLink = {
  label: string;
  href: string;
};

export const sectionIds = {
  product: "product",
  industries: "industries",
  hero: "hero",
  gettingStarted: "getting-started",
  rules: "rules",
  proof: "proof",
  faq: "faq",
  finalCta: "final-cta",
} as const;

export const navAnchors: NavLink[] = [
  { label: "Industries", href: `#${sectionIds.industries}` },
  { label: "Product", href: `#${sectionIds.product}` },
  { label: "Getting started", href: `#${sectionIds.gettingStarted}` },
];

export const ctaCopy = {
  primary: "Request a demo",
  secondary: "See how Straw works",
} as const;

export const aboutNav: NavLink = { label: "About", href: "/about" };

/** Jumps to the contact block in the footer, present on every page. */
export const contactNav: NavLink = { label: "Contact us", href: "#contact" };

export const ctaNav: NavLink = { label: ctaCopy.primary, href: "/demo" };

export const secondaryCtaNav: NavLink = {
  label: ctaCopy.secondary,
  href: `/#${sectionIds.product}`,
};

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Explore",
    links: navAnchors.map((link) => ({ ...link, href: `/${link.href}` })),
  },
];

export const hourlyEmployeeBands = [
  "Fewer than 25",
  "25–100",
  "101–500",
  "500+",
] as const;

export const demoIndustries = [
  { value: "restaurant-groups", label: "Restaurants and cafés" },
  { value: "catering", label: "Catering and events" },
  { value: "campus-sports", label: "Campus departments and recreation" },
  { value: "other", label: "Other" },
] as const;

export const integrationCopy =
  "Use Straw's built-in tools, connect the systems you already use, or combine both. We assess compatibility and any custom requirements during setup.";

/** Mailto link used wherever the site offers email as an alternative to the form. */
export const contactMailto = {
  href: `mailto:${siteConfig.email}`,
  demoHref: `mailto:${siteConfig.email}?subject=${encodeURIComponent("Straw demo request")}`,
} as const;

export const footerContent = {
  descriptor:
    "Your AI assistant manager for restaurants, catering, and campus operations.",
  legalLine: "Built for restaurants, catering, and campus teams.",
  legalLinks: [
    { label: "Privacy", href: "/legal/privacy" },
    { label: "Terms", href: "/legal/terms" },
  ] satisfies NavLink[],
} as const;
