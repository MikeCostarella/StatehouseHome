/**
 * Future ideas: possible enhancements put up for discussion, not announcements.
 *
 * Each idea is a set of rows of boxes plus the links between boxes. `pairs` is keyed
 * "<id>|<id>" and holds the sentence shown when either box is selected. The working write-up
 * for an idea, with internal notes, lives in C:\projects\Statehouse\design\<id>.md; this file
 * is the public, shorter copy. Change both together.
 */

export type IdeaItem = {
  id: string;
  /** Small label above the title: "Stop 2", "Challenge 1". */
  label: string;
  title: string;
  /** One short line under the title on the box. */
  sub?: string;
  body: string;
  facts?: [string, string][];
  /** Small badge on the box. */
  tag?: string;
};

export type IdeaGroup = {
  id: string;
  heading: string;
  kicker: string;
  lede: string;
  /** Heading over this group's entries in the detail panel: "Linked challenges". */
  linkedLabel: string;
  items: IdeaItem[];
};

export type Idea = {
  id: string;
  title: string;
  status: string;
  updated: string;
  summary: string[];
  groups: IdeaGroup[];
  pairs: Record<string, string>;
  /** The box shown selected on a wide screen before anything is clicked. */
  defaultPick: string;
  sources: { label: string; url: string }[];
  note: string;
};

export const IDEAS_INTRO = {
  eyebrow: "Future ideas",
  heading: "Ideas we are thinking through in public",
  lede:
    "Possible future work, posted for discussion before anything is built. Nothing here is a " +
    "product or a promise. Tell us what we have wrong.",
  hint: "Hover or tap a box. Everything linked to it lights up and the panel says why. Click to keep it lit; Copy link then carries your selection.",
  cta: "Join the discussion",
};

