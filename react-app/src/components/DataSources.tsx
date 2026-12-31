import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Section from "./Section";
import { DATA_SOURCES } from "../data/site";
import raw from "../data/dataLineage.json";

/**
 * "Where the data comes from": publisher -> data set -> app, as a three-column flow on wide
 * screens and a stacked list on narrow ones.
 *
 * The content is src/data/dataLineage.json, which is generated. Edit
 * Statehouse/data/data-lineage.json and run Statehouse/scripts/sync-data-lineage.py --apply.
 */

type Level = { id: string; label: string };
type Publisher = { id: string; name: string; level: string; url?: string };
type Dataset = { id: string; publisher: string; name: string; arrives: string; usedBy: string[] };
/** A family of apps has no address of its own: it lists its members, or names the page where one is picked. */
type AppNode = {
  id: string;
  label: string;
  url?: string;
  members?: { label: string; url: string }[];
  browseUrl?: string;
};
type Lineage = {
  compiled: string;
  levels: Level[];
  publishers: Publisher[];
  datasets: Dataset[];
  apps: AppNode[];
};

const DATA = raw as Lineage;

/** One colour per level of government, chosen to read on the navy background. */
const LEVEL_COLOR: Record<string, string> = {
  fed: "#6ea6ee",
  state: "#ef7d83",
  county: "#5fc48f",
  local: "#e5a94a",
  other: "#b3a3e0",
};
const APP_COLOR = "#5bc4f5";

const PUB: Record<string, Publisher> = Object.fromEntries(DATA.publishers.map((p) => [p.id, p]));
const APP: Record<string, AppNode> = Object.fromEntries(DATA.apps.map((a) => [a.id, a]));
const LEVEL_LABEL: Record<string, string> = Object.fromEntries(DATA.levels.map((l) => [l.id, l.label]));
const colorOf = (d: Dataset) => LEVEL_COLOR[PUB[d.publisher].level] ?? APP_COLOR;
/** "https://www.census.gov/" -> "census.gov", for link text. */
const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
const LINK = "font-semibold text-cyan-accent underline underline-offset-4 hover:text-white";

/** A link to a publisher's own website, worded with its address; nothing when it has none. */
function SiteLink({ pub }: { pub: Publisher }) {
  if (!pub.url) return null;
  return (
    <a href={pub.url} target="_blank" rel="noreferrer" className={LINK} title={`Open ${pub.name}'s own website in a new tab`}>
      {host(pub.url)} &#8599;
    </a>
  );
}

/** "City water maps (Girard, Hubbard, McDonald, Niles)" -> "City water maps". */
const familyName = (label: string) => label.replace(/\s*\(.*\)\s*$/, "");

/** A family written in a line of text: its name, then a link per member (or one link to pick a county). */
/** More members than this and a family is too long to write out in a line (Parcels and Voters have 88). */
const FEW = 6;

function FamilyInline({ app }: { app: AppNode }) {
  if (app.members?.length && app.members.length <= FEW) {
    return (
      <>
        {familyName(app.label)} (
        {app.members.map((m, i) => (
          <span key={m.url}>
            {i > 0 && ", "}
            <a href={m.url} target="_blank" rel="noreferrer" className="text-cyan-accent underline underline-offset-4" title={`Open the ${m.label} map in a new tab`}>
              {m.label}
            </a>
          </span>
        ))}
        )
      </>
    );
  }
  if (app.browseUrl) {
    return (
      <a href={app.browseUrl} target="_blank" rel="noreferrer" className="text-cyan-accent underline underline-offset-4" title="Pick a county on the Ohio Counties map to open its app">
        {app.label}
      </a>
    );
  }
  return <>{app.label}</>;
}

