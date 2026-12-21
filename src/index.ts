/**
 * Entry point for the `person-info-oaks` OAKS v1 visualization plugin.
 *
 * Fetches the active person's immediate Hub neighborhood and portraits,
 * renders the biographical profile view, and wires interactive navigation
 * and printable HTML export to the OAKS plugin lifecycle.
 */

import {
  type ExportFormat,
  type HubData,
  type InitPayload,
  type OaksPluginCallbacks,
  type OaksPluginContext,
  type SettingsValues,
  type ThemeMode,
} from '@oaksjs/plugin';
import {
  applyOaksTheme,
  autoMountPlugin,
  blobUrlToDataUrl,
  createMediaCache,
  createRenderController,
  injectStyle,
  isCancelledError,
  mergeSettings,
  type MediaCache,
  type RenderToken,
} from '@oaksjs/plugin/helpers';
import { getOrderedMediaIds } from './hub-model.js';
import { buildSettingsSchema, DEFAULT_SETTINGS, tr } from './i18n.js';
import {
  patchPortraits,
  PERSON_INFO_CSS,
  renderErrorHtml,
  renderPrintDocument,
  renderProfileHtml,
} from './render.js';

const MEDIA_CONCURRENCY = 4;

/** Applies the active light/dark theme to the document and ensures styles are injected. */
function applyTheme(theme: ThemeMode): void {
  applyOaksTheme(theme);
  injectStyle(PERSON_INFO_CSS, 'person-info-styles');
}

/**
 * Creates an isolated set of OAKS v1 plugin lifecycle callbacks for `person-info-oaks`.
 * Exported as a factory so Vitest protocol tests can mount independent instances.
 */
