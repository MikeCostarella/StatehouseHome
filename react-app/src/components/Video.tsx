import { VIDEO } from "../data/site";

// Files in public/ are served under the site's base path.
const base = import.meta.env.BASE_URL;

/** The one-minute video, shown in the hero beside the headline. */
export default function Video() {
  return (
    <div id="video" className="scroll-mt-32">
      <video
        controls
        preload="metadata"
        playsInline
        poster={`${base}statehouse-ad-poster.jpg`}
        aria-label={VIDEO.heading}
        className="aspect-video w-full rounded-lg border border-steel-500/60 bg-navy-950 shadow-2xl shadow-black/40"
      >
        <source src={`${base}statehouse-ad.mp4`} type="video/mp4" />
        Your browser cannot play this video.{" "}
        <a href={`${base}statehouse-ad.mp4`} className="text-cyan-accent underline">
          Download it instead
        </a>
        .
      </video>
      <p className="mt-3 text-sm font-semibold text-ink">{VIDEO.heading}</p>
      <details className="mt-2 text-sm text-ink-muted">
        <summary className="cursor-pointer text-cyan-accent underline-offset-4 hover:underline">
          Read the transcript
        </summary>
        <div className="mt-3 space-y-3 leading-relaxed">
          {VIDEO.transcript.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </details>
    </div>
  );
}
