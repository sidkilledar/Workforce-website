import Image from "next/image";

/** Licensed stock photography (Unsplash). Dimensions reserve space while loading. */
export const homeArt = {
  operation: {
    src: "/photos/operation-team.webp",
    width: 1800,
    height: 1000,
    alt: "Three smiling restaurant team members standing together behind a bar.",
    sizes: "(min-width: 1280px) 1200px, 100vw",
  },
  handbook: {
    src: "/photos/handbook.webp",
    width: 1200,
    height: 1000,
    alt: "A smiling café owner in an apron standing in her shop.",
    sizes: "(min-width: 1024px) 600px, 100vw",
  },
  aboutCampus: {
    src: "/photos/about-campus.webp",
    width: 1200,
    height: 900,
    alt: "Students riding bikes past a brick university building.",
    sizes: "(min-width: 900px) 520px, 100vw",
  },
  aboutJobs: {
    src: "/photos/about-jobs.webp",
    width: 1200,
    height: 900,
    alt: "A student worker in an apron making a drink behind a café counter.",
    sizes: "(min-width: 900px) 520px, 100vw",
  },
  restaurants: {
    src: "/photos/restaurants.webp",
    width: 1200,
    height: 800,
    alt: "A cook preparing food in a busy restaurant kitchen.",
    sizes: "(min-width: 720px) 33vw, calc(100vw - 40px)",
  },
  catering: {
    src: "/photos/catering.webp",
    width: 1200,
    height: 800,
    alt: "Catering staff plating food at an event.",
    sizes: "(min-width: 720px) 33vw, calc(100vw - 40px)",
  },
  campus: {
    src: "/photos/campus.webp",
    width: 1200,
    height: 800,
    alt: "A group of students talking together on campus steps.",
    sizes: "(min-width: 720px) 33vw, calc(100vw - 40px)",
  },
};

export type ArtName = keyof typeof homeArt;

export function ArtSlot({ name, className }: { name: ArtName; className?: string }) {
  const { src, width, height, alt, sizes } = homeArt[name];
  return (
    <div
      className={`straw-art ${className ?? ""}`}
      style={{ aspectRatio: `${width} / ${height}` }}
      data-art={name}
    >
      <Image src={src} alt={alt} width={width} height={height} sizes={sizes} loading="lazy" />
    </div>
  );
}
