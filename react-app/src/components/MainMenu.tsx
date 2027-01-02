import { useEffect, useRef, useState, type ReactNode } from "react";
import { hrefFor, VIEWS, type ViewId } from "../lib/view";

const GITHUB_REPO_URL = "https://github.com/MikeCostarella/StatehouseHome";
const MY_WEBSITE_URL = "https://mikecostarella.github.io/MyWebSite/";
const OHIO_COUNTIES_URL = "https://mikecostarella.github.io/OhioCounties/";

// Statewide "State of Ohio" projects, surfaced as their own menu section.
// The one list is FleetStandards/templates/ohio-pages.json; keep this in step with it.
const OHIO_PAGES: { label: string; url: string }[] = [
  { label: "Ambulance Services", url: "https://mikecostarella.github.io/OhioAmbulanceServices/" },
  { label: "Animal Facilities", url: "https://mikecostarella.github.io/OhioAnimalFacilities/" },
  { label: "Brownfields", url: "https://mikecostarella.github.io/OhioBrownfields/" },
  { label: "Cannabis Licenses", url: "https://mikecostarella.github.io/OhioCannabisLicenses/" },
  { label: "College Majors", url: "https://mikecostarella.github.io/OhioCollegeMajors/" },
  { label: "Corrections", url: "https://mikecostarella.github.io/OhioCorrections/" },
  { label: "Counties Hub", url: "https://mikecostarella.github.io/OhioCounties/" },
  { label: "Courts", url: "https://mikecostarella.github.io/OhioCourts/" },
  { label: "Data Centers", url: "https://mikecostarella.github.io/OhioDataCenters/" },
  { label: "Elections (ballots)", url: "https://mikecostarella.github.io/OhioElections/" },
  { label: "Farmland", url: "https://mikecostarella.github.io/OhioFarmland/" },
  { label: "Health Insurers", url: "https://mikecostarella.github.io/OhioHealthInsurers/" },
  { label: "Hospitals", url: "https://mikecostarella.github.io/OhioHospitals/" },
  { label: "Income Tax Map", url: "https://mikecostarella.github.io/OhioIncomeTaxes/" },
  { label: "Jurisdictions", url: "https://mikecostarella.github.io/OhioJurisdictions/" },
  { label: "Learning Institutions", url: "https://mikecostarella.github.io/OhioLearningInstitutions/" },
  { label: "Legislation", url: "https://mikecostarella.github.io/OhioLegislation/" },
  { label: "Liquor Permits", url: "https://mikecostarella.github.io/OhioLiquorPermits/" },
  { label: "Population", url: "https://mikecostarella.github.io/OhioPopulation/" },
  { label: "Property Taxes", url: "https://mikecostarella.github.io/OhioPropertyTaxes/" },
  { label: "Public Libraries", url: "https://mikecostarella.github.io/OhioLibraries/" },
  { label: "Public Water Systems", url: "https://mikecostarella.github.io/OhioPublicWaterSystems/" },
  { label: "School Districts", url: "https://mikecostarella.github.io/OhioSchoolDistricts/" },
  { label: "Schools", url: "https://mikecostarella.github.io/OhioSchools/" },
  { label: "Sports Venues", url: "https://mikecostarella.github.io/OhioSportsVenues/" },
  { label: "State Vendors", url: "https://mikecostarella.github.io/OhioStateVendors/" },
  { label: "Townships", url: "https://mikecostarella.github.io/OhioTownships/" },
  { label: "Vehicle Registrations", url: "https://mikecostarella.github.io/OhioVehicleRegistrations/" },
].sort((a, b) => a.label.localeCompare(b.label));

/** What each tab holds, for the hover text. */
const VIEW_HINT: Record<ViewId, string> = {
  home: "The front page: what Statehouse is, the one-minute video and its goals",
  apps: "The families of apps every county gets",
  sources: "Where the data comes from: publisher, data set and app, as a flow, cards, a grid or a wheel",
  audience: "Who the apps are built for",
  process: "How a county's record goes from a conversation to a live site",
  ideas: "Possible future work, posted for discussion: a linked map of each idea's hard parts",
  contact: "Send a note to the person behind Statehouse",
};

