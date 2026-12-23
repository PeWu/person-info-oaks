// @vitest-environment jsdom
import type { HubData, HubPerson } from '@oaksjs/plugin';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from './i18n.js';
import {
  patchPortraits,
  PERSON_INFO_CSS,
  renderPrintDocument,
  renderProfileHtml,
} from './render.js';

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

describe('renderProfileHtml', () => {
  it('uses N.N. fallback for unnamed or whitespace-only names, filters empty alternateNames, and uses h3 for family labels', () => {
    const person = makePerson('p1', '   ', {
      spouseFamilyIds: ['f1'],
      mediaIds: ['m1'],
      alternateNames: [
        { full: '   ', type: 'aka' },
        { full: '  Alias Name  ', type: 'aka' },
      ],
    });
    const partner = makePerson('p2', '  ');
    const hubData: HubData = {
      people: [person, partner],
      families: [
        {
          id: 'f1',
          partner1Id: 'p1',
          partner2Id: 'p2',
          childIds: [],
          events: [{ id: 'marr', type: 'MARR', date: { year: 1930 } }],
        },
      ],
    };

    const html = renderProfileHtml({
      hubData,
      mediaUrls: new Map([['m1', 'data:image/png;base64,AAA=']]),
      activePersonId: 'p1',
      rootPersonId: 'p1',
      locale: 'en',
      settings: DEFAULT_SETTINGS,
      forPrint: false,
    });

    const container = document.createElement('div');
    container.innerHTML = html;

    expect(container.querySelector('.pi-name')?.textContent).toBe('N.N.');
    expect(container.querySelector('img.pi-portrait')?.getAttribute('alt')).toBe('N.N.');
    expect(container.querySelector('.pi-event-title')?.textContent).toBe('Marriage — N.N.');
    expect(container.querySelector('.family-link')?.textContent).toBe('N.N.');
    expect(container.querySelectorAll('.pi-alt-name')).toHaveLength(1);
    expect(container.querySelector('.pi-alt-name')?.textContent).toBe('Alias Name (aka)');
    expect(container.querySelector('h3.pi-family-label')?.textContent).toBe('Spouses & partners');
  });

  it('distinguishes empty state (null activePersonId) from notFound state (missing person)', () => {
    const emptyEn = renderProfileHtml({
      hubData: { people: [], families: [] },
      mediaUrls: new Map(),
      activePersonId: null,
      rootPersonId: null,
      locale: 'en',
      settings: DEFAULT_SETTINGS,
      forPrint: false,
    });
    expect(emptyEn).toContain('Select a person to view their biographical profile.');

    const notFoundEn = renderProfileHtml({
      hubData: { people: [], families: [] },
      mediaUrls: new Map(),
      activePersonId: 'missing-id',
      rootPersonId: 'missing-id',
      locale: 'en',
      settings: DEFAULT_SETTINGS,
      forPrint: false,
    });
    expect(notFoundEn).toContain('Person not found.');

    const notFoundPl = renderProfileHtml({
      hubData: { people: [], families: [] },
      mediaUrls: new Map(),
      activePersonId: 'missing-id',
      rootPersonId: 'missing-id',
      locale: 'pl',
      settings: DEFAULT_SETTINGS,
      forPrint: false,
    });
    expect(notFoundPl).toContain('Nie znaleziono osoby.');
  });

  it('escapes untrusted HTML and single quotes across fields', () => {
    const xss = `<img src=x onerror="alert('xss')">`;
    const person = makePerson(`id'"><`, xss, {
      notes: [{ id: 'n1', text: xss }],
      attributes: [{ type: 'OCCU', value: xss }],
      externalLinks: [{ label: xss, url: `https://example.com/?q='"><` }],
    });
    const html = renderProfileHtml({
      hubData: { people: [person], families: [] },
      mediaUrls: new Map(),
      activePersonId: person.id,
      rootPersonId: person.id,
      locale: 'en',
      settings: DEFAULT_SETTINGS,
      forPrint: false,
    });

    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&#39;');
    expect(html).toContain('&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;');

    const container = document.createElement('div');
    container.innerHTML = html;
    const extBtn = container.querySelector<HTMLButtonElement>('.ext-link-btn');
    expect(extBtn?.getAttribute('title')).toBe(`https://example.com/?q='"><`);
    expect(extBtn?.querySelector('span[aria-hidden="true"]')?.textContent).toBe('↗');
  });

  it('respects showIds, showNotes, showSources, and showCoordinates settings', () => {
    const person = makePerson('p1', 'Ada Lovelace', {
      notes: [{ id: 'n1', text: 'Note text' }],
      citations: [{ id: 'c1', text: 'Citation text' }],
      events: [
        {
          id: 'e1',
          type: 'BIRT',
          place: { id: 'pl1', name: 'London', coordinates: { lat: 51.5074, lng: -0.1278 } },
        },
      ],
    });
    const html = renderProfileHtml({
      hubData: { people: [person], families: [] },
      mediaUrls: new Map(),
      activePersonId: 'p1',
      rootPersonId: 'p1',
      locale: 'en',
      settings: {
        showIds: false,
        showNotes: false,
        showSources: false,
        showCoordinates: false,
      },
      forPrint: false,
    });

    expect(html).not.toContain('pi-badge-mono');
    expect(html).not.toContain('Note text');
    expect(html).not.toContain('Citation text');
    expect(html).not.toContain('51.5074');
    expect(html).toContain('London');
  });

  it('omits empty .pi-event-place divs and avoids url: url duplication in print links', () => {
    const person = makePerson('p1', 'Ada Lovelace', {
      events: [
        { id: 'e1', type: 'BIRT', place: { id: 'pl1', name: '   ' } },
        {
          id: 'e2',
          type: 'DEAT',
          place: { id: 'pl2', name: '   ', coordinates: { lat: 51.5, lng: -0.1 } },
        },
      ],
      externalLinks: [
        { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ada_Lovelace' },
        { label: '', url: 'https://example.org/ada' },
        { label: 'https://example.org/same', url: 'https://example.org/same' },
      ],
    });
    const htmlNoCoords = renderProfileHtml({
      hubData: { people: [person], families: [] },
      mediaUrls: new Map(),
      activePersonId: 'p1',
      rootPersonId: 'p1',
      locale: 'en',
      settings: { ...DEFAULT_SETTINGS, showCoordinates: false },
      forPrint: true,
    });
    const container = document.createElement('div');
    container.innerHTML = htmlNoCoords;
    expect(container.querySelectorAll('.pi-event-place')).toHaveLength(0);

    const links = Array.from(container.querySelectorAll('.pi-print-link')).map(
      (el) => el.textContent,
    );
    expect(links).toEqual([
      'Wikipedia: https://en.wikipedia.org/wiki/Ada_Lovelace',
      'https://example.org/ada',
      'https://example.org/same',
    ]);
  });

  it('orders primaryMediaId first in renderProfileHtml and patchPortraits', () => {
    const person = makePerson('p1', 'Ada Lovelace', {
      primaryMediaId: 'm2',
      mediaIds: ['m1', 'm2', 'm3', 'm1'],
    });
    const html = renderProfileHtml({
      hubData: { people: [person], families: [] },
      mediaUrls: new Map([
        ['m1', 'blob:1'],
        ['m2', 'blob:2'],
        ['m3', 'blob:3'],
      ]),
      activePersonId: 'p1',
      rootPersonId: 'p1',
      locale: 'en',
      settings: DEFAULT_SETTINGS,
      forPrint: false,
    });
    const container = document.createElement('div');
    container.innerHTML = html;
    expect(
      Array.from(container.querySelectorAll<HTMLImageElement>('img.pi-portrait')).map(
        (img) => img.dataset.mediaId,
      ),
    ).toEqual(['m2', 'm1', 'm3']);
  });
});

describe('patchPortraits', () => {
  it('patches portrait images in place without wiping focus or scroll position', () => {
    const person = makePerson('p1', 'Marie Curie', {
      mediaIds: ['m1', 'm2'],
      externalLinks: [{ label: 'Wiki', url: 'https://example.com' }],
    });
    const app = document.createElement('div');
    document.body.appendChild(app);

    app.innerHTML = renderProfileHtml({
      hubData: { people: [person], families: [] },
      mediaUrls: new Map(),
      activePersonId: 'p1',
      rootPersonId: 'other',
      locale: 'en',
      settings: DEFAULT_SETTINGS,
      forPrint: false,
    });

    const btn = app.querySelector<HTMLButtonElement>('#btn-set-root')!;
    btn.focus();
    app.scrollTop = 120;
    expect(document.activeElement).toBe(btn);
    expect(app.querySelectorAll('img.pi-portrait')).toHaveLength(0);

    patchPortraits(
      app,
      person,
      new Map([
        ['m2', 'blob:second'],
        ['m1', 'blob:first'],
      ]),
      'en',
    );

    const imgs = Array.from(app.querySelectorAll<HTMLImageElement>('img.pi-portrait'));
    expect(imgs.map((img) => img.dataset.mediaId)).toEqual(['m1', 'm2']);
    expect(imgs.map((img) => img.getAttribute('src'))).toEqual(['blob:first', 'blob:second']);
    expect(document.activeElement).toBe(btn);
    expect(app.scrollTop).toBe(120);

    app.remove();
  });
});

describe('renderPrintDocument & PERSON_INFO_CSS', () => {
  it('renders standalone print HTML with body sans-serif font, print pagination, and data URLs', () => {
    const person = makePerson('p1', 'Nikola Tesla', { mediaIds: ['m1'] });
    const doc = renderPrintDocument({
      hubData: { people: [person], families: [] },
      mediaUrls: new Map([['m1', 'data:image/png;base64,iVBORw0KGgo=']]),
      activePersonId: 'p1',
      rootPersonId: 'p1',
      locale: 'PL-pl',
      settings: DEFAULT_SETTINGS,
    });

    expect(doc).toContain('<html lang="pl" data-theme="light">');
    expect(doc).toContain('<title>Nikola Tesla — Profil osoby</title>');
    expect(doc).toContain('src="data:image/png;base64,iVBORw0KGgo="');
    expect(doc).toMatch(/body\s*\{[^}]*font-family:/s);
    expect(doc).toContain('@media print');
    expect(doc).toContain('break-inside: avoid');
  });

  it('includes dark-mode hover contrast, print pagination, and narrow-pane overflow rules without duplicate focus-visible', () => {
    expect(PERSON_INFO_CSS).toContain('[data-theme="dark"] .pi-set-root:hover');
    expect(PERSON_INFO_CSS).toContain('color: #0f172a;');
    expect(PERSON_INFO_CSS).toContain('--oaks-surface-solid');
    expect(PERSON_INFO_CSS).toContain('--oaks-text-secondary');
    expect(PERSON_INFO_CSS).toContain('html,\nbody {\n  height: 100%;');
    expect(PERSON_INFO_CSS).toContain('.pi-section + .pi-section');
    expect(PERSON_INFO_CSS).not.toContain('.pi-section-first');
    expect(PERSON_INFO_CSS).toContain('@page {\n  margin: 14mm;');
    expect(PERSON_INFO_CSS).toContain('grid-template-columns: minmax(0, auto) minmax(0, 1fr);');
    expect(PERSON_INFO_CSS).toContain('grid-template-columns: 1fr;');
    expect(PERSON_INFO_CSS).toContain('flex: 1 1 min(200px, 100%);');
    expect(PERSON_INFO_CSS).toContain('@media (max-width: 420px)');
    expect(PERSON_INFO_CSS).toContain('.pi-event-place--named .pi-event-coords');
    expect(PERSON_INFO_CSS).toContain('padding: 16px 16px 32px;');
    expect(PERSON_INFO_CSS).toContain('font-size: 22px;');
    expect(PERSON_INFO_CSS).not.toContain('min-width: 220px');
    expect(PERSON_INFO_CSS).toContain('.pi-scope button:focus-visible');
    expect(PERSON_INFO_CSS.match(/focus-visible/g)?.length).toBe(4);

    const printBlock = PERSON_INFO_CSS.slice(PERSON_INFO_CSS.indexOf('@media print'));
    expect(printBlock).not.toContain('.pi-section {');
    expect(printBlock).not.toContain('.pi-section,');
    expect(printBlock).toContain('.pi-event-place--named .pi-event-coords');
    expect(printBlock).toContain('.pi-event');
    expect(printBlock).toContain('.pi-family-group');
    expect(printBlock).toContain('.pi-sources li');
    expect(printBlock).toContain('.pi-section-title');
    expect(printBlock).toContain('break-after: avoid');
  });

  it('guards missing primaryName safely and renders subtle event coordinates with tooltip', () => {
    const malformedPerson = {
      ...makePerson('p1', ''),
      primaryName: undefined as unknown as HubPerson['primaryName'],
      spouseFamilyIds: ['f1'],
      events: [
        {
          id: 'e1',
          type: 'BIRT',
          place: { id: 'pl1', name: 'Kraków', coordinates: { lat: 50.0647, lng: 19.945 } },
        },
        {
          id: 'e2',
          type: 'DEAT',
          place: { id: 'pl2', name: '   ', coordinates: { lat: 51.5, lng: -0.1 } },
        },
      ],
    };
    const malformedPartner = {
      ...makePerson('p2', ''),
      primaryName: undefined as unknown as HubPerson['primaryName'],
    };
    const hubData: HubData = {
      people: [malformedPerson, malformedPartner],
      families: [
        {
          id: 'f1',
          partner1Id: 'p1',
          partner2Id: 'p2',
          childIds: [],
          events: [{ id: 'marr', type: 'MARR', date: { year: 1920 } }],
        },
      ],
    };

    const html = renderProfileHtml({
      hubData,
      mediaUrls: new Map(),
      activePersonId: 'p1',
      rootPersonId: 'p1',
      locale: 'en',
      settings: DEFAULT_SETTINGS,
      forPrint: false,
    });

    const container = document.createElement('div');
    container.innerHTML = html;

    expect(container.querySelector('.pi-name')?.textContent).toBe('N.N.');
    expect(container.querySelector('.family-link')?.textContent).toBe('N.N.');
    expect(container.querySelectorAll('section.pi-section').length).toBeGreaterThanOrEqual(2);
    expect(container.querySelector('.pi-section-first')).toBeNull();

    const places = Array.from(container.querySelectorAll('.pi-event-place'));
    expect(places).toHaveLength(2);
    expect(places[0]?.classList.contains('pi-event-place--named')).toBe(true);
    expect(places[0]?.getAttribute('title')).toBe('Kraków (50.0647, 19.9450)');
    expect(places[0]?.querySelector('.pi-event-place-name')?.textContent).toBe('Kraków');
    expect(places[0]?.querySelector('.pi-event-coords')?.textContent).toBe('50.0647, 19.9450');

    expect(places[1]?.classList.contains('pi-event-place--named')).toBe(false);
    expect(places[1]?.querySelector('.pi-event-coords')?.textContent).toBe('51.5000, -0.1000');

    const printDoc = renderPrintDocument({
      hubData,
      mediaUrls: new Map(),
      activePersonId: 'p1',
      rootPersonId: 'p1',
      locale: 'en',
      settings: DEFAULT_SETTINGS,
    });
    expect(printDoc).toContain('<title>Person profile</title>');
  });

  it('renders localized EXID attribute labels in EN and PL', () => {
    const person = makePerson('p1', 'Maria Skłodowska', {
      attributes: [{ type: 'EXID', value: 'urn:example:archive:98765' }],
    });
    const hubData: HubData = { people: [person], families: [] };

    const en = document.createElement('div');
    en.innerHTML = renderProfileHtml({
      hubData,
      mediaUrls: new Map(),
      activePersonId: 'p1',
      rootPersonId: 'p1',
      locale: 'en',
      settings: DEFAULT_SETTINGS,
      forPrint: false,
    });
    expect(en.querySelector('.pi-attr-term')?.textContent).toBe('External ID');
    expect(en.querySelector('.pi-attr-val')?.textContent).toBe('urn:example:archive:98765');

    const pl = document.createElement('div');
    pl.innerHTML = renderProfileHtml({
      hubData,
      mediaUrls: new Map(),
      activePersonId: 'p1',
      rootPersonId: 'p1',
      locale: 'pl',
      settings: DEFAULT_SETTINGS,
      forPrint: false,
    });
    expect(pl.querySelector('.pi-attr-term')?.textContent).toBe('Identyfikator zewnętrzny');
  });
});
