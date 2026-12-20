/**
 * Entry point for the `person-info-oaks` OAKS v1 visualization plugin.
 *
 * Fetches the active person's immediate Hub neighborhood and portraits,
 * renders the biographical profile view, and wires interactive navigation
 * and printable HTML export to the OAKS plugin lifecycle.
 */

import {
  createPlugin,
  type ExportFormat,
  type HubData,
  type InitPayload,
  type OaksPluginContext,
  type SettingsValues,
  type ThemeMode,
} from '@oaksjs/plugin';
import {
  applyOaksTheme,
  blobUrlToDataUrl,
  createMediaCache,
  createRenderController,
  injectStyle,
  isCancelledError,
  type MediaCache,
  type RenderToken,
} from '@oaksjs/plugin/helpers';
import { buildSettingsSchema, DEFAULT_SETTINGS } from './i18n.js';
import {
  patchPortraits,
  PERSON_INFO_CSS,
  renderPrintDocument,
  renderProfileHtml,
} from './render.js';

// ---------------------------------------------------------------------------
// Plugin Runtime State
// ---------------------------------------------------------------------------

let ctxRef: OaksPluginContext<'hub'> | null = null;
let locale = 'en';
let rootPersonId: string | null = null;
let selectedPersonId: string | null = null;
let settings: SettingsValues = { ...DEFAULT_SETTINGS };
let hubData: HubData = { people: [], families: [] };
let mediaCache: MediaCache | null = null;
let destroyed = false;
const renderCtrl = createRenderController();

// ---------------------------------------------------------------------------
// Data Loading & View Mounting
// ---------------------------------------------------------------------------

/** Returns the person currently displayed: the selected person, falling back to the root person. */
function activePersonId(): string | null {
  return selectedPersonId ?? rootPersonId;
}

/** Builds a snapshot map of already-cached portrait URLs for the given person. */
function getCachedMediaUrls(personId: string | null): Map<string, string> {
  const urls = new Map<string, string>();
  if (!personId || !mediaCache) return urls;
  const person = hubData.people.find((p) => p.id === personId);
  if (!person) return urls;
  for (const mid of person.mediaIds) {
    const url = mediaCache.peek(mid);
    if (url) urls.set(mid, url);
  }
  return urls;
}

/** Fetches the active person and their immediate family (`depth: 1`), cancelling stale requests. */
async function loadAndMount(ctx: OaksPluginContext<'hub'>): Promise<void> {
  await renderCtrl.run(async (token) => {
    if (destroyed) return;
    const pid = activePersonId();
    if (!pid) {
      hubData = { people: [], families: [] };
      mountView();
      return;
    }
    const res = await ctx.getPeople(
      {
        ids: [pid],
        depth: 1,
        includeParents: true,
        includeSpouses: true,
        includeChildren: true,
        includeSiblings: true,
      },
      { signal: token.signal },
    );
    if (destroyed || !token.isCurrent()) return;
    hubData = res.data;
    mountView();
    scheduleBackgroundMedia(pid, token);
  });
}

/** Fetches portrait media in the background and patches portrait `<img>` nodes in place. */
function scheduleBackgroundMedia(pid: string, token: RenderToken): void {
  if (destroyed || !mediaCache) return;
  const target = hubData.people.find((p) => p.id === pid);
  if (!target) return;
  const cache = mediaCache;
  const pending = target.mediaIds.filter((mid) => cache.peek(mid) === undefined);
  if (pending.length === 0) return;

  void Promise.all(
    pending.map(async (mid) => {
      try {
        const url = await cache.get(mid, { signal: token.signal });
        return Boolean(url);
      } catch (err) {
        if (isCancelledError(err)) return false;
        return false;
      }
    }),
  ).then((results) => {
    if (destroyed || !token.isCurrent() || activePersonId() !== pid) return;
    if (results.some(Boolean)) {
      const app = document.getElementById('app');
      if (app) {
        patchPortraits(app, target, getCachedMediaUrls(pid), locale);
      }
    }
  });
}

/** Applies the active light/dark theme to the document and ensures styles are injected. */
function applyTheme(theme: ThemeMode): void {
  applyOaksTheme(theme);
  injectStyle(PERSON_INFO_CSS, 'person-info-styles');
}