interface Props {
  view: ViewId;
  onNavigate: (v: ViewId) => void;
  onCopyLink: () => void;
}

/**
 * Hamburger accordion menu (left of the title), ported from the fleet apps
 * (OhioFarmland src/components/MainMenu.tsx; FleetStandards: main-menu). Sections: View,
 * Tools, My Ohio Pages, and Links. Each section header is a collapsible toggle; the collapsed
 * set persists while the page is open. Opens on click; closes on outside click / Escape.
 */
export default function MainMenu(p: Props) {
  const [open, setOpen] = useState(false);
  // Open compact by default: every section collapsed except "View".
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set(["Tools", "My Ohio Pages", "Links"]));
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocMouseDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggleSection = (name: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  const act = (fn: () => void) => () => {
    fn();
    setOpen(false);
  };

  // Collapsible section: a toggle header + its items (hidden when collapsed).
  const Section = ({ title, children }: { title: string; children: ReactNode }) => {
    const isOpen = !collapsed.has(title);
    return (
      <>
        <button
          type="button"
          className="menu-section-label menu-section-toggle"
          aria-expanded={isOpen}
          title={isOpen ? `Collapse ${title}` : `Expand ${title}`}
          onClick={() => toggleSection(title)}
        >
          <span>{title}</span>
          <span className="menu-chevron" aria-hidden="true">{isOpen ? "▾" : "▸"}</span>
        </button>
        {isOpen && children}
      </>
    );
  };

  const Ext = ({ label, url }: { label: string; url: string }) => (
    <a role="menuitem" className="menu-item menu-link" href={url} target="_blank" rel="noreferrer" title={`Open ${label} in a new tab`} onClick={() => setOpen(false)}>
      {label} &#8599;
    </a>
  );

  return (
    <div id="main-menu" ref={ref}>
      <button id="main-menu-btn" type="button" aria-label="Menu" title="Menu: the sections of this site, tools, and links to the Ohio apps" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="menu-bars" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      {open && (
        <div id="main-menu-dropdown" role="menu">
          {/* Statehouse Home is always the first menu item (FleetStandards: statehouse-home). Here it is this site's own front page. */}
          <a
            role="menuitem"
            className="menu-item menu-link"
            href={hrefFor("home")}
            title="Back to the front page of this site"
            onClick={(e) => {
              e.preventDefault();
              p.onNavigate("home");
              setOpen(false);
            }}
          >
            Statehouse Home
          </a>
          <Section title="View">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                role="menuitemradio"
                aria-checked={p.view === v.id}
                className={`menu-item${p.view === v.id ? " active" : ""}`}
                title={VIEW_HINT[v.id]}
                onClick={act(() => p.onNavigate(v.id))}
              >
                {v.label}
              </button>
            ))}
          </Section>

          <Section title="Tools">
            <button type="button" role="menuitem" className="menu-item" title="Copy a link to exactly this view (the tab, and on Data sources the display and the box you clicked) to send to someone" onClick={act(p.onCopyLink)}>
              Copy a link to this view
            </button>
            <Ext label="Explore the county map" url={OHIO_COUNTIES_URL} />
            <Ext label="Explore the statewide dashboard" url={OHIO_COUNTIES_URL + "?view=dashboard"} />
          </Section>

          <Section title="My Ohio Pages">
            {OHIO_PAGES.map((pg) => (
              <Ext key={pg.url} label={pg.label} url={pg.url} />
            ))}
          </Section>

          <Section title="Links">
            <Ext label="GitHub Actions" url={`${GITHUB_REPO_URL}/actions`} />
            <Ext label="GitHub Repository" url={GITHUB_REPO_URL} />
            <Ext label="MyWebSite" url={MY_WEBSITE_URL} />
            <Ext label="Ohio Counties" url={OHIO_COUNTIES_URL} />
          </Section>
        </div>
      )}
    </div>
  );
}
