import { useEffect, useMemo, useState } from "react";
import Section from "./Section";
import { IDEAS, IDEAS_INTRO, type Idea, type IdeaGroup, type IdeaItem } from "../data/ideas";

/**
 * "Future ideas": possible enhancements posted for discussion. Each idea is a linked map: rows
 * of boxes, where hovering or clicking one lights every box linked to it and the panel explains
 * each link. Content is src/data/ideas.ts.
 *
 * The address carries the selection as &pick=<box id> (and &idea=<id> past the first idea), the
 * same way the Data sources tab does, so Copy link sends exactly what is on screen.
 */

type Index = {
  item: Record<string, IdeaItem>;
  group: Record<string, IdeaGroup>;
  links: Record<string, { other: string; note: string }[]>;
};

function indexOf(idea: Idea): Index {
  const item: Index["item"] = {};
  const group: Index["group"] = {};
  const links: Index["links"] = {};
  idea.groups.forEach((g) =>
    g.items.forEach((it) => {
      item[it.id] = it;
      group[it.id] = g;
      links[it.id] = [];
    }),
  );
  Object.entries(idea.pairs).forEach(([key, note]) => {
    const [a, b] = key.split("|");
    if (!item[a] || !item[b]) return;
    links[a].push({ other: b, note });
    links[b].push({ other: a, note });
  });
  return { item, group, links };
}

function ideaFromLocation(): Idea {
  const raw = new URLSearchParams(window.location.search).get("idea");
  return IDEAS.find((i) => i.id === raw) ?? IDEAS[0];
}

function pickFromLocation(idea: Idea): string | null {
  const raw = new URLSearchParams(window.location.search).get("pick") ?? "";
  return idea.groups.some((g) => g.items.some((it) => it.id === raw)) ? raw : null;
}

/** True on a screen wide enough for the side panel (Tailwind's lg). */
function useWide(): boolean {
  const query = "(min-width: 1024px)";
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return wide;
}

const LINK = "font-semibold text-cyan-accent underline underline-offset-4 hover:text-white";

