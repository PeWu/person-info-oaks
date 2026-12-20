// @vitest-environment jsdom
import { createPlugin, type HubData, type HubPerson, type OaksPluginHandle } from '@oaksjs/plugin';
import { createMockPluginHost, type MockPluginHost } from '@oaksjs/devtools/test-harness';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createPersonInfoPluginCallbacks } from './index.js';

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

  it('initializes via onInit, fetches active person, and returns schema + print-html export', async () => {
    const { host } = mountPlugin();
    const ready = await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });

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
    expect(host.queries.filter((q) => q.method === 'getPeople')).toHaveLength(1);

    await host.setSelectedPerson('p2');
    expect(app.querySelector('.pi-name')?.textContent).toBe('William King');
    expect(app.querySelector('#btn-set-root')).not.toBeNull();
    const queriesAfterSelect = host.queries.filter((q) => q.method === 'getPeople').length;
    expect(queriesAfterSelect).toBe(2);

    // Changing root to p2 while p2 is selected should NOT refetch getPeople,
    // and should hide #btn-set-root since active === root now.
    await host.setRootPerson('p2');
    expect(host.queries.filter((q) => q.method === 'getPeople').length).toBe(queriesAfterSelect);
    expect(app.querySelector('.pi-name')?.textContent).toBe('William King');
    expect(app.querySelector('#btn-set-root')).toBeNull();

    // Clearing selection falls back to rootPersonId (p2)
    await host.setSelectedPerson(null);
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

    // Click external link button
    const extBtn = app.querySelector<HTMLButtonElement>('.ext-link-btn')!;
    expect(extBtn).not.toBeNull();
    extBtn.click();
    await host.flush();
    expect(host.queries.some((q) => q.method === 'openPersonLink')).toBe(true);

    // Rejection from openPersonLink is caught cleanly
    rejectLink = true;
    extBtn.click();
    await host.flush();
    expect(host.fatalErrors).toEqual([]);

    // Click family link -> selects p2 and renders William King
    const familyBtn = app.querySelector<HTMLButtonElement>('.family-link')!;
    expect(familyBtn.dataset.personId).toBe('p2');
    familyBtn.click();
    await host.flush();
    expect(host.selectedPeople).toContain('p2');
    expect(app.querySelector('.pi-name')?.textContent).toBe('William King');

    // Click #btn-set-root -> requests root change to p2
    const rootBtn = app.querySelector<HTMLButtonElement>('#btn-set-root')!;
    expect(rootBtn).not.toBeNull();
    rootBtn.click();
    await host.flush();
    expect(host.rootRequests).toEqual(['p2']);
  });

  it('resets omitted settings back to defaults on onSettingsChange', async () => {
    const { host } = mountPlugin();
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });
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
    expect(document.documentElement.dataset.theme).toBe('light');

    await host.setLocale('pl');
    expect(host.settingsSchemas.length).toBeGreaterThanOrEqual(1);
    const latestSchema = host.settingsSchemas[host.settingsSchemas.length - 1]!;
    expect(latestSchema.sections[0]?.title).toBe('Wyświetlanie');
    expect(app.textContent).toContain('Najbliższa rodzina');

    await host.setTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('exports standalone print-html document via onExport', async () => {
    const { host } = mountPlugin();
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'dark' });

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
    await host.flush(30);

    expect(mediaOrder[0]).toBe('m2');
    expect(mediaOrder).toEqual(['m2', 'm1', 'm3']);
  });

  it('cleans up cleanly on onDestroy without errors', async () => {
    const { host, handle } = mountPlugin();
    await host.init({ rootPersonId: 'p1', locale: 'en', theme: 'light' });

    handle.destroy();
    await host.flush();
    expect(host.fatalErrors).toEqual([]);
  });
});
