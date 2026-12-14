import "./straw-home.css";
import Link from "next/link";
import { strawIndustries } from "@/lib/straw-content";
import {
  contactMailto,
  integrationCopy,
  sectionIds,
  siteConfig,
} from "@/lib/site-config";
import { ArtSlot } from "./HomeArt";
import { StrawCta } from "./StrawCta";
import { StrawRuleExample } from "./StrawRuleExample";
import { StrawScene } from "./StrawScene";

const boundaries = [
  ["Confirmed first", "A new ongoing instruction is saved only after you confirm it."],
  ["Approval where you want it", "Actions such as publishing a schedule or assigning coverage can wait for a manager's approval."],
  ["Automatic where you allow it", "Work you choose to automate runs within the rules you set."],
  ["Access follows roles", "What each person can see and do follows your organization's roles."],
];

const steps = [
  ["Meet", "We learn how your team schedules, communicates, and tracks work."],
  ["Set up your workspace", "We set up built-in tools and connect any systems you want to keep."],
  ["Configure rules", "You confirm the rules, roles, and approvals Straw should follow."],
  ["Launch together", "We walk your managers through it and roll out at your pace."],
];

const faqs = [
  [
    "Can we keep the software we already use?",
    "Yes. You can connect systems you already use, start with Straw's built-in tools, or combine both. We assess compatibility and any custom requirements during setup.",
  ],
  [
    "Who handles setup?",
    "We do. Setup is done with you, and any custom features are scoped together before work begins.",
  ],
  [
    "How do employees get access?",
    "Access follows your organization's roles, so people see and do what their role allows.",
  ],
  [
    "Who controls approvals?",
    "You do. Actions can wait for a manager's approval, or run automatically where you configure it. New ongoing instructions are saved only after you confirm them.",
  ],
  [
    "Which workflows work by text?",
    "Supported workflows, such as requesting coverage and approving a change, can be handled through iMessage or WhatsApp as well as the app. We confirm what is supported for your team during the demo.",
  ],
];

function Hero() {
  return (
    <section className="straw-home__hero" id={sectionIds.hero}>
      <div className="straw-home__container straw-home__hero-copy">
        <h1>
          Your AI assistant manager.
          <span>For the whole operation.</span>
        </h1>
        <p className="straw-home__lead">
          Straw helps coordinate staffing, communication, inventory,
          forecasting, and daily tasks—with operating rules and approvals you
          control.
        </p>
        <div className="straw-home__actions">
          <StrawCta location="hero">Request a demo</StrawCta>
          <a href={`#${sectionIds.product}`} className="straw-home__link">
            See how Straw works
          </a>
        </div>
      </div>
    </section>
  );
}

function Industries() {
  return (
    <section
      className="straw-home__section straw-home__tint"
      id={sectionIds.industries}
    >
      <div className="straw-home__container">
        <h2 className="straw-home__title">
          Different teams. The same daily coordination.
        </h2>
        <ul className="straw-home__industries">
          {strawIndustries.map((i) => (
            <li key={i.slug}>
              <Link href={`/industries/${i.slug}`} className="straw-home__industry">
                <ArtSlot name={i.slug} />
                <h3>{i.name}</h3>
                <p>{i.cardBenefit}</p>
                <span className="straw-home__link">
                  See how it works <span aria-hidden>→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Product() {
  return (
    <section className="straw-home__section" id={sectionIds.product}>
      <div className="straw-home__container">
        <div className="straw-home__explorer-intro">
          <h2 className="straw-home__title">
            See Straw coordinate the whole operation.
          </h2>
        </div>
        <StrawScene industry="restaurants" />
      </div>
    </section>
  );
}

function Evidence() {
  return (
    <section
      className="straw-home__section straw-home__tint"
      id={sectionIds.proof}
    >
      <div className="straw-home__container">
        <h2 className="straw-home__title">Used by teams like yours</h2>
        <ul className="straw-home__evidence-list">
          {strawIndustries
            .filter((i) => i.proof)
            .map((i) => (
              <li key={i.slug}>
                <strong>{i.proof!.customer}</strong>
                <span>{i.proof!.description}</span>
              </li>
            ))}
        </ul>
        <p className="straw-home__small">
          Results are customer-reported and specific to each operation. The UC
          Davis Rec Sports figure describes scheduling scale, not the number of
          active software users.
        </p>
      </div>
    </section>
  );
}

function Rules() {
  return (
    <section className="straw-home__section" id={sectionIds.rules}>
      <div className="straw-home__container straw-home__memory">
        <div className="straw-home__memory-copy">
          <h2 className="straw-home__title">
            It follows your rules. You keep the final say.
          </h2>
          <dl className="straw-home__boundaries">
            {boundaries.map(([term, body]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="straw-home__rules-side">
          <ArtSlot name="handbook" />
          <StrawRuleExample />
        </div>
      </div>
    </section>
  );
}

function GettingStarted() {
  return (
    <section
      className="straw-home__section straw-home__tint"
      id={sectionIds.gettingStarted}
    >
      <div className="straw-home__container">
        <h2 className="straw-home__title">We set it up with you.</h2>
        <p className="straw-home__setup-intro">{integrationCopy}</p>
        <ol className="straw-home__steps">
          {steps.map(([title, body], i) => (
            <li key={title}>
              <span className="straw-home__step-number" aria-hidden>
                {i + 1}
              </span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="straw-home__section" id={sectionIds.faq}>
      <div className="straw-home__container straw-home__faq">
        <h2 className="straw-home__title">Questions</h2>
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="straw-home__final" id={sectionIds.finalCta}>
      <div className="straw-home__container">
        <h2>Give your managers more time for people.</h2>
        <StrawCta location="final" variant="light">
          Request a demo
        </StrawCta>
        <p className="straw-home__email">
          Or email us at{" "}
          <a href={contactMailto.demoHref}>{siteConfig.email}</a>
        </p>
      </div>
    </section>
  );
}

export function BusinessHomepage() {
  return (
    <div className="straw-home">
      <Hero />
      <Industries />
      <Product />
      <Evidence />
      <Rules />
      <GettingStarted />
      <Faq />
      <FinalCta />
    </div>
  );
}
