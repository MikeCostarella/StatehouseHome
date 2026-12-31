/**
 * The home page is split into tabs. One tab shows at a time; the address carries which one as
 * ?view=<id> (no "#"), so any tab's link can be copied and sent. "home" is the bare address.
 *
 * Older links used in-page anchors (#contact, #apps, #video ...). ANCHORS maps each to its tab so
 * those links, and the buttons inside the page that still use them, keep working.
 */
export const VIEWS = [
  { id: "home", label: "Home" },
  { id: "apps", label: "What we build" },
  { id: "sources", label: "Data sources" },
  { id: "audience", label: "Who it's for" },
  { id: "process", label: "How it works" },
  { id: "ideas", label: "Future ideas" },
  { id: "contact", label: "Contact" },
] as const;

export type ViewId = (typeof VIEWS)[number]["id"];

/** A tab, and optionally the element inside it to scroll to. */
export type Target = { view: ViewId; scrollTo?: string };

export const ANCHORS: Record<string, Target> = {
  top: { view: "home" },
  video: { view: "home", scrollTo: "video" },
  goals: { view: "home", scrollTo: "goals" },
  apps: { view: "apps" },
  "data-sources": { view: "sources" },
  audience: { view: "audience" },
  process: { view: "process" },
  ideas: { view: "ideas" },
  contact: { view: "contact" },
};

const isView = (v: string | null): v is ViewId => VIEWS.some((x) => x.id === v);

/** Which tab the current address asks for: ?view= first, then an old #anchor, else home. */
export function targetFromLocation(): Target {
  const v = new URLSearchParams(window.location.search).get("view");
  if (isView(v)) return { view: v };
  const hash = window.location.hash.replace(/^#\/?/, "");
  return ANCHORS[hash] ?? { view: "home" };
}

/** The address of a tab, relative to wherever the site is served from. */
export function hrefFor(view: ViewId): string {
  return view === "home" ? window.location.pathname : `${window.location.pathname}?view=${view}`;
}
