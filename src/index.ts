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
  isPartialSubgraph,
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
  // A null snapshot denotes a pending navigation, never a printable empty graph.
  let profile: {
    activePersonId: string | null;
    hubData: HubData;
    partial: boolean;
    failed: boolean;
  } | null = null;
  let noticeDismissed = false;
  let interrupted = false;
  let mediaCache: MediaCache | null = null;
  let destroyed = false;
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
    const person = profile?.hubData.people.find((p) => p.id === personId);
    if (!person) return urls;
    for (const mid of getOrderedMediaIds(person)) {
      const url = mediaCache.peek(mid);
      if (url) urls.set(mid, url);
    }
    return urls;
  }

  /** Renders a localized in-pane error message into `#app`. */
  function mountError(): void {
    lastMountedPersonId = null;
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = renderErrorHtml(locale);
  }

  /** Fetches portrait media in the background (prioritizing `primaryMediaId`) and patches portrait `<img>` nodes incrementally. */
  function scheduleBackgroundMedia(pid: string, token: RenderToken): void {
    if (destroyed || !mediaCache) return;
    const target = profile?.hubData.people.find((p) => p.id === pid);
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
    if (!profile) {
      const app = document.getElementById('app');
      if (app) {
        const box = document.createElement('div');
        box.className = 'pi-empty';
        box.setAttribute('role', 'status');
        if (!interrupted) box.setAttribute('aria-busy', 'true');
        const msg = document.createElement('span');
        msg.textContent = interrupted ? tr(locale).loadError : tr(locale).loading;
        box.append(msg);
        if (interrupted && ctxRef) {
          const retry = document.createElement('button');
          retry.type = 'button';
          retry.className = 'pi-set-root';
          retry.textContent = tr(locale).retry;
          retry.onclick = () => {
            if (ctxRef && !destroyed) startProfile(ctxRef);
          };
          box.append(retry);
        }
        app.replaceChildren(box);
      }
      return;
    }
    if (profile.failed) return mountError();
    const app = document.getElementById('app');
    if (!app) return;
    const pid = profile.activePersonId;
    const personChanged = pid !== lastMountedPersonId;
    lastMountedPersonId = pid;
    app.innerHTML = renderProfileHtml({
      hubData: profile.hubData,
      partial: profile.partial && !noticeDismissed,
      mediaUrls: getCachedMediaUrls(pid),
      activePersonId: pid,
      rootPersonId,
      locale,
      settings,
      forPrint: false,
    });
    const close = app.querySelector<HTMLButtonElement>('.pi-scope button');
    if (close)
      close.onclick = () => {
        noticeDismissed = true;
        close.parentElement?.remove();
      };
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
          startProfile(ctxRef);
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
    profile = null;
    interrupted = false;
    noticeDismissed = false;
    mountView();
    await renderCtrl.run(async (token) => {
      if (destroyed) return;
      const pid = activePersonId();
      if (!pid) {
        profile = {
          activePersonId: pid,
          hubData: { people: [], families: [] },
          partial: false,
          failed: false,
        };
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
        profile = {
          activePersonId: pid,
          hubData: res.data,
          partial: isPartialSubgraph(res, ctx.init.sourceInfo),
          failed: false,
        };
        mountView();
        scheduleBackgroundMedia(pid, token);
      } catch (err) {
        if (destroyed || !token.isCurrent()) return;
        if (isCancelledError(err)) {
          interrupted = true;
          mountView();
          return;
        }
        profile = {
          activePersonId: pid,
          hubData: { people: [], families: [] },
          partial: false,
          failed: true,
        };
        mountError();
      }
    });
  }

  let viewRevision = 0;
  function startProfile(ctx: OaksPluginContext<'hub'>) {
    const revision = ++viewRevision;
    const app = document.getElementById('app');
    app?.setAttribute('aria-busy', 'true');
    void loadAndMount(ctx)
      .catch(() => {
        if (!destroyed && revision === viewRevision) mountError();
      })
      .finally(() => {
        if (!destroyed && revision === viewRevision) app?.setAttribute('aria-busy', 'false');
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
      startProfile(ctx);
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
        profile?.hubData.people.some((p) => p.id === nextActive)
      ) {
        mountView();
        return;
      }
      startProfile(ctx);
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
        profile?.hubData.people.some((p) => p.id === nextActive)
      ) {
        return;
      }
      startProfile(ctx);
    },
    /** Applies updated display settings and re-renders the current profile. */
    onSettingsChange(next) {
      if (destroyed) return;
      settings = mergeSettings(DEFAULT_SETTINGS, next);
      mountView();
    },
    /** Updates the active locale, refreshes the settings schema, and re-renders localized labels. */
    onLocaleChange(nextLocale, ctx) {
      if (destroyed) return;
      locale = nextLocale;
      ctx.setSettingsSchema(buildSettingsSchema(locale));
      mountView();
    },
    /** Applies light/dark theme tokens when the host shell switches themes. */
    onThemeChange(theme) {
      if (destroyed) return;
      applyTheme(theme);
    },
    /** Exports a clean printable HTML document for the currently displayed person with inlined portraits. */
    async onExport(format, _options, _ctx, signal) {
      if (destroyed) {
        throw new Error('Plugin is destroyed');
      }
      if (format === 'print-html') {
        signal?.throwIfAborted();
        if (!profile) throw new Error(interrupted ? tr(locale).loadError : tr(locale).loading);
        const snapshot = {
          ...profile,
          rootPersonId,
          locale,
          settings,
          errorMessage: profile.failed ? tr(locale).loadError : null,
        };
        const person = snapshot.hubData.people.find((p) => p.id === snapshot.activePersonId);
        const exportMediaUrls = new Map<string, string>();
        if (person && mediaCache) {
          const cache = mediaCache;
          const mediaIds = getOrderedMediaIds(person);
          let nextIndex = 0;
          const workerCount = Math.min(MEDIA_CONCURRENCY, mediaIds.length);
          const runWorker = async (): Promise<void> => {
            while (nextIndex < mediaIds.length) {
              signal?.throwIfAborted();
              if (destroyed) return;
              const mid = mediaIds[nextIndex++]!;
              let rawUrl = cache.peek(mid);
              if (rawUrl === undefined) {
                try {
                  rawUrl = await cache.get(mid, { signal });
                } catch {
                  continue;
                }
              }
              signal?.throwIfAborted();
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
        signal?.throwIfAborted();
        if (destroyed) throw new Error('Plugin is destroyed');
        return {
          mimeType: 'text/html',
          data: renderPrintDocument({ ...snapshot, mediaUrls: exportMediaUrls }),
          filename: 'person-profile.html',
        };
      }
      throw new Error(`Unsupported export format: ${format}`);
    },
    onDestroy() {
      destroyed = true;
      profile = null;
      lastMountedPersonId = null;
      renderCtrl.cancel();
      mediaCache?.clear();
      mediaCache = null;
      ctxRef = null;
      const app = document.getElementById('app');
      if (app) {
        app.innerHTML = '';
        app.removeAttribute('aria-busy');
      }
      document.getElementById('person-info-styles')?.remove();
    },
  };
}

// ---------------------------------------------------------------------------
// OAKS v1 Plugin Lifecycle Registration
// ---------------------------------------------------------------------------

autoMountPlugin<'hub'>(createPersonInfoPluginCallbacks);
