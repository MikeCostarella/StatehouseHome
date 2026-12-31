import { useState } from "react";

/**
 * Copies a link to the tab now showing, with no "#" in it (fleet standard copy-link-query):
 * some places a link is pasted cut it off at the "#". Ported from
 * FleetStandards/templates/course-copy-link/CopyLink.tsx. The address here is already in the
 * query form (?view=sources&pick=app.hospitals), so the link is the address itself.
 */
export async function copyViewLink(): Promise<boolean> {
  const link = window.location.origin + window.location.pathname + window.location.search;
  try {
    await navigator.clipboard.writeText(link);
    return true;
  } catch {
    /* clipboard blocked: hand the link over so it can still be copied */
    window.prompt("Copy this link:", link);
    return false;
  }
}

/** The header button. The main menu's "Copy a link to this view" calls copyViewLink too. */
export default function CopyLink() {
  const [done, setDone] = useState(false);
  const copy = async () => {
    if (!(await copyViewLink())) return;
    setDone(true);
    window.setTimeout(() => setDone(false), 1600);
  };
  return (
    <button
      type="button"
      title="Copy a link to the tab you are on, to send to someone. On the Data sources and Future ideas tabs it also carries the box you have clicked, so whoever opens it sees the same thing lit."
      aria-label="Copy a link to this tab"
      onClick={copy}
      className={`inline-flex flex-none items-center gap-1.5 whitespace-nowrap rounded-md border border-white/35 px-2 py-1.5 text-sm text-ink transition-colors hover:bg-white/10 sm:px-3 ${
        done ? "bg-white/10" : ""
      }`}
    >
      <span aria-hidden="true">&#128279;</span>
      <span className={done ? "" : "hidden sm:inline"}>{done ? "Link copied" : "Copy link"}</span>
    </button>
  );
}
