import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Goals from "./components/Goals";
import Apps from "./components/Apps";
import DataSources from "./components/DataSources";
import Audience from "./components/Audience";
import Process from "./components/Process";
import Ideas from "./components/Ideas";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Pager from "./components/Pager";
import { ANCHORS, hrefFor, targetFromLocation, type ViewId } from "./lib/view";

/** After a tab change: go to the top, or to a named element inside the tab. */
const TOP = "__top";

export default function App() {
  const first = useRef(targetFromLocation());
  const [view, setView] = useState<ViewId>(first.current.view);
  const scrollTo = useRef<string | undefined>(first.current.scrollTo);

  const go = useCallback((next: ViewId, element?: string) => {
    scrollTo.current = element ?? TOP;
    setView(next);
    window.history.pushState(null, "", hrefFor(next));
  }, []);

  // An old #anchor link lands on the right tab; tidy the address to the ?view= form.
  useEffect(() => {
    if (window.location.hash) window.history.replaceState(null, "", hrefFor(first.current.view));
  }, []);

  // Back / Forward.
  useEffect(() => {
    const onPop = () => {
      const t = targetFromLocation();
      scrollTo.current = t.scrollTo;
      setView(t.view);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Buttons inside the page that point at a section (#contact and the like) switch tabs.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      const t = a && ANCHORS[(a.getAttribute("href") ?? "").slice(1)];
      if (!t) return;
      e.preventDefault();
      go(t.view, t.scrollTo);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [go]);

  useEffect(() => {
    const where = scrollTo.current;
    scrollTo.current = undefined;
    if (where === TOP) window.scrollTo(0, 0);
    else if (where) document.getElementById(where)?.scrollIntoView();
  }, [view]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-steel-700 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Header view={view} onNavigate={go} />
      <main id="main" className="min-h-[70vh]">
        {view === "home" && (
          <>
            <Hero />
            <Goals />
          </>
        )}
        {view === "apps" && <Apps />}
        {view === "sources" && <DataSources />}
        {view === "audience" && <Audience />}
        {view === "process" && <Process />}
        {view === "ideas" && <Ideas />}
        {view === "contact" && <Contact />}
        <Pager view={view} onNavigate={go} />
      </main>
      <Footer />
    </>
  );
}
