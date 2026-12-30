import { useEffect, useRef, useState } from "react";
import { ORG } from "../data/site";
import { VIEWS, type ViewId } from "../lib/view";
import ViewLink from "./ViewLink";
import CopyLink, { copyViewLink } from "./CopyLink";
import MainMenu from "./MainMenu";

type Props = { view: ViewId; onNavigate: (view: ViewId) => void };

/**
 * Sticky header: the fleet's hamburger menu and the name on top, the tab bar beneath. On a phone the tab bar scrolls sideways
 * and keeps the open tab in sight; each tab also ends with Previous / Next (see Pager).
 */
export default function Header({ view, onNavigate }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Bring the open tab to the middle of the strip when it would otherwise be off the edge.
  useEffect(() => {
    const box = strip.current;
    const tab = box?.querySelector<HTMLElement>(`[data-view="${view}"]`);
    if (!box || !tab) return;
    box.scrollTo({ left: tab.offsetLeft - (box.clientWidth - tab.clientWidth) / 2 });
  }, [view]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors ${
        scrolled
          ? "border-steel-500/60 bg-navy-950/95 backdrop-blur"
          : "border-steel-500/30 bg-navy-950/85 backdrop-blur"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-3 sm:pt-4">
        <div className="flex items-center gap-3">
        <MainMenu view={view} onNavigate={onNavigate} onCopyLink={() => void copyViewLink()} />
        <ViewLink view="home" onNavigate={onNavigate} className="flex items-center gap-3" title="Statehouse home">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-md bg-steel-700 text-sm font-bold text-white sm:h-9 sm:w-9"
          >
            SH
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold text-ink">{ORG.name}</span>
            <span className="hidden text-xs text-ink-faint sm:block">Ohio Counties</span>
          </span>
        </ViewLink>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <CopyLink />
          <ViewLink
            view="contact"
            onNavigate={onNavigate}
            className="hidden rounded-md bg-steel-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-steel-600 sm:block"
          >
            Get in touch
          </ViewLink>
        </div>
      </div>

      <nav aria-label="Sections" className="mx-auto max-w-6xl sm:px-3">
        <div
          ref={strip}
          className="flex gap-1 overflow-x-auto px-3 pt-2 [scrollbar-width:none] sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {VIEWS.map((v) => {
            const on = v.id === view;
            return (
              <ViewLink
                key={v.id}
                view={v.id}
                onNavigate={onNavigate}
                current={on}
                className={`shrink-0 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors ${
                  on
                    ? "border-cyan-accent font-semibold text-ink"
                    : "border-transparent text-ink-muted hover:text-cyan-accent"
                }`}
              >
                {v.label}
              </ViewLink>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
