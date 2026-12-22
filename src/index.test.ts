// @vitest-environment jsdom
import { createPlugin, type HubData, type HubPerson, type OaksPluginHandle } from '@oaksjs/plugin';
import { createMockPluginHost, type MockPluginHost } from '@oaksjs/devtools/test-harness';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as helpers from '@oaksjs/plugin/helpers';
import { createPersonInfoPluginCallbacks } from './index.js';

// Expose a configurable copy so the conversion can be deferred without changing SDK exports.
vi.mock(import('@oaksjs/plugin/helpers'), async (original) => ({ ...(await original()) }));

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

function makeFamilyHubData(): HubData {
  const ada = makePerson('p1', 'Ada Lovelace', {
    sex: 'F',
    spouseFamilyIds: ['f1'],
    externalLinks: [{ label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ada_Lovelace' }],
  });
  const william = makePerson('p2', 'William King', {
    sex: 'M',
    spouseFamilyIds: ['f1'],
  });
  return {
    people: [ada, william],
    families: [
      {
        id: 'f1',
        partner1Id: 'p1',
        partner2Id: 'p2',
        childIds: [],
        events: [{ id: 'marr1', type: 'MARR', date: { year: 1835 } }],
      },
    ],
  };
}

describe('person-info-oaks protocol & lifecycle', () => {
  let app: HTMLDivElement;
  let host: MockPluginHost<'hub'> | null = null;
  let handle: OaksPluginHandle | null = null;

  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    document.documentElement.removeAttribute('data-theme');
    app = document.getElementById('app') as HTMLDivElement;
  });

  afterEach(() => {
    handle?.destroy();
    handle = null;
    host?.close();
    host = null;
    document.body.innerHTML = '';
  });

  function mountPlugin(options?: Parameters<typeof createMockPluginHost<'hub'>>[0]) {
    host = createMockPluginHost<'hub'>({
      dataFormat: 'hub',
      defaultData: makeFamilyHubData(),
      ...options,
    });
    handle = createPlugin<'hub'>(createPersonInfoPluginCallbacks(), { port: host.port });
    return { host, handle };
  }

  it('reports readiness before data and lets a new selection cancel a pending lookup', async () => {
    let release!: () => void;
    const barrier = new Promise<void>((resolve) => {
      release = resolve;
    });
    const { host } = mountPlugin({
      onGetPeople: async ({ ids }) => {
        if (ids[0] === 'p1') await barrier;
        return { format: 'hub', complete: true, data: makeFamilyHubData() };
      },
    });
    try {
      const ready = await host.init({ rootPersonId: 'p1', selectedPersonId: 'p1' });
      expect(ready.supportedExports).toContain('print-html');
      expect(app.getAttribute('aria-busy')).toBe('true');
      await expect(host.exportChart('print-html')).rejects.toThrow('still loading');
      await host.setSelectedPerson('p2');
      await vi.waitFor(() =>
        expect(app.querySelector('.pi-name')?.textContent).toBe('William King'),
      );
      expect(host.cancelledRequestIds.length).toBeGreaterThan(0);
    } finally {
      release();
    }
    await host.setLocale('pl');
    expect(app.querySelector('.pi-name')?.textContent).toBe('William King');
    expect(host.fatalErrors).toEqual([]);
  });

  it('initializes via onInit, fetches active person, and returns schema + print-html export', async () => {
    const { host } = mountPlugin();
    const ready = await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));

    expect(ready.supportedExports).toEqual(['print-html']);
    expect(ready.settingsSchema?.sections).toHaveLength(1);
    expect(host.queries.filter((q) => q.method === 'getPeople')).toHaveLength(1);
    expect(app.querySelector('.pi-name')?.textContent).toBe('Ada Lovelace');
    expect(app.querySelector('#btn-set-root')).toBeNull();
    expect(host.fatalErrors).toEqual([]);
  });

  it('respects onSelectedPersonChange over onRootPersonChange and avoids redundant getPeople on root change', async () => {
    const { host } = mountPlugin();
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));
    expect(host.queries.filter((q) => q.method === 'getPeople')).toHaveLength(1);

    await host.setSelectedPerson('p2');
    await vi.waitFor(() => expect(app.querySelector('.pi-name')?.textContent).toBe('William King'));
    expect(app.querySelector('#btn-set-root')).not.toBeNull();
    const queriesAfterSelect = host.queries.filter((q) => q.method === 'getPeople').length;
    expect(queriesAfterSelect).toBe(2);

    // Changing root to p2 while p2 is selected should NOT refetch getPeople,
    // and should hide #btn-set-root since active === root now.
    await host.setRootPerson('p2');
    expect(host.queries.filter((q) => q.method === 'getPeople').length).toBe(queriesAfterSelect);
    expect(app.querySelector('.pi-name')?.textContent).toBe('William King');
    expect(app.querySelector('#btn-set-root')).toBeNull();

    // Clearing selection falls back to rootPersonId (p2) without redundant getPeople
    await host.setSelectedPerson(null);
    expect(host.queries.filter((q) => q.method === 'getPeople').length).toBe(queriesAfterSelect);
    expect(app.querySelector('.pi-name')?.textContent).toBe('William King');
  });

  it('wires .family-link to selectPerson, #btn-set-root to setRootPerson, and .ext-link-btn to openPersonLink', async () => {
    let rejectLink = false;
    const { host } = mountPlugin({
      onOpenPersonLink: ({ personId, url }) => {
        if (rejectLink) {
          throw {
            code: 'FORBIDDEN',
            message: 'Denied by user',
            retryable: false,
          };
        }
        return { opened: true };
      },
    });
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));

    // Click external link button
    const extBtn = app.querySelector<HTMLButtonElement>('.ext-link-btn')!;
    expect(extBtn).not.toBeNull();
    extBtn.click();
    await vi.waitFor(() =>
      expect(host.queries.some((q) => q.method === 'openPersonLink')).toBe(true),
    );

    // Rejection from openPersonLink is caught cleanly
    rejectLink = true;
    extBtn.click();
    await vi.waitFor(() =>
      expect(host.queries.filter((q) => q.method === 'openPersonLink')).toHaveLength(2),
    );
    expect(host.fatalErrors).toEqual([]);

    // Click family link -> selects p2 and renders William King
    const familyBtn = app.querySelector<HTMLButtonElement>('.family-link')!;
    expect(familyBtn.dataset.personId).toBe('p2');
    familyBtn.click();
    await vi.waitFor(() => expect(app.querySelector('.pi-name')?.textContent).toBe('William King'));
    expect(host.selectedPeople).toContain('p2');

    // Click #btn-set-root -> requests root change to p2
    const rootBtn = app.querySelector<HTMLButtonElement>('#btn-set-root')!;
    expect(rootBtn).not.toBeNull();
    rootBtn.click();
    await vi.waitFor(() => expect(host.rootRequests).toEqual(['p2']));
  });

  it('resets omitted settings back to defaults on onSettingsChange', async () => {
    const { host } = mountPlugin();
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));
    expect(app.querySelector('.pi-badge-mono')).not.toBeNull();

    await host.setSettings({ showIds: false });
    expect(app.querySelector('.pi-badge-mono')).toBeNull();

    // Omitting showIds should restore default (true) via mergeSettings
    await host.setSettings({});
    expect(app.querySelector('.pi-badge-mono')).not.toBeNull();
  });

  it('pushes localized settingsSchema on onLocaleChange and applies theme on onThemeChange', async () => {
    const { host } = mountPlugin();
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));
    expect(document.documentElement.dataset.theme).toBe('light');

    const translated = vi.waitFor(() => {
      expect(
        host.settingsSchemas.at(-1)?.sections[0]?.title,
        'Polish settings schema from plugin',
      ).toBe('Wyświetlanie');
    });
    await Promise.all([translated, host.setLocale('pl')]);
    expect(app.textContent).toContain('Najbliższa rodzina');

    await host.setTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it.each([false, true])(
    'prints the original snapshot during navigation (next load fails: %s)',
    async (fail) => {
      let finishConversion!: (url: string) => void;
      let finishLoad!: () => void;
      const conversion = vi.spyOn(helpers, 'blobUrlToDataUrl').mockImplementation(
        () =>
          new Promise((resolve) => {
            finishConversion = resolve;
          }),
      );
      const original = URL.createObjectURL;
      URL.createObjectURL = () => 'blob:portrait';
      try {
        const { host } = mountPlugin({
          onGetPeople: async ({ ids }) => {
            if (ids[0] === 'p2') {
              await new Promise<void>((resolve) => {
                finishLoad = resolve;
              });
              if (fail) throw new Error('Source unavailable');
              return {
                format: 'hub',
                complete: true,
                data: { people: [makePerson('p2', 'Second Person')], families: [] },
              };
            }
            return {
              format: 'hub',
              complete: true,
              data: {
                people: [
                  makePerson('p1', 'First Person', {
                    mediaIds: ['m'],
                    notes: [{ id: 'n', text: 'Original note' }],
                  }),
                ],
                families: [],
              },
            };
          },
          onGetMedia: () => ({ mimeType: 'image/png', data: new ArrayBuffer(4) }),
        });
        await host.init({ rootPersonId: 'p1', locale: 'en', settings: { showNotes: true } });
        await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));
        const print = host.exportChart('print-html');
        await vi.waitFor(() => expect(conversion).toHaveBeenCalled());
        await host.setSelectedPerson('p2');
        await vi.waitFor(() => expect(finishLoad).toBeTypeOf('function'));
        await expect(host.exportChart('print-html')).rejects.toThrow('still loading');
        await host.setLocale('pl');
        await host.setSettings({ showNotes: false });
        finishLoad();
        await vi.waitFor(() =>
          expect(app.textContent).toContain(fail ? 'Nie udało się' : 'Second Person'),
        );
        finishConversion('data:image/png;base64,AAAA');
        const { data } = await print;
        expect(data).toContain('First Person');
        expect(data).toContain('Original note');
        expect(data).toContain('Person profile');
        expect(data).toContain('data:image/png;base64,AAAA');
      } finally {
        conversion.mockRestore();
        URL.createObjectURL = original;
      }
    },
  );

  it.each([
    [true, undefined, false],
    [false, false, false],
    [true, true, true],
    [false, undefined, true],
  ] as const)(
    'shows bounded scope for eager=%s, truncated=%s',
    async (isEager, truncated, partial) => {
      const { host } = mountPlugin({
        sourceInfo: { isEager },
        onGetPeople: () => ({
          format: 'hub',
          complete: false,
          scope: { truncated },
          data: makeFamilyHubData(),
        }),
      });
      await host.init({ rootPersonId: 'p1', locale: 'en' });
      await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));
      expect(Boolean(app.querySelector('.pi-scope'))).toBe(partial);
      app.querySelector<HTMLButtonElement>('.pi-scope button')?.click();
      expect(app.querySelector('.pi-scope')).toBeNull();
      expect(
        String((await host.exportChart('print-html')).data).includes('only the data loaded'),
      ).toBe(partial);
      await host.setLocale('pl');
      expect(app.querySelector('.pi-scope')).toBeNull();
      await host.setSelectedPerson('p2');
      await vi.waitFor(() =>
        expect(app.querySelector('.pi-name')?.textContent).toBe('William King'),
      );
      expect(Boolean(app.querySelector('.pi-scope'))).toBe(partial);
      expect(
        String((await host.exportChart('print-html')).data).includes('tylko dane wczytane'),
      ).toBe(partial);
    },
  );

  it('translates only redundant event labels on screen and in print', async () => {
    const person = makePerson('p1', 'Ada', {
      events: [
        { id: 'b', type: 'BIRT', label: 'Birth' },
        { id: 'c', type: 'BAPM', label: 'Private baptism' },
        { id: 'u', type: '_OTHER', label: 'Original label' },
      ],
    });
    const { host } = mountPlugin({ defaultData: { people: [person], families: [] } });
    await host.init({ rootPersonId: 'p1', locale: 'en' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));
    expect(app.textContent).toContain('Birth');
    await host.setLocale('pl');
    await vi.waitFor(() => expect(app.textContent).toContain('Urodzenie'));
    for (const content of [app.textContent, (await host.exportChart('print-html')).data]) {
      expect(content).toContain('Urodzenie');
      expect(content).toContain('Private baptism');
      expect(content).toContain('Original label');
    }
  });

  it('exports standalone print-html document via onExport', async () => {
    const { host } = mountPlugin();
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'dark' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));

    const exported = await host.exportChart('print-html');
    expect(exported.mimeType).toBe('text/html');
    expect(exported.filename).toBe('person-profile.html');
    expect(typeof exported.data).toBe('string');
    expect(exported.data as string).toContain('<!DOCTYPE html>');
    expect(exported.data as string).toContain('data-theme="light"');
    expect(exported.data as string).toContain('Ada Lovelace');
  });

  it('swallows OaksProtocolError CANCELLED cleanly without fatalError or error alert', async () => {
    const { host } = mountPlugin({
      onGetPeople: () => {
        throw {
          code: 'CANCELLED',
          message: 'Cancelled by host',
          retryable: true,
        };
      },
    });
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));

    expect(host.fatalErrors).toEqual([]);
    expect(app.querySelector('[role="alert"]')).toBeNull();
  });

  it('renders localized in-pane error on non-cancelled query failure without reporting fatalError', async () => {
    const { host } = mountPlugin({
      onGetPeople: () => {
        throw {
          code: 'INTERNAL_ERROR',
          message: 'Backend failure',
          retryable: false,
        };
      },
    });
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));

    expect(host.fatalErrors).toEqual([]);
    expect(app.querySelector('[role="alert"]')?.textContent).toBe('Could not load person profile.');

    await host.setLocale('pl');
    expect(app.querySelector('[role="alert"]')?.textContent).toBe(
      'Nie udało się załadować profilu osoby.',
    );
  });

  it('prioritizes primaryMediaId first when fetching background portraits', async () => {
    const mediaOrder: string[] = [];
    const personWithMedia = makePerson('p1', 'Ada Lovelace', {
      mediaIds: ['m1', 'm2', 'm3'],
      primaryMediaId: 'm2',
    });
    const { host } = mountPlugin({
      defaultData: { people: [personWithMedia], families: [] },
      onGetMedia: ({ mediaId }) => {
        mediaOrder.push(mediaId);
        return {
          mimeType: 'image/png',
          data: new Uint8Array([137, 80, 78, 71]).buffer,
        };
      },
    });
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));
    await vi.waitFor(() => expect(mediaOrder).toHaveLength(3));

    expect(mediaOrder[0]).toBe('m2');
    expect(mediaOrder).toEqual(['m2', 'm1', 'm3']);
  });

  it('cleans up cleanly and clears #app and injected styles on onDestroy without errors', async () => {
    const { host, handle } = mountPlugin();
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));
    expect(app.innerHTML).not.toBe('');
    expect(document.getElementById('person-info-styles')).not.toBeNull();

    handle.destroy();
    expect(app.innerHTML).toBe('');
    expect(document.getElementById('person-info-styles')).toBeNull();
    expect(host.fatalErrors).toEqual([]);
  });

  it('exports the localized load error cleanly in print-html when profile loading failed', async () => {
    const { host } = mountPlugin({
      onGetPeople: () => {
        throw {
          code: 'INTERNAL_ERROR',
          message: 'Backend failure',
          retryable: false,
        };
      },
    });
    await host.init({ rootPersonId: 'p1', locale: 'pl', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));

    const exported = await host.exportChart('print-html');
    expect(exported.mimeType).toBe('text/html');
    expect(String(exported.data)).toContain('Nie udało się załadować profilu osoby.');
    expect(String(exported.data)).not.toContain('Nie znaleziono osoby.');
  });

  it('renders empty state without querying getPeople when rootPersonId is null', async () => {
    const { host } = mountPlugin();
    await host.init({ rootPersonId: null, locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));

    expect(host.queries.filter((q) => q.method === 'getPeople')).toHaveLength(0);
    expect(app.querySelector('.pi-empty')?.textContent).toBe(
      'Select a person to view their biographical profile.',
    );
    expect(host.fatalErrors).toEqual([]);
  });

  it('rejects unsupported export formats', async () => {
    const { host } = mountPlugin();
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));

    await expect(host.exportChart('svg' as never)).rejects.toThrow(
      'Unsupported export format: svg',
    );
  });

  it('keeps print-html export resilient when a getMedia RPC fails', async () => {
    const personWithMedia = makePerson('p1', 'Ada Lovelace', {
      mediaIds: ['m-ok', 'm-fail'],
    });
    const { host } = mountPlugin({
      defaultData: { people: [personWithMedia], families: [] },
      onGetMedia: ({ mediaId }) => {
        if (mediaId === 'm-fail') {
          throw { code: 'INTERNAL_ERROR', message: 'Media error', retryable: false };
        }
        return {
          mimeType: 'image/png',
          data: new Uint8Array([137, 80, 78, 71]).buffer,
        };
      },
    });
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));

    const exported = await host.exportChart('print-html');
    expect(exported.mimeType).toBe('text/html');
    expect(exported.data as string).toContain('Ada Lovelace');
    expect(host.fatalErrors).toEqual([]);
  });

  it('resets scrollTop when switching people and preserves it on settings/locale updates', async () => {
    const { host } = mountPlugin();
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
    await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));
    app.scrollTop = 180;

    await host.setSettings({ showIds: false });
    await vi.waitFor(() => expect(app.querySelector('.pi-badge-mono')).toBeNull());
    expect(app.scrollTop).toBe(180);

    await host.setLocale('pl');
    await vi.waitFor(() => expect(app.textContent).toContain('Najbliższa rodzina'));
    expect(app.scrollTop).toBe(180);

    await host.setSelectedPerson('p2');
    await vi.waitFor(() => expect(app.querySelector('.pi-name')?.textContent).toBe('William King'));
    expect(app.scrollTop).toBe(0);
  });

  it('patches portraits incrementally with a concurrency cap of 4', async () => {
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    let blobSeq = 0;
    URL.createObjectURL = () => `blob:mock-${++blobSeq}`;
    URL.revokeObjectURL = () => {};

    try {
      let activeFetches = 0;
      let maxConcurrent = 0;
      const resolvers = new Map<string, () => void>();
      const personWithMany = makePerson('p1', 'Ada Lovelace', {
        primaryMediaId: 'm5',
        mediaIds: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'],
      });
      const { host } = mountPlugin({
        defaultData: { people: [personWithMany], families: [] },
        onGetMedia: ({ mediaId }) =>
          new Promise((resolve) => {
            activeFetches++;
            maxConcurrent = Math.max(maxConcurrent, activeFetches);
            resolvers.set(mediaId, () => {
              activeFetches--;
              resolve({
                mimeType: 'image/png',
                data: new Uint8Array([137, 80, 78, 71]).buffer,
              });
            });
          }),
      });

      await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
      await vi.waitFor(() => expect(app.getAttribute('aria-busy')).toBe('false'));
      await vi.waitFor(() => expect(resolvers.size).toBe(4));
      expect(maxConcurrent).toBe(4);
      expect(resolvers.has('m5')).toBe(true);

      // Resolving just m5 should patch it into the DOM immediately without waiting for others
      resolvers.get('m5')!();
      resolvers.delete('m5');
      await vi.waitFor(() => expect(app.querySelectorAll('img.pi-portrait')).toHaveLength(1));
      expect(
        Array.from(app.querySelectorAll<HTMLImageElement>('img.pi-portrait')).map(
          (img) => img.dataset.mediaId,
        ),
      ).toEqual(['m5']);

      // Each completed wave frees slots for the remaining media.
      await vi.waitFor(() => expect(resolvers.size).toBe(4));
      const pending = Array.from(resolvers.values());
      resolvers.clear();
      for (const done of pending) done();
      await vi.waitFor(() => expect(resolvers.size).toBe(1));
      for (const done of resolvers.values()) done();
      await vi.waitFor(() => expect(app.querySelectorAll('img.pi-portrait')).toHaveLength(6));

      expect(maxConcurrent).toBe(4);
      expect(
        Array.from(app.querySelectorAll<HTMLImageElement>('img.pi-portrait')).map(
          (img) => img.dataset.mediaId,
        ),
      ).toEqual(['m5', 'm1', 'm2', 'm3', 'm4', 'm6']);
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });
});
