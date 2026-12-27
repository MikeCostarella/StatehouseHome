import Section from "./Section";
import { VIDEO } from "../data/site";

// Files in public/ are served under the site's base path.
const base = import.meta.env.BASE_URL;

export default function Video() {
  return (
    <Section id="video" eyebrow={VIDEO.eyebrow} heading={VIDEO.heading} lede={VIDEO.lede} tint>
      <div className="mx-auto max-w-4xl">
        <video
          controls
          preload="metadata"
          playsInline
          poster={`${base}statehouse-ad-poster.jpg`}
          aria-label={VIDEO.heading}
          className="aspect-video w-full rounded-lg border border-steel-500/60 bg-navy-950"
        >
          <source src={`${base}statehouse-ad.mp4`} type="video/mp4" />
          Your browser cannot play this video.{" "}
          <a href={`${base}statehouse-ad.mp4`} className="text-cyan-accent underline">
            Download it instead
          </a>
          .
        </video>
        <details className="mt-4 rounded-lg border border-steel-500/60 bg-white/[0.03] p-4">
          <summary className="cursor-pointer font-semibold text-ink">Read the transcript</summary>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink-muted">
            {VIDEO.transcript.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </details>
      </div>
    </Section>
  );
}