/** Renders the profile HTML into `#app` and attaches click handlers for family, root, and external links. */
function mountView(): void {
  const app = document.getElementById('app');
  if (!app) return;
  const pid = activePersonId();
  app.innerHTML = renderProfileHtml({
    hubData,
    mediaUrls: getCachedMediaUrls(pid),
    activePersonId: pid,
    rootPersonId,
    locale,
    settings,
    forPrint: false,
  });

  const rootBtn = app.querySelector<HTMLButtonElement>('#btn-set-root');
  if (rootBtn && pid) {
    rootBtn.onclick = () => ctxRef?.setRootPerson(pid);
  }

  for (const btn of Array.from(app.querySelectorAll<HTMLButtonElement>('.family-link'))) {
    const targetId = btn.dataset.personId!;
    btn.onclick = () => {
      selectedPersonId = targetId;
      ctxRef?.selectPerson(targetId);
      if (ctxRef) {
        void loadAndMount(ctxRef);
      }
    };
  }

  for (const btn of Array.from(app.querySelectorAll<HTMLButtonElement>('.ext-link-btn'))) {
    const url = btn.dataset.url!;
    btn.onclick = () => {
      if (pid) void ctxRef?.openPersonLink(pid, url);
    };
  }
}

// ---------------------------------------------------------------------------
// OAKS v1 Plugin Lifecycle Registration
// ---------------------------------------------------------------------------

createPlugin<'hub'>({
  /** Initializes plugin state from the host shell, fetches the initial profile, and renders it. */
  async onInit(init: InitPayload, ctx) {
    destroyed = false;
    ctxRef = ctx;
    mediaCache?.clear();
    mediaCache = createMediaCache(ctx, { maxWidth: 480 });
    locale = init.locale;
    applyTheme(init.theme);
    rootPersonId = init.rootPersonId;
    selectedPersonId = init.selectedPersonId ?? null;
    settings = { ...DEFAULT_SETTINGS, ...init.settings };
    await loadAndMount(ctx);
    return {
      settingsSchema: buildSettingsSchema(locale),
      supportedExports: ['print-html'] satisfies ExportFormat[],
    };
  },
  /** Refreshes the displayed profile when the host shell changes the root person. */
  async onRootPersonChange(personId, ctx) {
    rootPersonId = personId;
    await loadAndMount(ctx);
  },
  /** Fetches and displays the newly selected person's biographical profile. */
  async onSelectedPersonChange(personId, ctx) {
    selectedPersonId = personId;
    await loadAndMount(ctx);
  },
  /** Applies updated display settings and re-renders the current profile. */
  onSettingsChange(next) {
    settings = { ...settings, ...next };
    mountView();
  },
  /** Updates the active locale, refreshes the settings schema, and re-renders localized labels. */
  onLocaleChange(nextLocale, ctx) {
    locale = nextLocale;
    ctx.setSettingsSchema(buildSettingsSchema(locale));
    mountView();
  },
  /** Applies light/dark theme tokens when the host shell switches themes. */
  onThemeChange(theme) {
    applyTheme(theme);
  },
  /** Exports a clean printable HTML document for the currently displayed person with inlined portraits. */
  async onExport(format) {
    if (format === 'print-html') {
      const pid = activePersonId();
      const person = pid ? hubData.people.find((p) => p.id === pid) : undefined;
      const exportMediaUrls = new Map<string, string>();
      if (person && mediaCache) {
        for (const mid of person.mediaIds) {
          const rawUrl = mediaCache.peek(mid) ?? (await mediaCache.get(mid));
          if (!rawUrl) continue;
          if (rawUrl.startsWith('blob:')) {
            try {
              exportMediaUrls.set(mid, await blobUrlToDataUrl(rawUrl));
            } catch {
              // Skip portraits that cannot be converted to standalone data URLs
            }
          } else {
            exportMediaUrls.set(mid, rawUrl);
          }
        }
      }
      return {
        mimeType: 'text/html',
        data: renderPrintDocument({
          hubData,
          mediaUrls: exportMediaUrls,
          activePersonId: pid,
          rootPersonId,
          locale,
          settings,
        }),
        filename: 'person-profile.html',
      };
    }
    throw new Error(`Unsupported export format: ${format}`);
  },
  onDestroy() {
    destroyed = true;
    renderCtrl.cancel();
    mediaCache?.clear();
    mediaCache = null;
    ctxRef = null;
  },
});
