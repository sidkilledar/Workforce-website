import Image from "next/image";
import { ArtSlot } from "@/components/site/HomeArt";
import { StrawCta } from "@/components/site/StrawCta";
import { aboutContent } from "@/lib/about-content";
import { buildMetadata } from "@/lib/metadata";
import "@/components/site/straw-home.css";

export const metadata = buildMetadata({
  title: "About",
  description:
    "Straw started at UC Davis, built by five people who all worked campus jobs there and ran into the same scheduling problems.",
  path: "/about",
});

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AboutPage() {
  const { title, intro, story, teamIntro, team, closing } = aboutContent;
  return (
    <div className="straw-home">
      <section className="straw-home__section">
        <div className="straw-home__container">
          <p className="straw-home__small" style={{ marginTop: 0 }}>
            About Straw
          </p>
          <h1 style={{ maxWidth: "20ch" }}>{title}</h1>
          <p className="straw-home__lead" style={{ maxWidth: "44rem", marginTop: "1.5rem", marginInline: 0 }}>
            {intro}
          </p>
        </div>
      </section>

      {story.map((block, i) => (
        <section
          key={block.heading}
          className={`straw-home__section${i % 2 === 0 ? " straw-home__tint" : ""}`}
        >
          <div
            className={`straw-home__container straw-about__split${
              "photo" in block && block.photo ? "" : " straw-about__split--single"
            }${i % 2 === 1 ? " straw-about__split--flip" : ""}`}
          >
            <div className="straw-about__text">
              <h2 className="straw-home__title">{block.heading}</h2>
              {block.body.map((p) => (
                <p key={p} style={{ marginBottom: "1rem" }}>
                  {p}
                </p>
              ))}
            </div>
            {"photo" in block && block.photo ? <ArtSlot name={block.photo} /> : null}
          </div>
        </section>
      ))}

      {team.length > 0 ? (
        <section className="straw-home__section">
          <div className="straw-home__container">
            <h2 className="straw-home__title">The team</h2>
            <p style={{ marginTop: "-1.5rem", marginBottom: "2rem" }}>{teamIntro}</p>
            <ul className="straw-about__team">
              {team.map((m) => (
                <li key={m.name}>
                  {m.photo ? (
                    <Image
                      src={m.photo}
                      alt={m.name}
                      width={400}
                      height={400}
                      className="straw-about__avatar"
                    />
                  ) : (
                    <div className="straw-about__avatar straw-about__avatar--empty" aria-hidden="true">
                      {initials(m.name)}
                    </div>
                  )}
                  <h3>{m.name}</h3>
                  {m.role ? <p>{m.role}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="straw-home__final">
        <div className="straw-home__container">
          <h2>{closing}</h2>
          <StrawCta location="about" variant="light">
            Book a personalized demo
          </StrawCta>
        </div>
      </section>
    </div>
  );
}
