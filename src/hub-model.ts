/**
 * Pure query and indexing helpers over OAKS `HubData` (entity lookups,
 * immediate family extraction, chronological event sorting, and citation deduplication).
 */

import type {
  HubCitation,
  HubData,
  HubEvent,
  HubFamily,
  HubNote,
  HubPerson,
  HubPlace,
  HubSource,
} from '@oaksjs/plugin';

export interface HubLookups {
  peopleById: Map<string, HubPerson>;
  familiesById: Map<string, HubFamily>;
  sourcesById: Map<string, HubSource>;
  resolveEvent: (ref: string | HubEvent) => HubEvent | undefined;
  resolvePlace: (ev: HubEvent) => HubPlace | undefined;
  resolveNote: (ref: string | HubNote) => HubNote | undefined;
  resolveCitation: (ref: string | HubCitation) => HubCitation | undefined;
}

export interface ImmediateFamily {
  parents: HubPerson[];
  spouses: HubPerson[];
  children: HubPerson[];
  siblings: HubPerson[];
}

export interface TimelineEvent {
  event: HubEvent;
  familyPartner?: HubPerson;
}

/** Indexes entities in `HubData` by ID and returns resolvers handling both inline objects and ID refs. */
export function buildLookups(data: HubData): HubLookups {
  const peopleById = new Map<string, HubPerson>(data.people.map((p) => [p.id, p]));
  const familiesById = new Map<string, HubFamily>(data.families.map((f) => [f.id, f]));
  const eventsById = new Map<string, HubEvent>((data.events ?? []).map((e) => [e.id, e]));
  const placesById = new Map<string, HubPlace>((data.places ?? []).map((p) => [p.id, p]));
  const notesById = new Map<string, HubNote>((data.notes ?? []).map((n) => [n.id, n]));
  const sourcesById = new Map<string, HubSource>((data.sources ?? []).map((s) => [s.id, s]));
  const citationsById = new Map<string, HubCitation>((data.citations ?? []).map((c) => [c.id, c]));

  /** Resolves an inline `HubEvent` or event ID reference. */
  const resolveEvent = (ref: string | HubEvent): HubEvent | undefined =>
    typeof ref === 'string' ? eventsById.get(ref) : ref;
  /** Resolves an event's inline `HubPlace` or `placeId` reference. */
  const resolvePlace = (ev: HubEvent): HubPlace | undefined =>
    ev.place ?? (ev.placeId ? placesById.get(ev.placeId) : undefined);
  /** Resolves an inline `HubNote` or note ID reference. */
  const resolveNote = (ref: string | HubNote): HubNote | undefined =>
    typeof ref === 'string' ? notesById.get(ref) : ref;
  /** Resolves an inline `HubCitation` or citation ID reference. */
  const resolveCitation = (ref: string | HubCitation): HubCitation | undefined =>
    typeof ref === 'string' ? citationsById.get(ref) : ref;

  return {
    peopleById,
    familiesById,
    sourcesById,
    resolveEvent,
    resolvePlace,
    resolveNote,
    resolveCitation,
  };
}

/** Collects deduplicated parents, spouses, children, and siblings of `person`. */
export function collectImmediateFamily(person: HubPerson, lookups: HubLookups): ImmediateFamily {
  const { peopleById, familiesById } = lookups;
  const parents: HubPerson[] = [];
  const siblings: HubPerson[] = [];
  const spouses: HubPerson[] = [];
  const children: HubPerson[] = [];

  /** Appends a resolved relative to `arr` unless it is `person` or already listed. */
  const pushUnique = (arr: HubPerson[], id: string | undefined) => {
    if (!id || id === person.id) return;
    const p = peopleById.get(id);
    if (p && !arr.some((x) => x.id === p.id)) arr.push(p);
  };

  for (const fid of person.parentFamilyIds) {
    const fam = familiesById.get(fid);
    if (!fam) continue;
    pushUnique(parents, fam.partner1Id);
    pushUnique(parents, fam.partner2Id);
    for (const cid of fam.childIds) pushUnique(siblings, cid);
  }
  for (const fid of person.spouseFamilyIds) {
    const fam = familiesById.get(fid);
    if (!fam) continue;
    pushUnique(spouses, fam.partner1Id);
    pushUnique(spouses, fam.partner2Id);
    for (const cid of fam.childIds) pushUnique(children, cid);
  }

  return { parents, spouses, children, siblings };
}

