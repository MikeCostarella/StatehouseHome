/**
 * Visit counter, ported from OhioPropertyTaxes (src/lib/count.ts). The site is plain files on
 * GitHub Pages, which keeps no count, so the page tells a GoatCounter site
 * (costarellainnovationsllc.goatcounter.com, one for the whole fleet) that it was opened.
 *
 * What is sent is a fixed name and nothing from the address: "/StatehouseHome". Nothing from
 * the contact form, and nothing about the video. GoatCounter's own script is not loaded; this
 * calls its counting address directly (https://www.goatcounter.com/help/pixel). No cookies.
 */
const ENDPOINT = "https://costarellainnovationsllc.goatcounter.com/count";
const APP = "/StatehouseHome";
/** Only the published site counts: not a local build, and not a copy served somewhere else. */
const LIVE_HOST = "mikecostarella.github.io";

/** Where the visitor came from, without its query string. */
export function cleanReferrer(ref: string, ownOrigin: string): string {
  try {
    const u = new URL(ref);
    return u.origin === ownOrigin ? "" : u.origin + u.pathname;
  } catch {
    return "";
  }
}

/** The counting address for a visit (no event) or a named event. This page counts visits only. */
export function countUrl(event: string | null, referrer: string, rnd: string): string {
  const q = new URLSearchParams({ p: event ? `${APP}/${event}` : APP, t: event ? `Statehouse Home: ${event}` : "Statehouse Home" });
  if (event) q.set("e", "true");
  else if (referrer) q.set("r", referrer);
  q.set("rnd", rnd);
  return `${ENDPOINT}?${q.toString()}`;
}

/** Count a visit, or an event. Never throws and never waits: the app works the same when this fails or is blocked. */
export function count(event: string | null = null): void {
  try {
    if (!import.meta.env.PROD || location.hostname !== LIVE_HOST) return;
    // Automated browsers (tests, link previewers that run scripts) are not visitors.
    if (navigator.webdriver) return;
    const img = new Image();
    // The browser would otherwise add this page's origin as the referrer; the address stays out of it entirely.
    img.referrerPolicy = "no-referrer";
    img.src = countUrl(event, cleanReferrer(document.referrer, location.origin), Math.random().toString(36).slice(2, 8));
  } catch {
    /* counting is never worth an error */
  }
}