/** The ways out to an app: its own address, a link per member of a family, or the page to pick a county. */
function AppLinks({ app, full }: { app: AppNode; full?: boolean }) {
  if (app.url) {
    return (
      <a href={app.url} target="_blank" rel="noreferrer" className={LINK}>
        Open the app &#8599;
      </a>
    );
  }
  if (app.members && app.members.length > FEW && full) {
    // Every county, as a small scrolling grid: each name opens that county's own app.
    return (
      <>
        <span className="block text-xs uppercase tracking-[0.12em] text-ink-faint">Open a county (scroll for all {app.members.length})</span>
        <span className="mt-1.5 grid max-h-44 grid-cols-3 gap-x-2 gap-y-1 overflow-y-auto pr-1 text-xs">
          {app.members.map((m) => (
            <a
              key={m.url}
              href={m.url}
              target="_blank"
              rel="noreferrer"
              className="truncate text-cyan-accent underline underline-offset-2 hover:text-white"
              title={`Open the ${m.label} app in a new tab`}
            >
              {m.label.replace(/ County$/, "")}
            </a>
          ))}
        </span>
        {app.browseUrl && (
          <a href={app.browseUrl} target="_blank" rel="noreferrer" className={`${LINK} mt-2 inline-block`} title="Opens the Ohio Counties map; click a county to reach its app">
            Or pick it on the Ohio Counties map &#8599;
          </a>
        )}
      </>
    );
  }
  if (app.members?.length && app.members.length <= FEW) {
    return (
      <>
        Open:{" "}
        {app.members.map((m, i) => (
          <span key={m.url}>
            {i > 0 && " \u00b7 "}
            <a href={m.url} target="_blank" rel="noreferrer" className={LINK} title={`Open the ${m.label} map in a new tab`}>
              {m.label} &#8599;
            </a>
          </span>
        ))}
      </>
    );
  }
  if (app.browseUrl) {
    return (
      <a href={app.browseUrl} target="_blank" rel="noreferrer" className={LINK} title="Opens the Ohio Counties map; click a county to reach its app">
        Pick a county on the Ohio Counties map &#8599;
      </a>
    );
  }
  return null;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type Active = { type: "pub" | "ds" | "app"; id: string };
type Lit = { pub: Set<string>; ds: Set<string>; app: Set<string> };
type Link = { key: string; d: string; color: string; ds: string; app?: string };
type Geo = { height: number; pubTop: Record<string, number>; appTop: Record<string, number>; links: Link[] };

const GAP = 6;

/** The ways the same content can be drawn. "list" is what a phone gets in place of flow, grid or wheel. */
const DISPLAYS = [
  { id: "flow", label: "Flow", wide: true, tip: "Three columns joined by lines: publisher, data set, app. Best for tracing one source through to the apps." },
  { id: "list", label: "List", wide: false, tip: "Publisher by publisher. Tap one to see its data sets and the apps they feed." },
  { id: "cards", label: "Cards", wide: null, tip: "One card per publisher, grouped by level of government, listing its data sets and the apps built on each. Best for reading or printing." },
  { id: "grid", label: "Grid", wide: true, tip: "Publishers down the side, apps across the top, a mark where an app uses that publisher's data. The most compact view." },
  { id: "wheel", label: "Wheel", wide: true, tip: "Statehouse in the middle, levels of government and publishers around it, data sets on the rim. Best as a picture of the whole." },
] as const;
type Display = (typeof DISPLAYS)[number]["id"];

/** The display rides in the address as &show=cards (flow, the default, is left out). */
function displayFromLocation(): Display {
  const raw = new URLSearchParams(window.location.search).get("show");
  return DISPLAYS.find((d) => d.id === raw)?.id ?? "flow";
}

/** Apps in the order of the data sets that feed them, so the grid reads roughly corner to corner. */
const APP_ORDER: string[] = DATA.apps
  .map((a) => {
    const idx = DATA.datasets.flatMap((d, i) => (d.usedBy.includes(a.id) ? [i] : []));
    return { id: a.id, at: idx.reduce((t, x) => t + x, 0) / Math.max(1, idx.length) };
  })
  .sort((a, b) => a.at - b.at)
  .map((x) => x.id);

const short = (text: string, max: number) => (text.length > max ? text.slice(0, max - 1).trimEnd() + "\u2026" : text);

/** The clicked box rides in the address as &pick=app.hospitals, so Copy link carries it. */
function pickFromLocation(): Active | null {
  const raw = new URLSearchParams(window.location.search).get("pick") ?? "";
  const dot = raw.indexOf(".");
  const type = raw.slice(0, dot);
  const id = raw.slice(dot + 1);
  if (type === "pub" && PUB[id]) return { type, id };
  if (type === "app" && APP[id]) return { type, id };
  if (type === "ds" && DATA.datasets.some((d) => d.id === id)) return { type, id };
  return null;
}

function curve(x1: number, y1: number, x2: number, y2: number) {
  const m = (x1 + x2) / 2;
  return `M${x1},${y1}C${m},${y1} ${m},${y2} ${x2},${y2}`;
}

/** Stack boxes down a column, each as near its wanted centre as the box above allows. */
function place(items: { id: string; want: number; h: number }[]) {
  const top: Record<string, number> = {};
  let y = 0;
  [...items]
    .sort((a, b) => a.want - b.want)
    .forEach((it) => {
      const t = Math.max(y, it.want - it.h / 2);
      top[it.id] = t;
      y = t + it.h + GAP;
    });
  return { top, end: y };
}

export default function DataSources() {
  const [levels, setLevels] = useState(() => new Set(DATA.levels.map((l) => l.id)));
  const [hover, setHover] = useState<Active | null>(null);
  const [pin, setPin] = useState<Active | null>(pickFromLocation);
  const [display, setDisplay] = useState<Display>(displayFromLocation);
  // "list" only exists on a narrow screen; on a wide one it means the flow.
  const wide = display === "list" ? "flow" : display;

  // Keep the address in step with the clicked box and the display, without adding a Back step each time.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const before = q.toString();
    if (pin) q.set("pick", `${pin.type}.${pin.id}`);
    else q.delete("pick");
    if (display === "flow") q.delete("show");
    else q.set("show", display);
    const s = q.toString();
    if (s !== before) window.history.replaceState(null, "", window.location.pathname + (s ? `?${s}` : ""));
  }, [pin, display]);

  const visible = useMemo(
    () => DATA.datasets.filter((d) => levels.has(PUB[d.publisher].level)),
    [levels],
  );
  const pubs = useMemo(() => {
    const used = new Set(visible.map((d) => d.publisher));
    return DATA.publishers.filter((p) => used.has(p.id));
  }, [visible]);
  const apps = useMemo(() => {
    const used = new Set(visible.flatMap((d) => d.usedBy));
    return DATA.apps.filter((a) => used.has(a.id));
  }, [visible]);

  // A pinned box that a level filter has hidden no longer counts.
  const pinShown =
    pin &&
    (pin.type === "ds"
      ? visible.some((d) => d.id === pin.id)
      : pin.type === "pub"
        ? pubs.some((p) => p.id === pin.id)
        : apps.some((a) => a.id === pin.id))
      ? pin
      : null;
  const active = hover ?? pinShown;

  const lit = useMemo<Lit>(() => {
    const on: Lit = { pub: new Set(), ds: new Set(), app: new Set() };
    if (!active) return on;
    visible.forEach((d) => {
      const hit =
        active.type === "ds"
          ? d.id === active.id
          : active.type === "pub"
            ? d.publisher === active.id
            : d.usedBy.includes(active.id);
      if (!hit) return;
      on.ds.add(d.id);
      on.pub.add(d.publisher);
      if (active.type === "app") on.app.add(active.id);
      else d.usedBy.forEach((k) => on.app.add(k));
    });
    return on;
  }, [active, visible]);

  const toggleLevel = (id: string) =>
    setLevels((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handlers = (type: Active["type"], id: string) => ({
    onMouseEnter: () => setHover({ type, id }),
    onMouseLeave: () => setHover(null),
    onFocus: () => setHover({ type, id }),
    onBlur: () => setHover(null),
    onClick: () => setPin((p) => (p && p.type === type && p.id === id ? null : { type, id })),
    "aria-pressed": !!pinShown && pinShown.type === type && pinShown.id === id,
  });

  return (
    <Section
      id="data-sources"
      eyebrow={DATA_SOURCES.eyebrow}
      heading={DATA_SOURCES.heading}
      lede={DATA_SOURCES.lede}
      tint
    >
      <p className="-mt-4 mb-8 flex flex-wrap gap-x-8 gap-y-2 text-ink-muted">
        <span>
          <strong className="text-2xl font-bold text-ink">{DATA.publishers.length}</strong> publishers
        </span>
        <span>
          <strong className="text-2xl font-bold text-ink">{DATA.datasets.length}</strong> data sets
        </span>
        <span>
          <strong className="text-2xl font-bold text-ink">{DATA.apps.length}</strong> apps and app
          families
        </span>
      </p>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Show or hide a level of government">
        {DATA.levels.map((l) => {
          const shown = levels.has(l.id);
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => toggleLevel(l.id)}
              aria-pressed={shown}
              title={`${shown ? "Hide" : "Show"} the data sets published at this level: ${l.label}. Each level has its own colour on the lines and box edges.`}
              className={`flex items-center gap-2 rounded-full border border-steel-500 bg-navy-800 px-3 py-1.5 text-sm font-medium text-ink transition-opacity ${
                shown ? "" : "line-through opacity-45"
              }`}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: LEVEL_COLOR[l.id] }}
              />
              {l.label}
            </button>
          );
        })}
        {pinShown && (
          <button
            type="button"
            onClick={() => setPin(null)}
            title="Remove the selection and show every line again"
            className="hidden rounded-md border border-steel-500 px-3 py-1.5 text-sm text-ink-muted hover:text-cyan-accent lg:block"
          >
            Clear selection
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="How to draw the data sources">
        <span className="mr-1 text-xs font-semibold uppercase tracking-[0.15em] text-ink-faint">Show as</span>
        {DISPLAYS.map((d) => {
          // Flow, Grid and Wheel need a wide screen; List is their stand-in on a narrow one.
          const on = d.id === display || (d.id === "flow" && display === "list") || (d.id === "list" && wide !== "cards");
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setDisplay(d.id)}
              aria-pressed={on}
              title={d.tip}
              className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                d.wide === true ? "hidden lg:block" : d.wide === false ? "lg:hidden" : ""
              } ${
                on
                  ? "border-cyan-accent bg-cyan-accent/15 font-semibold text-ink"
                  : "border-steel-500 text-ink-muted hover:text-cyan-accent"
              }`}
            >
              {d.label}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="py-10 text-ink-muted">Every level is switched off. Turn one back on to see its sources.</p>
      ) : wide === "cards" ? (
        <div className="mt-8">
          <Cards visible={visible} pubs={pubs} levels={levels} />
        </div>
      ) : (
        <>
          {/* Wide screens: flow, grid or wheel. */}
          <div className="hidden lg:block">
            {wide !== "grid" && (
              <p className="mt-4 min-h-[3rem] text-sm text-ink-muted" aria-live="polite">
                <Detail active={active} lit={lit} />
              </p>
            )}
            {wide === "flow" && (
              <Board visible={visible} pubs={pubs} apps={apps} active={active} lit={lit} handlers={handlers} />
            )}
            {wide === "grid" && <Matrix visible={visible} pubs={pubs} apps={apps} />}
            {wide === "wheel" && <Wheel visible={visible} pubs={pubs} active={active} lit={lit} handlers={handlers} />}
          </div>

          {/* Narrow screens: the same content as a list, publisher by publisher. */}
          <div className="mt-6 lg:hidden">
            <Stacked visible={visible} pubs={pubs} levels={levels} />
          </div>
        </>
      )}

      <p className="mt-10 max-w-3xl text-sm leading-relaxed text-ink-faint">
        {DATA_SOURCES.note} Compiled {DATA.compiled}.
      </p>
    </Section>
  );
}

function Detail({ active, lit }: { active: Active | null; lit: Lit }) {
  if (!active) return <>{DATA_SOURCES.hint}</>;
  if (active.type === "app") {
    const a = APP[active.id];
    return (
      <>
        <strong className="text-ink">{a.label}</strong> is built on {plural(lit.ds.size, "data set")} from{" "}
        {plural(lit.pub.size, "publisher")}.{" "}
        <AppLinks app={a} />
      </>
    );
  }
  if (active.type === "pub") {
    return (
      <>
        <strong className="text-ink">{PUB[active.id].name}</strong> supplies {plural(lit.ds.size, "data set")}{" "}
        feeding {plural(lit.app.size, "app")}. <SiteLink pub={PUB[active.id]} />
      </>
    );
  }
  const d = DATA.datasets.find((x) => x.id === active.id);
  if (!d) return null;
  return (
    <>
      <strong className="text-ink">{d.name}</strong> from {PUB[d.publisher].name}. How it arrives: {d.arrives}.
      Feeds {plural(lit.app.size, "app")}. <SiteLink pub={PUB[d.publisher]} />
    </>
  );
}

type NodeHandlers = (type: Active["type"], id: string) => {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onClick: () => void;
  "aria-pressed": boolean;
};

const NODE =
  "w-full rounded-md border bg-navy-800 px-3 py-2 text-left text-sm leading-snug text-ink transition-opacity";

function Board({
  visible,
  pubs,
  apps,
  active,
  lit,
  handlers,
}: {
  visible: Dataset[];
  pubs: Publisher[];
  apps: AppNode[];
  active: Active | null;
  lit: Lit;
  handlers: NodeHandlers;
}) {
  const pubCol = useRef<HTMLDivElement>(null);
  const dsCol = useRef<HTMLDivElement>(null);
  const appCol = useRef<HTMLDivElement>(null);
  const dsEl = useRef<Record<string, HTMLButtonElement | null>>({});
  const pubEl = useRef<Record<string, HTMLButtonElement | null>>({});
  const appEl = useRef<Record<string, HTMLButtonElement | null>>({});
  const [geo, setGeo] = useState<Geo | null>(null);

  // Hover card: opens beside a box after a short pause and stays while the pointer is on the
  // box or on the card, so the links in it can be clicked.
  const boardEl = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [card, setCard] = useState<{ a: Active; top: number; left?: number; right?: number } | null>(null);
  const openCard = (a: Active, el: HTMLElement) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const b = boardEl.current?.getBoundingClientRect();
      if (!b) return;
      const r = el.getBoundingClientRect();
      // Beside the box, not under it, so the boxes below stay reachable.
      setCard(a.type === "app" ? { a, top: r.top - b.top, right: b.right - r.left + 8 } : { a, top: r.top - b.top, left: r.right - b.left + 8 });
    }, 280);
  };
  const closeCard = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCard(null), 240);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const node = (type: Active["type"], id: string) => {
    const h = handlers(type, id);
    return {
      ...h,
      onMouseEnter: (e: { currentTarget: HTMLElement }) => {
        h.onMouseEnter();
        openCard({ type, id }, e.currentTarget);
      },
      onMouseLeave: () => {
        h.onMouseLeave();
        closeCard();
      },
      onFocus: (e: { currentTarget: HTMLElement }) => {
        h.onFocus();
        openCard({ type, id }, e.currentTarget);
      },
      onBlur: () => {
        h.onBlur();
        closeCard();
      },
    };
  };

  const measure = useCallback(() => {
    const pc = pubCol.current;
    const dc = dsCol.current;
    const ac = appCol.current;
    if (!pc || !dc || !ac || dc.offsetWidth === 0) return;

    // Centre of each data set box, measured from the top of the board.
    const mid: Record<string, number> = {};
    visible.forEach((d) => {
      const e = dsEl.current[d.id];
      if (e) mid[d.id] = e.offsetTop + e.offsetHeight / 2;
    });

    // A publisher sits beside the middle of its data sets; an app beside the average of its sources.
    const pubItems = pubs.map((p) => {
      const ys = visible.filter((d) => d.publisher === p.id).map((d) => mid[d.id]);
      return { id: p.id, want: (Math.min(...ys) + Math.max(...ys)) / 2, h: pubEl.current[p.id]?.offsetHeight ?? 40 };
    });
    const appItems = apps.map((a) => {
      const ys = visible.filter((d) => d.usedBy.includes(a.id)).map((d) => mid[d.id]);
      return { id: a.id, want: ys.reduce((s, y) => s + y, 0) / ys.length, h: appEl.current[a.id]?.offsetHeight ?? 36 };
    });
    const P = place(pubItems);
    const A = place(appItems);
    const hOf = (items: { id: string; h: number }[]) => Object.fromEntries(items.map((i) => [i.id, i.h]));
    const pubH = hOf(pubItems);
    const appH = hOf(appItems);

    const x1 = pc.offsetLeft + pc.offsetWidth;
    const x2 = dc.offsetLeft;
    const x3 = dc.offsetLeft + dc.offsetWidth;
    const x4 = ac.offsetLeft;
    const links: Link[] = [];
    visible.forEach((d) => {
      const color = colorOf(d);
      links.push({
        key: `${d.publisher}>${d.id}`,
        d: curve(x1, P.top[d.publisher] + pubH[d.publisher] / 2, x2, mid[d.id]),
        color,
        ds: d.id,
      });
      d.usedBy.forEach((k) =>
        links.push({
          key: `${d.id}>${k}`,
          d: curve(x3, mid[d.id], x4, A.top[k] + appH[k] / 2),
          color,
          ds: d.id,
          app: k,
        }),
      );
    });

    const next: Geo = {
      height: Math.ceil(Math.max(P.end, A.end, dc.offsetHeight)),
      pubTop: P.top,
      appTop: A.top,
      links,
    };
    setGeo((prev) => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, [visible, pubs, apps]);

  useLayoutEffect(() => {
    measure();
    const dc = dsCol.current;
    if (!dc || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(dc);
    return () => ro.disconnect();
  }, [measure]);

  const dim = (on: boolean) => (active && !on ? "opacity-30" : "");
  const edge = (on: boolean, color: string) => (on ? { borderColor: color, boxShadow: `0 0 0 1px ${color}` } : {});
  const linkOn = (l: Link) =>
    !!active && lit.ds.has(l.ds) && !(active.type === "app" && l.app !== undefined && l.app !== active.id);

  return (
    <div>
      <div className="grid grid-cols-[1fr_1.3fr_1fr] gap-x-24 text-xs font-semibold uppercase tracking-[0.15em] text-ink-faint">
        <p>Publisher</p>
        <p>Data set</p>
        <p>Statehouse app</p>
      </div>
      <div
        ref={boardEl}
        className="relative mt-3 grid grid-cols-[1fr_1.3fr_1fr] items-start gap-x-24"
        style={{ minHeight: geo?.height }}
      >
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          {geo?.links.map((l) => {
            const on = linkOn(l);
            return (
              <path
                key={l.key}
                d={l.d}
                fill="none"
                stroke={l.color}
                strokeWidth={on ? 2.2 : 1.4}
                opacity={active ? (on ? 0.95 : 0.07) : 0.4}
              />
            );
          })}
        </svg>

        <div ref={pubCol} className="relative" style={{ height: geo?.height }}>
          {pubs.map((p) => {
            const color = LEVEL_COLOR[p.level];
            const on = lit.pub.has(p.id);
            return (
              <button
                key={p.id}
                type="button"
                ref={(e) => {
                  pubEl.current[p.id] = e;
                }}
                {...node("pub", p.id)}
                className={`${NODE} absolute left-0 border-l-4 border-steel-500/60 font-semibold ${dim(on)}`}
                style={{ top: geo?.pubTop[p.id] ?? 0, borderLeftColor: color, ...edge(on, color) }}
              >
                {p.name}
                <span className="block text-xs font-normal text-ink-faint">{LEVEL_LABEL[p.level]}</span>
              </button>
            );
          })}
        </div>

        <div ref={dsCol} className="relative flex flex-col" style={{ gap: GAP }}>
          {visible.map((d, i) => {
            const p = PUB[d.publisher];
            const color = colorOf(d);
            const on = lit.ds.has(d.id);
            const newLevel = i > 0 && PUB[visible[i - 1].publisher].level !== p.level;
            return (
              <button
                key={d.id}
                type="button"
                ref={(e) => {
                  dsEl.current[d.id] = e;
                }}
                {...node("ds", d.id)}
                className={`${NODE} min-h-10 border-l-4 border-steel-500/60 ${newLevel ? "mt-4" : ""} ${dim(on)}`}
                style={{ borderLeftColor: color, ...edge(on, color) }}
              >
                {d.name}
              </button>
            );
          })}
        </div>

        <div ref={appCol} className="relative" style={{ height: geo?.height }}>
          {apps.map((a) => {
            const on = lit.app.has(a.id);
            return (
              <button
                key={a.id}
                type="button"
                ref={(e) => {
                  appEl.current[a.id] = e;
                }}
                {...node("app", a.id)}
                className={`${NODE} absolute left-0 border-r-4 border-steel-500/60 font-semibold ${dim(on)}`}
                style={{ top: geo?.appTop[a.id] ?? 0, borderRightColor: APP_COLOR, ...edge(on, APP_COLOR) }}
              >
                {a.label}
              </button>
            );
          })}
        </div>

        {card && (
          <div
            role="tooltip"
            className="absolute z-30 w-72 rounded-lg border border-steel-600 bg-navy-850 p-4 text-left text-sm leading-relaxed text-ink-muted shadow-xl"
            style={{ top: card.top, left: card.left, right: card.right }}
            onMouseEnter={() => {
              window.clearTimeout(timer.current);
              handlers(card.a.type, card.a.id).onMouseEnter();
            }}
            onMouseLeave={() => {
              handlers(card.a.type, card.a.id).onMouseLeave();
              closeCard();
            }}
          >
            <HoverCard a={card.a} visible={visible} />
          </div>
        )}
      </div>
    </div>
  );
}

/** What the hover card says about a publisher, a data set or an app, with links to each. */
function HoverCard({ a, visible }: { a: Active; visible: Dataset[] }) {
  const tip = <p className="mt-3 text-xs text-ink-faint">Click the box to keep its lines lit; click again to release.</p>;
  if (a.type === "pub") {
    const p = PUB[a.id];
    const sets = visible.filter((d) => d.publisher === p.id);
    const fed = new Set(sets.flatMap((d) => d.usedBy));
    return (
      <>
        <p className="font-semibold text-ink">{p.name}</p>
        <p className="text-xs text-ink-faint">{LEVEL_LABEL[p.level]}</p>
        <p className="mt-2">
          Supplies {plural(sets.length, "data set")} feeding {plural(fed.size, "app")}.
        </p>
        {p.url && (
          <p className="mt-2">
            Website: <SiteLink pub={p} />
          </p>
        )}
        {tip}
      </>
    );
  }
  if (a.type === "ds") {
    const d = DATA.datasets.find((x) => x.id === a.id);
    if (!d) return null;
    const p = PUB[d.publisher];
    return (
      <>
        <p className="font-semibold text-ink">{d.name}</p>
        <p className="mt-2">
          Publisher: {p.name}
          {p.url && (
            <>
              {" "}
              (<SiteLink pub={p} />)
            </>
          )}
        </p>
        <p className="mt-1">How it arrives: {d.arrives}</p>
        <p className="mt-2 text-xs uppercase tracking-[0.12em] text-ink-faint">Used by</p>
        <p className="mt-1.5 flex flex-wrap gap-1.5">
          {d.usedBy.map((k) => (
            <AppChip key={k} id={k} />
          ))}
        </p>
        {tip}
      </>
    );
  }
  const app = APP[a.id];
  const sets = visible.filter((d) => d.usedBy.includes(app.id));
  const pubs = [...new Set(sets.map((d) => d.publisher))].map((id) => PUB[id]);
  return (
    <>
      <p className="font-semibold text-ink">{app.label}</p>
      <p className="mt-2">
        Built on {plural(sets.length, "data set")} from {plural(pubs.length, "publisher")}:
      </p>
      <ul className="mt-1.5 space-y-1">
        {pubs.map((p) => (
          <li key={p.id}>
            {p.name}
            {p.url && (
              <>
                {" "}
                (<SiteLink pub={p} />)
              </>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <AppLinks app={app} full />
      </div>
      {tip}
    </>
  );
}

function Stacked({ visible, pubs, levels }: { visible: Dataset[]; pubs: Publisher[]; levels: Set<string> }) {
  if (visible.length === 0) {
    return <p className="text-ink-muted">Every level is switched off. Turn one back on to see its sources.</p>;
  }
  return (
    <div className="space-y-8">
      {DATA.levels
        .filter((l) => levels.has(l.id))
        .map((l) => (
          <div key={l.id}>
            <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.15em] text-ink-faint">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: LEVEL_COLOR[l.id] }} />
              {l.label}
            </h3>
            <div className="mt-3 space-y-2">
              {pubs
                .filter((p) => p.level === l.id)
                .map((p) => {
                  const sets = visible.filter((d) => d.publisher === p.id);
                  return (
                    <details
                      key={p.id}
                      className="rounded-md border border-l-4 border-steel-500/60 bg-navy-800"
                      style={{ borderLeftColor: LEVEL_COLOR[l.id] }}
                    >
                      <summary className="cursor-pointer px-4 py-3 font-semibold text-ink">
                        {p.name}{" "}
                        <span className="font-normal text-ink-faint">· {plural(sets.length, "data set")}</span>
                      </summary>
                      {p.url && (
                        <p className="border-t border-steel-500/60 px-4 pt-3 text-sm">
                          Website: <SiteLink pub={p} />
                        </p>
                      )}
                      <ul className={`space-y-4 px-4 py-4 ${p.url ? "" : "border-t border-steel-500/60"}`}>
                        {sets.map((d) => (
                          <li key={d.id}>
                            <p className="text-ink">{d.name}</p>
                            <p className="mt-1 text-sm text-ink-faint">How it arrives: {d.arrives}</p>
                            <p className="mt-1 text-sm text-ink-muted">
                              Feeds:{" "}
                              {d.usedBy.map((k, i) => {
                                const a = APP[k];
                                return (
                                  <span key={k}>
                                    {i > 0 && ", "}
                                    {a.url ? (
                                      <a
                                        href={a.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-cyan-accent underline underline-offset-4"
                                      >
                                        {a.label}
                                      </a>
                                    ) : (
                                      <FamilyInline app={a} />
                                    )}
                                  </span>
                                );
                              })}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </details>
                  );
                })}
            </div>
          </div>
        ))}
    </div>
  );
}

/** An app's name as a small pill; a link when the app has its own address. */
function AppChip({ id }: { id: string }) {
  const a = APP[id];
  const cls = "rounded-full border border-steel-500 px-2 py-0.5 text-xs text-cyan-accent";
  return a.url ? (
    <a
      href={a.url}
      target="_blank"
      rel="noreferrer"
      title={`Open ${a.label} in a new tab`}
      className={`${cls} transition-colors hover:border-cyan-accent hover:text-white`}
    >
      {a.label}
    </a>
  ) : (
    <span className={`${cls.replace("rounded-full", "rounded-md")} text-ink-muted`} title={`${a.label}: a family of apps built the same way`}>
      <FamilyInline app={a} />
    </span>
  );
}

/** Cards: one per publisher, grouped by level. Works at every width. */
function Cards({ visible, pubs, levels }: { visible: Dataset[]; pubs: Publisher[]; levels: Set<string> }) {
  return (
    <div className="space-y-10">
      {DATA.levels
        .filter((l) => levels.has(l.id) && pubs.some((p) => p.level === l.id))
        .map((l) => (
          <div key={l.id}>
            <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.15em] text-ink-faint">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: LEVEL_COLOR[l.id] }} />
              {l.label}
            </h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {pubs
                .filter((p) => p.level === l.id)
                .map((p) => (
                  <article
                    key={p.id}
                    className="rounded-lg border border-t-4 border-steel-500/60 bg-navy-800 p-5"
                    style={{ borderTopColor: LEVEL_COLOR[l.id] }}
                  >
                    <h4 className="font-semibold text-ink">{p.name}</h4>
                    {p.url && (
                      <p className="mt-1 text-sm">
                        <SiteLink pub={p} />
                      </p>
                    )}
                    <ul className="mt-3 space-y-4">
                      {visible
                        .filter((d) => d.publisher === p.id)
                        .map((d) => (
                          <li key={d.id}>
                            <p className="text-sm leading-snug text-ink">{d.name}</p>
                            <p className="mt-0.5 text-xs text-ink-faint">{d.arrives}</p>
                            <p className="mt-2 flex flex-wrap gap-1.5">
                              {d.usedBy.map((k) => (
                                <AppChip key={k} id={k} />
                              ))}
                            </p>
                          </li>
                        ))}
                    </ul>
                  </article>
                ))}
            </div>
          </div>
        ))}
    </div>
  );
}

/** Grid: publishers down the side, apps across the top, a mark where one feeds the other. */
function Matrix({ visible, pubs, apps }: { visible: Dataset[]; pubs: Publisher[]; apps: AppNode[] }) {
  const shown = new Set(apps.map((a) => a.id));
  const cols = APP_ORDER.filter((id) => shown.has(id)).map((id) => APP[id]);
  return (
    <div className="mt-6">
      <p className="text-sm text-ink-muted">
        A mark means that publisher supplies at least one data set the app is built on. Hover a mark to see which.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="border-collapse text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-navy-900 p-2 text-left align-bottom text-xs font-semibold uppercase tracking-[0.15em] text-ink-faint">
                Publisher
              </th>
              {cols.map((a) => (
                <th key={a.id} className="h-48 w-5 min-w-5 p-0 pb-2 align-bottom font-normal text-ink-muted" title={a.label}>
                  <span className="inline-block rotate-180 whitespace-nowrap [writing-mode:vertical-rl]">
                    {short(a.label, 30)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pubs.map((p, i) => {
              const color = LEVEL_COLOR[p.level];
              const sets = visible.filter((d) => d.publisher === p.id);
              const newLevel = i > 0 && pubs[i - 1].level !== p.level;
              return (
                <tr
                  key={p.id}
                  className={`hover:bg-white/5 ${newLevel ? "border-t-2 border-steel-500" : "border-t border-steel-500/30"}`}
                >
                  <th
                    scope="row"
                    title={`${p.name}\n${LEVEL_LABEL[p.level]} publisher of ${plural(sets.length, "data set")} used by Statehouse.`}
                    className="sticky left-0 z-10 max-w-[17rem] truncate bg-navy-900 py-1.5 pl-2 pr-3 text-left font-medium text-ink"
                    style={{ borderLeft: `4px solid ${color}` }}
                  >
                    {p.name}
                  </th>
                  {cols.map((a) => {
                    const hit = sets.filter((d) => d.usedBy.includes(a.id));
                    return (
                      <td
                        key={a.id}
                        className="p-0 text-center"
                        title={hit.length ? `${p.name} feeds ${a.label}:\n${hit.map((d) => d.name).join("\n")}` : undefined}
                      >
                        {hit.length > 0 && (
                          <span aria-label="uses this publisher" className="mx-auto block h-3 w-3 rounded-sm" style={{ backgroundColor: color }} />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Wheel: Statehouse in the middle, levels, then publishers, with their data sets on the rim. */
function Wheel({
  visible,
  pubs,
  active,
  lit,
  handlers,
}: {
  visible: Dataset[];
  pubs: Publisher[];
  active: Active | null;
  lit: Lit;
  handlers: NodeHandlers;
}) {
  const S = 1160;
  const C = S / 2;
  const n = visible.length;
  const step = 360 / n;
  const pt = (r: number, deg: number) => {
    const t = (deg * Math.PI) / 180;
    return `${(C + r * Math.cos(t)).toFixed(1)},${(C + r * Math.sin(t)).toFixed(1)}`;
  };
  /** A slice of a ring between two radii and two angles (degrees, clockwise from the top). */
  const wedge = (r0: number, r1: number, a0: number, a1: number) => {
    const big = a1 - a0 > 180 ? 1 : 0;
    return `M${pt(r1, a0)}A${r1},${r1} 0 ${big} 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0},${r0} 0 ${big} 0 ${pt(r0, a0)}Z`;
  };
  /** Text running outward along a spoke; flipped on the left half so it is never upside down. */
  const spoke = (deg: number, r: number) => {
    const norm = ((deg % 360) + 360) % 360;
    return norm > 90 && norm < 270
      ? { x: C - r, y: C, transform: `rotate(${deg + 180} ${C} ${C})`, textAnchor: "end" as const }
      : { x: C + r, y: C, transform: `rotate(${deg} ${C} ${C})`, textAnchor: "start" as const };
  };
  const span = (ids: number[]) => ({ a0: ids[0] * step - 90, a1: (ids[ids.length - 1] + 1) * step - 90 });
  const dim = (on: boolean) => (active && !on ? 0.25 : 1);

  return (
    <div className="mx-auto max-w-[1040px]">
      <svg viewBox={`0 0 ${S} ${S}`} role="group" aria-label="Wheel of publishers and their data sets" className="h-auto w-full">
        {/* Levels of government: the inner ring. */}
        {DATA.levels.map((l) => {
          const ids = visible.flatMap((d, i) => (PUB[d.publisher].level === l.id ? [i] : []));
          if (!ids.length) return null;
          const { a0, a1 } = span(ids);
          return (
            <path key={l.id} d={wedge(98, 120, a0, a1)} fill={LEVEL_COLOR[l.id]} fillOpacity={0.75} stroke="#0d1e2d" strokeWidth={2}>
              <title>{`${l.label}: ${plural(ids.length, "data set")}`}</title>
            </path>
          );
        })}

        {/* Publishers: one slice each, as wide as their data sets. */}
        {pubs.map((p) => {
          const ids = visible.flatMap((d, i) => (d.publisher === p.id ? [i] : []));
          const { a0, a1 } = span(ids);
          const color = LEVEL_COLOR[p.level];
          const on = lit.pub.has(p.id);
          return (
            <g key={p.id} {...handlers("pub", p.id)} role="button" tabIndex={0} opacity={dim(on)} className="cursor-pointer">
              <title>{`${p.name}\n${LEVEL_LABEL[p.level]} publisher of ${plural(ids.length, "data set")} used by Statehouse.\nClick to keep it lit; click again to release.`}</title>
              <path d={wedge(124, 298, a0, a1)} fill={color} fillOpacity={on ? 0.32 : 0.1} stroke={color} strokeOpacity={0.55} />
              <text {...spoke((a0 + a1) / 2, 132)} dominantBaseline="middle" fontSize={11.5} fontWeight={600} className="fill-ink">
                {short(p.name, 28)}
              </text>
            </g>
          );
        })}

        {/* Data sets: the rim. */}
        {visible.map((d, i) => {
          const deg = (i + 0.5) * step - 90;
          const color = colorOf(d);
          const on = lit.ds.has(d.id);
          const [cx, cy] = pt(305, deg).split(",");
          return (
            <g key={d.id} {...handlers("ds", d.id)} role="button" tabIndex={0} opacity={dim(on)} className="cursor-pointer">
              <title>{`${d.name}\nPublisher: ${PUB[d.publisher].name}\nHow it arrives: ${d.arrives}\nUsed by: ${d.usedBy.map((k) => APP[k].label).join(", ")}`}</title>
              <circle cx={cx} cy={cy} r={on ? 5 : 3.5} fill={color} />
              <text {...spoke(deg, 315)} dominantBaseline="middle" fontSize={11.5} className={on ? "fill-white" : "fill-ink-muted"}>
                {short(d.name, 44)}
              </text>
            </g>
          );
        })}

        <circle cx={C} cy={C} r={92} fill="#1a2a3a" stroke="#5bc4f5" strokeWidth={2} />
        <text x={C} y={C - 8} textAnchor="middle" fontSize={22} fontWeight={700} className="fill-ink">
          Statehouse
        </text>
        <text x={C} y={C + 16} textAnchor="middle" fontSize={12} className="fill-ink-muted">
          {DATA.apps.length} apps and families
        </text>
      </svg>
      <p className="mt-2 text-center text-sm text-ink-faint">
        The wheel shows publishers and their data sets. Click one and the line above the wheel says how many apps it feeds.
      </p>
    </div>
  );
}
