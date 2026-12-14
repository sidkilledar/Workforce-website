import { describe, expect, it } from "vitest";
import {
  ctaNav,
  navAnchors,
  secondaryCtaNav,
  footerContent,
  integrationCopy,
  siteConfig,
  footerNav,
} from "./site-config";
import { strawIndustries } from "./straw-content";

describe("redesign content integrity", () => {
  it("names customers only in the evidence records, with no invented results", () => {
    const names = strawIndustries.map((i) => i.proof?.customer);
    expect(names).toEqual(["Mylapore", "Olive & Vine", "UC Davis Rec Sports"]);
    // Site-wide config and footer carry no customer names.
    const source = JSON.stringify([siteConfig, footerContent]);
    for (const name of ["Olive & Vine", "Mylapore", "Rec Sports"]) {
      expect(source).not.toContain(name);
    }
    // Mylapore is listed as a customer only: no metric attached.
    const mylapore = strawIndustries.find((i) => i.slug === "restaurants")!.proof!;
    expect(`${mylapore.headline} ${mylapore.description}`).not.toMatch(/\d/);
  });
  it("describes integrations without limiting them to POS or HR", () => {
    expect(integrationCopy).toBe(
      "Use Straw's built-in tools, connect the systems you already use, or combine both. We assess compatibility and any custom requirements during setup.",
    );
  });
  it("keeps catering messaging behind approval", () => {
    const catering = strawIndustries.find((i) => i.slug === "catering")!;
    const change = catering.workflows.find((w) => w.title === "Plan changes")!;
    expect(change.description).toContain("for approval, then messages");
  });
  it("brands the public site as Straw", () => {
    expect(siteConfig.name).toBe("Straw");
    expect(siteConfig.description).not.toContain("WorkforceOS");
  });
  it("positions Straw as an assistant manager for the whole operation", () => {
    expect(siteConfig.tagline).toContain("AI assistant manager");
    expect(siteConfig.description).toContain("staffing, communication, inventory, forecasting");
  });
  it("uses the production site URL and Gmail contact", () => {
    expect(siteConfig.url).toBe("https://strawapp.vercel.app");
    expect(siteConfig.email).toBe("strawapp.ai@gmail.com");
    expect(JSON.stringify(siteConfig)).not.toContain("workforceos.com");
  });
  it("keeps navigation and footer destinations consistent", () => {
    expect(navAnchors).toEqual([
      { label: "Industries", href: "#industries" },
      { label: "Product", href: "#product" },
      { label: "Getting started", href: "#getting-started" },
    ]);
    expect(ctaNav).toEqual({
      label: "Request a demo",
      href: "/demo",
    });
    expect(secondaryCtaNav).toEqual({
      label: "See how Straw works",
      href: "/#product",
    });
    expect(footerNav[0].links.map((link) => link.href)).toEqual(
      navAnchors.map((link) => `/${link.href}`),
    );
  });
});
