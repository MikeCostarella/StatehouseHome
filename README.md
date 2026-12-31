# StatehouseHome

The public front door for the [Statehouse](../Statehouse/) project — a single-page
site that explains what the Ohio county public-records fleet is for, what it
publishes, and how to get in touch about a county or a dataset.

**Live site:** https://mikecostarella.github.io/StatehouseHome/

Created by Mike Costarella, Costarella Innovations, LLC.

## What's here

```
StatehouseHome/
├─ .github/workflows/deploy.yml   GitHub Pages deploy (builds react-app/)
└─ react-app/
   └─ src/
      ├─ data/site.ts             ALL page copy and links — edit this, not the components
      ├─ components/              Header, Hero, Goals, Apps, Audience, Process, Contact, Footer
      ├─ index.css                Tailwind v4 + fleet design tokens
      └─ App.tsx                  Section order
```

Same stack as the rest of the fleet — **Vite + React + TypeScript**, deployed to
GitHub Pages — plus **Tailwind CSS v4** for layout. The fleet palette (dark navy,
cyan accent, Segoe UI) is redeclared as Tailwind theme tokens in
`src/index.css`, so this page reads as the same product as OhioCounties and the
per-county apps.

## Run it

```powershell
cd C:\projects\StatehouseHome\react-app
npm install
npm run dev
```

Vite prints a URL — usually <http://localhost:5173/StatehouseHome/>.

```powershell
npm run typecheck   # tsc --noEmit
npm run build       # production build to dist/
npm run preview     # serve the production build
```

## Editing the content

Everything a visitor reads lives in **`react-app/src/data/site.ts`** — the hero,
the four goals, the app catalogue, the audience blocks, the three process steps,
the contact copy, and the stat tiles. The components are layout only, so copy
changes never require touching JSX.

Two things worth knowing:

- **`CONTACT_EMAIL`** at the top of `site.ts` is where the contact form's
  `mailto:` lands. It is currently `costarellainnovationsllc@gmail.com`.
  Changing that one constant redirects the form, the sidebar link, and the
  footer link together.
- **The `STATS` tiles are hand-maintained.** "300+ applications published" tracks
  the fleet manifest; update it when the count moves meaningfully.

## Tabs

The page is split into tabs (Home, What we build, Data sources, Who it's for,
How it works, Future ideas, Contact) so no tab is long. The list and the address of each tab
are in `react-app/src/lib/view.ts`: a tab is `?view=<id>` on the same page
(`?view=sources`, `?view=contact`), with no `#`, so any tab's link can be
copied. Older `#contact`-style links still land on the right tab. On a phone
the tab bar scrolls sideways, and every tab ends with Previous / Next.

## Future ideas

The Future ideas tab (`?view=ideas`, `components/Ideas.tsx`) posts possible
enhancements for discussion. Each idea is a linked map: rows of boxes, where
hovering or clicking one lights the boxes linked to it and a panel explains each
link (a bottom sheet on a phone). Content is `react-app/src/data/ideas.ts`: add
an idea to `IDEAS` there. It is the public, shorter copy of the working write-up
in `C:\projects\Statehouse\design\<idea id>.md`; change both together. The
clicked box rides in the address as `&pick=<id>`, so Copy link carries it.

## Main menu

The hamburger at the left of the header is the fleet's accordion menu
(`components/MainMenu.tsx`, ported from OhioFarmland): View (the tabs), Tools,
My Ohio Pages and Links. The My Ohio Pages list follows
`C:\projects\FleetStandards\templates\ohio-pages.json`; add a new statewide
app there first, then here.

## The data sources diagram

The "Where the data comes from" section (`components/DataSources.tsx`) draws
publisher, data set and app from `react-app/src/data/dataLineage.json`. That
file is generated: edit `C:\projects\Statehouse\data\data-lineage.json`, then
run (PowerShell or cmd)
`cd C:\projects\Statehouse; python scripts\sync-data-lineage.py --apply`.
The section's heading and notes are `DATA_SOURCES` in `site.ts`.

## The contact form

No backend, no third-party form handler. The form validates client-side, then
composes a `mailto:` link with the message plus the sender's details in the body
and hands off to the visitor's own mail client. Nothing a visitor types leaves
the page until they press send themselves.

## Visit count

The page counts visits, and nothing else. `src/lib/count.ts` (ported from
OhioPropertyTaxes) tells the fleet's GoatCounter site that the page was opened: a
fixed name, `/StatehouseHome`, with no cookies and nothing from the address or
the contact form. Video plays and form sends are not counted. It only runs on
the live site, never in a local build.

The trade-off is the usual one for `mailto:`: visitors on webmail without a
registered mail handler will get nothing when they submit. The sidebar shows the
plain address for exactly that case. If enquiry volume ever justifies it, swap
`buildMailto()` in `src/components/Contact.tsx` for a POST to a form endpoint —
the validation and markup stay as they are.

## Deploying

Pushing to `main` triggers `.github/workflows/deploy.yml`. Set
**Settings → Pages → Source** to "GitHub Actions" once, after the repo is
published.

`vite.config.ts` sets `base: "/StatehouseHome/"` to match the Pages path. If the
site ever moves to a custom domain, that base has to change to `"/"`.

## Publishing this repo

Git mutations run natively on Mike's machine, per the fleet convention:

```powershell
cd C:\projects\StatehouseHome
git init -b main
git add .
git commit -m "Add StatehouseHome public home page"
gh repo create MikeCostarella/StatehouseHome --public --source . --push
```

Then add it to `Statehouse\data\repos.manifest.json` as category `meta` so
`status.ps1` and StatehouseUI see it.
