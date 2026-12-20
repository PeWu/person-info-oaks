import type { HubData, HubEvent, HubPerson } from '@oaksjs/plugin';
import { describe, expect, it } from 'vitest';
import {
  buildLookups,
  collectChronologicalEvents,
  collectCitations,
  collectImmediateFamily,
  getOrderedMediaIds,
} from './hub-model.js';

function makePerson(id: string, full: string, overrides: Partial<HubPerson> = {}): HubPerson {
  return {
    id,
    primaryName: { full },
    sex: 'U',
    events: [],
    parentFamilyIds: [],
    spouseFamilyIds: [],
    mediaIds: [],
    ...overrides,
  };
}

describe('collectChronologicalEvents', () => {
  it('sorts events by year, month, and day', () => {
    const events: HubEvent[] = [
      { id: 'e3', type: 'RESI', date: { year: 1950, month: 6, day: 20 } },
      { id: 'e1', type: 'RESI', date: { year: 1950, month: 6, day: 2 } },
      { id: 'e2', type: 'RESI', date: { year: 1950, month: 6, day: 11 } },
      { id: 'e0', type: 'RESI', date: { year: 1950, month: 2, day: 28 } },
    ];
    const person = makePerson('p1', 'Alice', { events });
    const lookups = buildLookups({ people: [person], families: [] });

    const sorted = collectChronologicalEvents(person, lookups);
    expect(sorted.map((item) => item.event.id)).toEqual(['e0', 'e1', 'e2', 'e3']);
  });

  it('orders undated BIRT first and undated DEAT before BURI and CREM', () => {
    const events: HubEvent[] = [
      { id: 'buri', type: 'BURI' },
      { id: 'crem', type: 'CREM' },
      { id: 'deat', type: 'DEAT' },
      { id: 'resi', type: 'RESI' },
      { id: 'birt', type: 'BIRT' },
    ];
    const person = makePerson('p1', 'Bob', { events });
    const lookups = buildLookups({ people: [person], families: [] });

    const sorted = collectChronologicalEvents(person, lookups);
    expect(sorted.map((item) => item.event.type)).toEqual(['BIRT', 'RESI', 'DEAT', 'BURI', 'CREM']);
  });

  it('orders same-day DEAT before BURI and includes spouse family events with partner', () => {
    const spouse = makePerson('p2', 'Jane Doe');
    const person = makePerson('p1', 'John Doe', {
      spouseFamilyIds: ['f1'],
      events: [
        { id: 'buri', type: 'BURI', date: { year: 1980, month: 4, day: 10 } },
        { id: 'deat', type: 'DEAT', date: { year: 1980, month: 4, day: 10 } },
      ],
    });
    const data: HubData = {
      people: [person, spouse],
      families: [
        {
          id: 'f1',
          partner1Id: 'p1',
          partner2Id: 'p2',
          childIds: [],
          events: [{ id: 'marr', type: 'MARR', date: { year: 1940, month: 5, day: 1 } }],
        },
      ],
    };
    const lookups = buildLookups(data);

    const sorted = collectChronologicalEvents(person, lookups);
    expect(sorted.map((item) => item.event.id)).toEqual(['marr', 'deat', 'buri']);
    expect(sorted[0]?.familyPartner?.id).toBe('p2');
  });
});

describe('collectImmediateFamily & collectCitations', () => {
  it('deduplicates relatives and excludes the person themselves', () => {
    const p1 = makePerson('p1', 'Child', { parentFamilyIds: ['f1'], spouseFamilyIds: ['f2'] });
    const dad = makePerson('dad', 'Dad');
    const mom = makePerson('mom', 'Mom');
    const sib = makePerson('sib', 'Sibling');
    const spouse = makePerson('sp', 'Spouse');
    const kid = makePerson('kid', 'Kid');
    const data: HubData = {
      people: [p1, dad, mom, sib, spouse, kid],
      families: [
        {
          id: 'f1',
          partner1Id: 'dad',
          partner2Id: 'mom',
          childIds: ['p1', 'sib', 'sib'],
          events: [],
        },
        { id: 'f2', partner1Id: 'p1', partner2Id: 'sp', childIds: ['kid'], events: [] },
      ],
    };
    const lookups = buildLookups(data);
    const family = collectImmediateFamily(p1, lookups);
    expect(family.parents.map((p) => p.id)).toEqual(['dad', 'mom']);
    expect(family.siblings.map((p) => p.id)).toEqual(['sib']);
    expect(family.spouses.map((p) => p.id)).toEqual(['sp']);
    expect(family.children.map((p) => p.id)).toEqual(['kid']);
  });

  it('deduplicates citations across person and timeline events', () => {
    const person = makePerson('p1', 'Alice', {
      citations: ['c1', 'c2'],
      events: [{ id: 'e1', type: 'BIRT', citations: ['c2', 'c3'] }],
    });
    const data: HubData = {
      people: [person],
      families: [],
      citations: [
        { id: 'c1', page: 'p. 1' },
        { id: 'c2', page: 'p. 2' },
        { id: 'c3', page: 'p. 3' },
      ],
    };
    const lookups = buildLookups(data);
    const events = collectChronologicalEvents(person, lookups);
    const citations = collectCitations(person, events, lookups);
    expect(citations.map((c) => c.id)).toEqual(['c1', 'c2', 'c3']);
  });
});

describe('getOrderedMediaIds', () => {
  it('places primaryMediaId first and deduplicates mediaIds', () => {
    const person = makePerson('p1', 'Ada', {
      primaryMediaId: 'm2',
      mediaIds: ['m1', 'm2', 'm3', 'm1'],
    });
    expect(getOrderedMediaIds(person)).toEqual(['m2', 'm1', 'm3']);
  });

  it('includes primaryMediaId even when not listed in mediaIds', () => {
    const person = makePerson('p1', 'Ada', {
      primaryMediaId: 'm0',
      mediaIds: ['m1', 'm2'],
    });
    expect(getOrderedMediaIds(person)).toEqual(['m0', 'm1', 'm2']);
  });
});