export function createPersonInfoPluginCallbacks(): OaksPluginCallbacks<'hub'> {
  let ctxRef: OaksPluginContext<'hub'> | null = null;
  let locale = 'en';
  let rootPersonId: string | null = null;
  let selectedPersonId: string | null = null;
  let settings: SettingsValues = { ...DEFAULT_SETTINGS };
  let hubData: HubData = { people: [], families: [] };
  let mediaCache: MediaCache | null = null;
  let destroyed = false;
  let hasLoadError = false;
  let lastMountedPersonId: string | null = null;
  const renderCtrl = createRenderController();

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
    for (const mid of getOrderedMediaIds(person)) {
      const url = mediaCache.peek(mid);
      if (url) urls.set(mid, url);
    }
    return urls;
  }

  /** Renders a localized in-pane error message into `#app`. */
  function mountError(): void {
    hasLoadError = true;
    lastMountedPersonId = null;
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = renderErrorHtml(locale);
  }

  /** Fetches portrait media in the background (prioritizing `primaryMediaId`) and patches portrait `<img>` nodes incrementally. */
  function scheduleBackgroundMedia(pid: string, token: RenderToken): void {
    if (destroyed || !mediaCache) return;
    const target = hubData.people.find((p) => p.id === pid);
    if (!target) return;
    const cache = mediaCache;
    const pending = getOrderedMediaIds(target).filter((mid) => cache.peek(mid) === undefined);
    if (pending.length === 0) return;

    let nextIndex = 0;
    const workerCount = Math.min(MEDIA_CONCURRENCY, pending.length);

    const runWorker = async (): Promise<void> => {
      while (nextIndex < pending.length) {
        if (destroyed || !token.isCurrent() || activePersonId() !== pid) return;
        const mid = pending[nextIndex++]!;
        try {
          const url = await cache.get(mid, { signal: token.signal });
          if (url && !destroyed && token.isCurrent() && activePersonId() === pid) {
            const app = document.getElementById('app');
            if (app) {
              patchPortraits(app, target, getCachedMediaUrls(pid), locale);
            }
          }
        } catch (err) {
          if (isCancelledError(err)) return;
        }
      }
    };

    for (let i = 0; i < workerCount; i++) {
      void runWorker();
    }
  }

  /** Renders the profile HTML into `#app` and attaches click handlers for family, root, and external links. */
  function mountView(): void {
    hasLoadError = false;
    const app = document.getElementById('app');
    if (!app) return;
    const pid = activePersonId();
    const personChanged = pid !== lastMountedPersonId;
    lastMountedPersonId = pid;
    app.innerHTML = renderProfileHtml({
      hubData,
      mediaUrls: getCachedMediaUrls(pid),
      activePersonId: pid,
      rootPersonId,
      locale,
      settings,
      forPrint: false,
    });
    if (personChanged) {
      app.scrollTop = 0;
    }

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
        if (pid) void ctxRef?.openPersonLink(pid, url).catch(() => {});
      };
    }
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
      try {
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
      } catch (err) {
        if (destroyed || !token.isCurrent() || isCancelledError(err)) return;
        hubData = { people: [], families: [] };
        mountError();
      }
    });
  }

  return {
    /** Initializes plugin state from the host shell, fetches the initial profile, and renders it. */
    async onInit(init: InitPayload, ctx) {
      destroyed = false;
      lastMountedPersonId = null;
      ctxRef = ctx;
      mediaCache?.clear();
      mediaCache = createMediaCache(ctx, { maxWidth: 480 });
      locale = init.locale;
      applyTheme(init.theme);
      rootPersonId = init.rootPersonId;
      selectedPersonId = init.selectedPersonId ?? null;
      settings = mergeSettings(DEFAULT_SETTINGS, init.settings);
      await loadAndMount(ctx);
      return {
        settingsSchema: buildSettingsSchema(locale),
        supportedExports: ['print-html'] satisfies ExportFormat[],
      };
    },
    /** Refreshes the displayed profile when the host shell changes the root person. */
    async onRootPersonChange(personId, ctx) {
      if (destroyed) return;
      const prevActive = activePersonId();
      rootPersonId = personId;
      const nextActive = activePersonId();
      if (
        nextActive !== null &&
        nextActive === prevActive &&
        hubData.people.some((p) => p.id === nextActive)
      ) {
        mountView();
        return;
      }
      await loadAndMount(ctx);
    },
    /** Fetches and displays the newly selected person's biographical profile. */
    async onSelectedPersonChange(personId, ctx) {
      if (destroyed) return;
      const prevActive = activePersonId();
      selectedPersonId = personId;
      const nextActive = activePersonId();
      if (
        nextActive !== null &&
        nextActive === prevActive &&
        hubData.people.some((p) => p.id === nextActive)
      ) {
        return;
      }
      await loadAndMount(ctx);
    },
    /** Applies updated display settings and re-renders the current profile. */
    onSettingsChange(next) {
      if (destroyed) return;
      settings = mergeSettings(DEFAULT_SETTINGS, next);
      if (!hasLoadError) {
        mountView();
      }
    },
    /** Updates the active locale, refreshes the settings schema, and re-renders localized labels. */
    onLocaleChange(nextLocale, ctx) {
      if (destroyed) return;
      locale = nextLocale;
      ctx.setSettingsSchema(buildSettingsSchema(locale));
      if (hasLoadError) {
        mountError();
      } else {
        mountView();
      }
    },
    /** Applies light/dark theme tokens when the host shell switches themes. */
    onThemeChange(theme) {
      if (destroyed) return;
      applyTheme(theme);
    },
    /** Exports a clean printable HTML document for the currently displayed person with inlined portraits. */
    async onExport(format) {
      if (destroyed) {
        throw new Error('Plugin is destroyed');
      }
      if (format === 'print-html') {
        const pid = activePersonId();
        const person = !hasLoadError && pid ? hubData.people.find((p) => p.id === pid) : undefined;
        const exportMediaUrls = new Map<string, string>();
        if (person && mediaCache) {
          const cache = mediaCache;
          const mediaIds = getOrderedMediaIds(person);
          let nextIndex = 0;
          const workerCount = Math.min(MEDIA_CONCURRENCY, mediaIds.length);
          const runWorker = async (): Promise<void> => {
            while (nextIndex < mediaIds.length) {
              if (destroyed) return;
              const mid = mediaIds[nextIndex++]!;
              let rawUrl = cache.peek(mid);
              if (rawUrl === undefined) {
                try {
                  rawUrl = await cache.get(mid);
                } catch {
                  continue;
                }
              }
              if (!rawUrl || destroyed) continue;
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
          };
          await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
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
            errorMessage: hasLoadError ? tr(locale).loadError : null,
          }),
          filename: 'person-profile.html',
        };
      }
      throw new Error(`Unsupported export format: ${format}`);
    },
    onDestroy() {
      destroyed = true;
      lastMountedPersonId = null;
      renderCtrl.cancel();
      mediaCache?.clear();
      mediaCache = null;
      ctxRef = null;
      const app = document.getElementById('app');
      if (app) app.innerHTML = '';
      document.getElementById('person-info-styles')?.remove();
    },
  };
}

// ---------------------------------------------------------------------------
// OAKS v1 Plugin Lifecycle Registration
// ---------------------------------------------------------------------------

autoMountPlugin<'hub'>(createPersonInfoPluginCallbacks);
