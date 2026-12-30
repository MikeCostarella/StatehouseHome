import { VIEWS, type ViewId } from "../lib/view";
import ViewLink from "./ViewLink";

type Props = { view: ViewId; onNavigate: (view: ViewId) => void };

/** Previous / Next at the foot of every tab, so a reader can walk the site without the tab bar. */
export default function Pager({ view, onNavigate }: Props) {
  const i = VIEWS.findIndex((v) => v.id === view);
  const prev = VIEWS[i - 1];
  const next = VIEWS[i + 1];
  const box =
    "flex-1 rounded-lg border border-steel-500/60 bg-white/[0.03] px-4 py-3 transition-colors hover:border-cyan-accent/70";
  return (
    <nav aria-label="Previous and next section" className="bg-navy-900">
      <div className="mx-auto flex max-w-6xl gap-3 px-6 py-6">
        {prev ? (
          <ViewLink view={prev.id} onNavigate={onNavigate} className={box}>
            <span className="block text-xs uppercase tracking-[0.15em] text-ink-faint">← Previous</span>
            <span className="mt-1 block font-semibold text-cyan-accent">{prev.label}</span>
          </ViewLink>
        ) : (
          <span className="flex-1" />
        )}
        {next ? (
          <ViewLink view={next.id} onNavigate={onNavigate} className={`${box} text-right`}>
            <span className="block text-xs uppercase tracking-[0.15em] text-ink-faint">Next →</span>
            <span className="mt-1 block font-semibold text-cyan-accent">{next.label}</span>
          </ViewLink>
        ) : (
          <span className="flex-1" />
        )}
      </div>
    </nav>
  );
}
