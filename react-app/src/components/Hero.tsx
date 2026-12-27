import { HERO, STATS } from "../data/site";
import Video from "./Video";

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden border-b border-steel-500/40">
      {/* Decorative wash -- keeps the fold from reading as a flat block. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(46,125,190,0.35),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(91,196,245,0.18),transparent_55%)]"
      />
      <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-12 sm:pb-24 sm:pt-16">
        {/* The video is on screen at landing. Wide screens: headline and buttons on the left,
            video on the right. Phones: headline, then the video, then the buttons. */}
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-0">
          <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              {HERO.eyebrow}
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
              {HERO.heading}
            </h1>
          </div>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
            <Video />
          </div>
          <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:mt-8">
              <a
                href={HERO.primaryCta.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-md bg-steel-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-steel-600"
              >
                {HERO.primaryCta.label}
              </a>
              <a
                href={HERO.dashboardCta.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-md bg-steel-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-steel-600"
              >
                {HERO.dashboardCta.label}
              </a>
              <a
                href={HERO.secondaryCta.href}
                className="inline-flex items-center justify-center rounded-md border border-steel-500 px-6 py-3 text-base font-semibold text-ink transition-colors hover:border-cyan-accent hover:text-cyan-accent"
              >
                {HERO.secondaryCta.label}
              </a>
            </div>
          </div>
        </div>

        <p className="mt-12 max-w-3xl text-lg leading-relaxed text-ink-muted sm:text-xl">
          {HERO.body}
        </p>

        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-steel-500/60 bg-steel-500/40 sm:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="bg-navy-900 px-5 py-6">
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="block text-3xl font-bold text-cyan-accent">{stat.value}</span>
                <span className="mt-1 block text-sm text-ink-faint">{stat.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