/** Returns a fallback sort year for undated events (birth first, death before burial/cremation). */
function undatedEventYear(type: string): number {
  if (type === 'BIRT') return -9999;
  if (type === 'DEAT') return 9998;
  if (type === 'BURI' || type === 'CREM') return 9999;
  return 5000;
}

/** Returns a tiebreaker rank when two events fall on the same date. */
function eventTypeOrder(type: string): number {
  if (type === 'BIRT') return -2;
  if (type === 'CHR' || type === 'BAPM') return -1;
  if (type === 'DEAT') return 1;
  if (type === 'BURI' || type === 'CREM') return 2;
  return 0;
}

/** Gathers personal and spouse-family events for `person` sorted chronologically (birth first, death before burial/cremation). */
export function collectChronologicalEvents(
  person: HubPerson,
  lookups: HubLookups,
): TimelineEvent[] {
  const { familiesById, peopleById, resolveEvent } = lookups;
  const events: TimelineEvent[] = [];

  for (const ref of person.events) {
    const ev = resolveEvent(ref);
    if (ev) events.push({ event: ev });
  }
  for (const fid of person.spouseFamilyIds) {
    const fam = familiesById.get(fid);
    if (!fam) continue;
    const otherId = fam.partner1Id === person.id ? fam.partner2Id : fam.partner1Id;
    const partner = otherId ? peopleById.get(otherId) : undefined;
    for (const ref of fam.events) {
      const ev = resolveEvent(ref);
      if (ev) events.push({ event: ev, familyPartner: partner });
    }
  }

  events.sort((a, b) => {
    const ya = a.event.date?.year ?? undatedEventYear(a.event.type);
    const yb = b.event.date?.year ?? undatedEventYear(b.event.type);
    if (ya !== yb) return ya - yb;
    const ma = a.event.date?.month ?? 0;
    const mb = b.event.date?.month ?? 0;
    if (ma !== mb) return ma - mb;
    const da = a.event.date?.day ?? 0;
    const db = b.event.date?.day ?? 0;
    if (da !== db) return da - db;
    return eventTypeOrder(a.event.type) - eventTypeOrder(b.event.type);
  });

  return events;
}

/** Collects and deduplicates all citations attached to `person` and their timeline events. */
export function collectCitations(
  person: HubPerson,
  events: TimelineEvent[],
  lookups: HubLookups,
): HubCitation[] {
  const citations: HubCitation[] = [];
  const seen = new Set<string>();

  /** Resolves and appends unseen citations from a reference array. */
  const addRefs = (refs?: (string | HubCitation)[]) => {
    for (const ref of refs ?? []) {
      const cit = lookups.resolveCitation(ref);
      if (cit && !seen.has(cit.id)) {
        seen.add(cit.id);
        citations.push(cit);
      }
    }
  };

  addRefs(person.citations);
  for (const { event } of events) addRefs(event.citations);
  return citations;
}

/** Returns deduplicated media IDs for `person`, placing `primaryMediaId` first when present. */
export function getOrderedMediaIds(person: HubPerson): string[] {
  const ordered: string[] = [];
  const seen = new Set<string>();
  const add = (mid: string | undefined) => {
    if (!mid || seen.has(mid)) return;
    seen.add(mid);
    ordered.push(mid);
  };
  add(person.primaryMediaId);
  for (const mid of person.mediaIds) {
    add(mid);
  }
  return ordered;
}