const CUSTODY: Idea = {
  id: "custody-front-door",
  title: "One front door for finding a person in Ohio custody",
  status: "Discussion draft",
  updated: "31 Dec 2026",
  summary: [
    "Ohio has no single custody system. In one case a person can pass through a city lockup, a county jail, another county's rented bed and a state prison, and each stop keeps its own records.",
    "Could one page answer \"where is this person right now, and how do I reach that facility?\" The search box is the easy part. This map shows the hard parts.",
  ],
  defaultPick: "county",
  groups: [
    {
      id: "journey",
      heading: "The custody journey",
      kicker: "Who holds the person",
      lede: "Six stops on the usual path, in order, and two that sit off it.",
      linkedLabel: "Linked custody stops",
      items: [
        { id: "lockup", label: "Stop 1", title: "Arrest and city lockup", sub: "Police holding cell, hours", body: "After arrest a person may sit in a city or township holding cell, or a hospital, before any jail has a record.", facts: [["Held by", "City or township police"], ["Public lookup", "Usually none. Call the department."]] },
        { id: "county", label: "Stop 2", title: "County jail booking", sub: "Sheriff, days to months", body: "Almost every case starts here. Each of the 88 sheriffs runs a jail on software of the sheriff's own choosing, and decides how, or whether, to publish a roster.", facts: [["Held by", "Elected county sheriff"], ["Public lookup", "Varies: searchable roster, daily PDF, or phone only"]] },
        { id: "rented", label: "Stop 3", title: "Rented bed or regional jail", sub: "Another county or a joint board", body: "Counties rent beds from each other, and some share a regional jail. A person held on one county's case can physically be in another county.", facts: [["Held by", "Another sheriff, or a multi-county board"], ["Public lookup", "The holding facility's roster, if it has one"]] },
        { id: "moves", label: "Stop 4", title: "Court and medical moves", sub: "Transport, hospital, hearings", body: "Hearings, hospital trips and the ride to a state reception center all move the person. The record often still names the last building.", facts: [["Public lookup", "None for the move itself"]] },
        { id: "prison", label: "Stop 5", title: "State prison", sub: "ODRC, a year or more", body: "The one stop with a single statewide system and a public search.", facts: [["Held by", "Ohio Department of Rehabilitation and Correction (ODRC)"], ["Public lookup", "ODRC offender search; VINE"]] },
        { id: "release", label: "Stop 6", title: "Release and supervision", sub: "Bond, parole, halfway house", body: "People leave on bond, on a judge's order, at the end of a sentence, or to another agency, at any hour.", facts: [["Public lookup", "VINE alerts; ODRC search for state supervision"]] },
        { id: "juvenile", label: "Off path", title: "Juvenile facility", sub: "Youth Services, juvenile courts", body: "Youth are held in state Youth Services facilities or county juvenile detention. Their records are confidential.", facts: [["Public lookup", "None. VINE serves registered victims."]] },
        { id: "federal", label: "Off path", title: "Federal hold", sub: "Marshals, ICE, Bureau of Prisons", body: "Federal detainees are often kept in rented county jail beds or a private prison.", facts: [["Public lookup", "Federal locators only"]] },
      ],
    },
    {
      id: "challenge",
      heading: "The six challenges",
      kicker: "What makes it hard",
      lede: "Each one bites at particular stops.",
      linkedLabel: "Linked challenges",
      items: [
        { id: "identity", label: "Challenge 1", title: "No shared identity", sub: "No public number follows the person", body: "Tracking one person across stops means knowing two booking records are the same person. Nothing public does that. A false match shows the wrong person as jailed; a missed match loses the person at transfer." },
        { id: "systems", label: "Challenge 2", title: "Many systems, no standard", sub: "One integration per facility", body: "Jail management systems are not linked statewide. Each jail buys its own, and the same field means different things from one to the next." },
        { id: "timeliness", label: "Challenge 3", title: "Timeliness and transfers", sub: "Stale can be worse than missing", body: "Custody changes by the hour. Right after arrest, during a transfer and at release, the data is weakest and the need is greatest." },
        { id: "law", label: "Challenge 4", title: "Law and privacy", sub: "Every exception at once", body: "An adult jail roster is generally public, but a statewide view inherits every exception: juveniles, sealed records, protected witnesses, federal detainees, health information." },
        { id: "governance", label: "Challenge 5", title: "Governance and funding", sub: "No clear owner", body: "Sheriffs are independently elected. Several state agencies each hold a piece. Interfaces cost money every year, and someone must answer for errors." },
        { id: "harm", label: "Challenge 6", title: "Harm from bad records", sub: "Wrong, stale or over-exposed", body: "One search now reaches every jail: arrests that never became convictions, scraping by mugshot sites, abusers locating a partner, victims trusting a late record." },
      ],
    },
    {
      id: "tool",
      heading: "What exists today",
      kicker: "Who can see what",
      lede: "Five existing sources. None covers the whole journey.",
      linkedLabel: "Linked existing sources",
      items: [
        { id: "vine", label: "Public", title: "VINE (VINELink)", sub: "Victim notification", body: "The Attorney General's victim notification service. It collects from jail booking systems and sends alerts on release and transfer. It is the closest thing to a front door, built for victims: status and alerts, not a full picture." },
        { id: "odrc", label: "Public", title: "ODRC offender search", sub: "State prison and supervision", body: "A public search of people in state prison or under state supervision. It says nothing about the county jail where almost every case starts." },
        { id: "roster", label: "Public, uneven", title: "County jail rosters", sub: "Search, daily PDF, or phone", body: "Many counties publish a roster online or as a daily PDF. Cuyahoga had no public search as of December 2024 because its jail system was too old to support one." },
        { id: "justice", label: "Not public", title: "OHLEG and Ohio Courts Network", sub: "Law enforcement and courts only", body: "Law enforcement and courts have a wider view through these systems. Neither is open to families, and their data cannot be republished." },
        { id: "census", label: "Counts only", title: "State jail census", sub: "Annual totals, no people", body: "The state's jail inspectors collect an annual census from every jail: population, length of stay, pretrial share. Totals only." },
      ],
    },
    {
      id: "step",
      heading: "A realistic path",
      kicker: "What to build, in order",
      lede: "A locator, not a record system. The first two steps need no personal data.",
      linkedLabel: "Linked build steps",
      items: [
        { id: "s1", label: "Step 1", title: "Publish the facility directory", tag: "Can start now", body: "Every jail, prison and holding facility in the state with its phone number, roster link and visiting rules. Useful on day one." },
        { id: "s2", label: "Step 2", title: "Hand off before centralizing", tag: "Can start now", body: "One search box that hands off to the ODRC search, VINELink and each county's own roster, and says to call where there is none. No personal data is stored." },
        { id: "s3", label: "Step 3", title: "Build on the feed that exists", tag: "Needs a state owner", body: "Work with the Attorney General and the sheriffs on the booking feeds jails already send to VINE, instead of building new ones." },
        { id: "s4", label: "Step 4", title: "Set a minimum record", tag: "Needs a state owner", body: "Name, age, holding facility, booking time, custody status, last-updated time. No charges, photos or history." },
        { id: "s5", label: "Step 5", title: "Get authority in writing", tag: "Needs a state owner", body: "A statute or standard agreement that names the owner, covers sealed records, and sets how long records are kept." },
        { id: "s6", label: "Step 6", title: "Pilot with willing sheriffs", tag: "Needs a state owner", body: "A handful of counties on different software, before the state commits." },
      ],
    },
  ],
  pairs: {
    "identity|lockup": "Booked under whatever name the person gives.",
    "identity|county": "The jail issues its own booking number. Aliases and misspellings enter here.",
    "identity|rented": "A second jail issues a second number. Nothing public ties the two.",
    "identity|prison": "The state number is assigned only on arrival and does not carry the county numbers.",
    "identity|release": "A later re-arrest starts a new booking number.",
    "systems|lockup": "Police records software, not a jail system.",
    "systems|county": "Each sheriff's own system and vendor.",
    "systems|rented": "Two vendors' systems have to agree on one person.",
    "systems|prison": "One statewide system. The easiest stop to connect.",
    "timeliness|lockup": "Hours can pass before any jail record exists.",
    "timeliness|county": "Booking can take hours, and a nightly export is up to a day stale.",
    "timeliness|rented": "The home county's roster may still list a person who is elsewhere.",
    "timeliness|moves": "The record names one building while the person is in a van, a courtroom or a hospital.",
    "timeliness|release": "A stale \"in custody\" misleads a victim. An early \"released\" misleads a family.",
    "law|county": "Most people here are pretrial. Records sealed later must come down everywhere.",
    "law|moves": "The reason for a medical move is protected.",
    "law|release": "Once a record is sealed, official sources must stop showing it.",
    "law|juvenile": "Confidential. Leave out.",
    "law|federal": "Federal rules limit what a local jail may say. Point to the federal locator.",
    "governance|lockup": "Cities and townships. No statewide reporting line.",
    "governance|county": "Independently elected sheriffs. Taking part would be voluntary.",
    "governance|rented": "Joint boards and county-to-county contracts.",
    "governance|prison": "A single state agency. The one stop with a clear owner.",
    "governance|federal": "Federal agencies. The state cannot require a feed.",
    "harm|county": "A searchable arrest record follows a person even if charges are dropped.",
    "harm|release": "The hour of release helps a victim plan and helps an abuser wait outside.",
    "harm|juvenile": "Exposing a minor's custody is the most serious version of this harm.",
    "vine|county": "Collects from county jail booking systems. Status and alerts only.",
    "vine|prison": "Covers state prisons.",
    "vine|release": "Release notification is its main purpose.",
    "vine|juvenile": "Covers Youth Services facilities for registered victims.",
    "odrc|prison": "Its whole scope.",
    "odrc|release": "Shows people under state supervision after prison.",
    "roster|county": "Where one exists. Format differs in every county.",
    "roster|rented": "Each regional facility publishes its own, if any.",
    "justice|county": "Justice users can see jail bookings. The public cannot.",
    "justice|prison": "Justice users can see state inmate data.",
    "census|county": "Annual counts from every jail. No names.",
    "s1|systems": "Needs no integration. It is a list of places, not people.",
    "s1|governance": "Needs no one's permission. Everything in it is already published.",
    "s1|harm": "Carries no personal data.",
    "s1|roster": "Lists every county's roster link in one place.",
    "s2|systems": "Uses each source as it is.",
    "s2|identity": "The searcher does the matching, looking at each source's own result.",
    "s2|harm": "Personal data stays at the source. Nothing new to scrape.",
    "s2|odrc": "One of the sources it hands off to.",
    "s2|roster": "Hands off to each county roster where one exists.",
    "s2|vine": "Hands off to VINELink for status and alerts.",
    "s3|vine": "The feed in question. Jails already send it.",
    "s3|systems": "One existing feed in place of more than 100 new ones.",
    "s3|timeliness": "The feed already runs close to real time.",
    "s3|governance": "Needs agreement from the Attorney General, the sheriffs and the vendor.",
    "s4|systems": "A short common record is a workable first standard.",
    "s4|law": "Leaving out charges and history avoids most exceptions.",
    "s4|harm": "No photos, no charges, current custody only.",
    "s5|governance": "Names the owner and who answers for errors.",
    "s5|law": "Covers sealed records and how long records are kept.",
    "s6|identity": "Surfaces matching errors on real records first.",
    "s6|timeliness": "Shows how stale each vendor's feed really is.",
    "s6|systems": "Tests several vendors at small scale.",
  },
  sources: [
    { label: "Ohio Criminal Sentencing Commission, jail data map (Mar 2025)", url: "https://supremecourt.ohio.gov/docs/Boards/Sentencing/Materials/2025/March/DataMapJails.pdf" },
    { label: "Ohio Criminal Sentencing Commission, data brief", url: "https://www.supremecourt.ohio.gov/Boards/Sentencing/resources/general/dataBrief.pdf" },
    { label: "Ohio Attorney General, VINE", url: "https://ohioattorneygeneral.gov/Individuals-and-Families/Victims/Victim-Notification" },
    { label: "The Marshall Project on Cuyahoga's jail roster (Dec 2024)", url: "https://www.themarshallproject.org/2024/12/17/cuyahoga-county-jail-roster-database-public-access" },
  ],
  note:
    "A discussion draft. It is not legal advice, and Statehouse is independent of the agencies named. " +
    "Points without a linked source are our own reading and may be wrong; corrections are welcome.",
};

export const IDEAS: Idea[] = [CUSTODY];
