import Link from "next/link";
import { StrawScene } from "@/components/site/StrawScene";
import { contactMailto, integrationCopy, siteConfig } from "@/lib/site-config";
import type { strawIndustries } from "@/lib/straw-content";
import "@/app/industries/industry.css";

type Industry = (typeof strawIndustries)[number];

export const industrySetupSteps = [
  {
    title: "Meet",
    description: "We learn how your team schedules, communicates, and tracks work.",
  },
  {
    title: "Set up your workspace",
    description: "We set up built-in tools and connect any systems you want to keep.",
  },
  {
    title: "Configure rules",
    description: "You confirm the rules, roles, and approvals Straw should follow.",
  },
  {
    title: "Launch together",
    description: "We walk your managers through it and roll out at your pace.",
  },
] as const;

function BookingLink({ children }: { children: string }) {
  return (
    <Link href="/demo" className="straw-industry__cta">
      {children}
    </Link>
  );
}

export function IndustryPage({
  industry,
  others,
}: {
  industry: Industry;
  others: Industry[];
}) {
  return (
    <div className="straw-industry">
      <section className="straw-industry__hero">
        <div className="straw-industry__container">
          <p className="straw-industry__eyebrow">{industry.name}</p>
          <h1>{industry.headline}</h1>
          <p className="straw-industry__lede">{industry.description}</p>
          <BookingLink>Request a demo</BookingLink>
        </div>
      </section>

      <section className="straw-industry__section" aria-labelledby="workflows">
        <div className="straw-industry__container">
          <h2 id="workflows">How Straw helps</h2>
          <ul className="straw-industry__grid">
            {industry.workflows.map((workflow) => (
              <li key={workflow.title} className="straw-industry__panel">
                <h3>{workflow.title}</h3>
                <p>{workflow.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="straw-industry__section" aria-labelledby="explorer">
        <div className="straw-industry__container">
          <h2 id="explorer">See it work</h2>
          <StrawScene industry={industry.slug} />
          <p className="straw-industry__note">
            Sample data: names and numbers in this example are illustrative.
          </p>
        </div>
      </section>

      {industry.proof ? (
        <section className="straw-industry__section" aria-labelledby="proof">
          <div className="straw-industry__container">
            <figure className="straw-industry__proof">
              <h2 id="proof">{industry.proof.headline}</h2>
              <p>{industry.proof.description}</p>
              {industry.proof.note ? (
                <figcaption>{industry.proof.note}</figcaption>
              ) : null}
            </figure>
          </div>
        </section>
      ) : null}

      <section className="straw-industry__section" aria-labelledby="setup">
        <div className="straw-industry__container">
          <h2 id="setup">Getting started</h2>
          <p className="straw-industry__note">
            {industry.setupNote} {integrationCopy}
          </p>
          <ol className="straw-industry__grid straw-industry__steps">
            {industrySetupSteps.map((step, index) => (
              <li key={step.title} className="straw-industry__panel">
                <span className="straw-industry__step-number">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="straw-industry__section" aria-labelledby="others">
        <div className="straw-industry__container">
          <h2 id="others">Also built for</h2>
          <ul className="straw-industry__grid straw-industry__grid--two">
            {others.map((other) => (
              <li key={other.slug} className="straw-industry__panel">
                <h3>
                  <Link href={`/industries/${other.slug}`}>{other.name}</Link>
                </h3>
                <p>{other.headline}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="straw-industry__final">
        <div className="straw-industry__container">
          <h2>See Straw on your own workflows</h2>
          <BookingLink>Request a demo</BookingLink>
          <p className="straw-industry__email">
            Or email us at{" "}
            <a href={contactMailto.demoHref}>{siteConfig.email}</a>
          </p>
        </div>
      </section>
    </div>
  );
}
