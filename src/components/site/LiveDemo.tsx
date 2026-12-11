const chapters = [
  ["Build the schedule", "Set up a week of shifts around availability and roles."],
  ["Cover a call-out", "A shift opens up and Straw finds and confirms coverage."],
  ["Check inventory", "See what is running low and approve a reorder."],
  ["Run it by text", "Do the same work from iMessage or WhatsApp."],
];

/**
 * Set NEXT_PUBLIC_DEMO_VIDEO_URL (an https URL or a /video/... path in public/)
 * to show the recorded walkthrough. Without it, a placeholder is rendered.
 */
const videoUrl = process.env.NEXT_PUBLIC_DEMO_VIDEO_URL?.trim();
const posterUrl = process.env.NEXT_PUBLIC_DEMO_POSTER_URL?.trim();

export function LiveDemo() {
  return (
    <section className="straw-home__section" id="see-it-live">
      <div className="straw-home__container straw-home__live">
        <h2 className="straw-home__title">See it live.</h2>
        <div className="straw-home__video">
          {videoUrl ? (
            <video controls preload="metadata" playsInline poster={posterUrl || undefined}>
              <source src={videoUrl} />
              Your browser can&apos;t play this video.
            </video>
          ) : (
            <div className="straw-home__video-empty">
              <h3>A real walkthrough, recorded in the app</h3>
              <p>Video coming soon.</p>
            </div>
          )}
        </div>
        <ol className="straw-home__chapters">
          {chapters.map(([title, body]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