export default function Ideas() {
  const [idea, setIdea] = useState<Idea>(ideaFromLocation);
  const [pin, setPin] = useState<string | null>(() => pickFromLocation(ideaFromLocation()));
  const [hover, setHover] = useState<string | null>(null);
  const wide = useWide();
  const ix = useMemo(() => indexOf(idea), [idea]);

  // Keep the address in step with the selection, without adding a Back step each time.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const before = q.toString();
    if (pin) q.set("pick", pin);
    else q.delete("pick");
    if (idea.id === IDEAS[0].id) q.delete("idea");
    else q.set("idea", idea.id);
    const s = q.toString();
    if (s !== before) window.history.replaceState(null, "", window.location.pathname + (s ? `?${s}` : ""));
  }, [pin, idea]);

  // On a wide screen something is always selected, so the panel is never empty.
  const active = hover ?? pin ?? (wide ? idea.defaultPick : null);
  const linked = new Set(active ? ix.links[active].map((l) => l.other) : []);
  const showPanel = wide || pin !== null;

  const boxClass = (id: string) => {
    const base = "relative flex min-h-[4.75rem] flex-col gap-1 rounded-lg border p-3 text-left transition";
    if (id === active) return `${base} border-cyan-accent bg-cyan-accent/15 shadow-[inset_4px_0_0_#5bc4f5]`;
    if (linked.has(id)) return `${base} border-[#e5a94a] bg-[#e5a94a]/15`;
    if (active) return `${base} border-steel-500/60 bg-white/[0.03] opacity-45 hover:opacity-100`;
    return `${base} border-steel-500/60 bg-white/[0.03] hover:border-cyan-accent/70`;
  };

  const detail = active ? ix.item[active] : null;

  return (
    <Section id="ideas" eyebrow={IDEAS_INTRO.eyebrow} heading={IDEAS_INTRO.heading} lede={IDEAS_INTRO.lede}>
      {IDEAS.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Choose an idea">
          {IDEAS.map((i) => (
            <button
              key={i.id}
              type="button"
              aria-pressed={i.id === idea.id}
              onClick={() => {
                setIdea(i);
                setPin(null);
                setHover(null);
              }}
              className={`rounded-md border px-3 py-1.5 text-sm ${
                i.id === idea.id
                  ? "border-cyan-accent bg-cyan-accent/15 font-semibold text-ink"
                  : "border-steel-500/60 text-ink-muted hover:border-cyan-accent/70"
              }`}
            >
              {i.title}
            </button>
          ))}
        </div>
      )}

      <div className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.15em] text-ink-faint">
          {idea.status} &middot; {idea.updated}
        </p>
        <h3 className="mt-2 text-2xl font-bold tracking-tight text-ink">{idea.title}</h3>
        {idea.summary.map((p) => (
          <p key={p} className="mt-3 leading-relaxed text-ink-muted">
            {p}
          </p>
        ))}
        <p className="mt-4 text-sm text-ink-faint">{IDEAS_INTRO.hint}</p>
        <a
          href="#contact"
          className="mt-5 inline-block rounded-md bg-steel-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-steel-600"
        >
          {IDEAS_INTRO.cta}
        </a>
      </div>

      <div className={`mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start ${showPanel && !wide ? "pb-[48dvh]" : ""}`}>
        <div className="flex min-w-0 flex-col gap-8">
          {idea.groups.map((g) => (
            <div key={g.id}>
              <h4 className="flex flex-wrap items-baseline gap-x-3 text-lg font-semibold text-ink">
                {g.heading}
                <span className="text-xs font-normal uppercase tracking-[0.12em] text-ink-faint">{g.kicker}</span>
              </h4>
              <p className="mt-1 text-sm text-ink-muted">{g.lede}</p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
                {g.items.map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    aria-pressed={pin === it.id}
                    className={boxClass(it.id)}
                    onMouseEnter={() => setHover(it.id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(it.id)}
                    onBlur={() => setHover(null)}
                    onClick={() => {
                      // Unpinning also drops the hover a tap leaves behind on a touch screen.
                      if (pin === it.id) setHover(null);
                      setPin(pin === it.id ? null : it.id);
                    }}
                  >
                    <span className="text-[0.68rem] uppercase tracking-[0.1em] text-ink-faint">
                      {it.label}
                      {pin === it.id && <span className="ml-2 text-cyan-accent">kept</span>}
                    </span>
                    <span className="text-sm font-semibold leading-snug text-ink">{it.title}</span>
                    {it.sub && <span className="text-xs leading-snug text-ink-muted">{it.sub}</span>}
                    {it.tag && (
                      <span className="mt-1 self-start rounded border border-steel-500 px-1.5 py-0.5 text-[0.65rem] uppercase tracking-[0.08em] text-cyan-dim">
                        {it.tag}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {showPanel && detail && active && (
          <aside
            aria-live="polite"
            className={
              wide
                ? "sticky top-32 max-h-[calc(100dvh-9rem)] overflow-y-auto rounded-lg border border-steel-500/60 border-t-4 border-t-cyan-accent bg-navy-850 p-5"
                : "fixed inset-x-0 bottom-0 z-40 max-h-[46dvh] overflow-y-auto rounded-t-xl border-t-4 border-cyan-accent bg-navy-850 p-4 shadow-[0_-8px_24px_rgba(0,0,0,0.5)]"
            }
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-[0.68rem] uppercase tracking-[0.12em] text-ink-faint">
                {ix.group[active].heading} &middot; {detail.label}
              </p>
              {pin && (
                <button
                  type="button"
                  onClick={() => {
                    setHover(null);
                    setPin(null);
                  }}
                  title="Close this panel and clear the selection"
                  aria-label="Close details"
                  className="-mt-1 flex-none rounded border border-steel-500 px-2 text-lg leading-6 text-cyan-accent hover:bg-white/10"
                >
                  &#9662;
                </button>
              )}
            </div>
            <h4 className="mt-1 text-xl font-bold leading-tight text-ink">{detail.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{detail.body}</p>
            {detail.facts && (
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-steel-500/60 pt-3 text-sm">
                {detail.facts.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-[0.68rem] uppercase leading-5 tracking-[0.08em] text-ink-faint">{k}</dt>
                    <dd className="text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {idea.groups.map((g) => {
              const ls = ix.links[active].filter((l) => ix.group[l.other].id === g.id);
              if (!ls.length) return null;
              const order = g.items.map((it) => it.id);
              ls.sort((a, b) => order.indexOf(a.other) - order.indexOf(b.other));
              return (
                <div key={g.id} className="mt-4">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#e5a94a]">{g.linkedLabel}</p>
                  <ul className="mt-1.5 flex flex-col gap-1.5">
                    {ls.map((l) => (
                      <li key={l.other}>
                        <button
                          type="button"
                          onClick={() => {
                            setHover(null);
                            setPin(l.other);
                          }}
                          title="Select this box"
                          className="w-full rounded border-l-[3px] border-[#e5a94a] bg-[#e5a94a]/10 px-2.5 py-1.5 text-left text-sm leading-snug text-ink-muted hover:bg-[#e5a94a]/20"
                        >
                          <span className="block font-semibold text-ink">{ix.item[l.other].title}</span>
                          {l.note}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </aside>
        )}
      </div>

      <div className="mt-10 max-w-3xl border-t border-steel-500/60 pt-5 text-sm text-ink-faint">
        <p>
          Sources:{" "}
          {idea.sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 && " · "}
              <a href={s.url} target="_blank" rel="noreferrer" className={LINK}>
                {s.label}
              </a>
            </span>
          ))}
        </p>
        <p className="mt-2">{idea.note}</p>
      </div>
    </Section>
  );
}
