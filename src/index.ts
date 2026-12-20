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
import { createRenderController } from '@oaksjs/plugin/helpers';
import { escapeHtml } from './format.js';
import { buildSettingsSchema, DEFAULT_SETTINGS, tr } from './i18n.js';
import { PERSON_INFO_CSS, renderProfileHtml } from './render.js';

// ---------------------------------------------------------------------------
// Plugin Runtime State
// ---------------------------------------------------------------------------

let ctxRef: OaksPluginContext<'hub'> | null = null;
let locale = 'en';
let rootPersonId: string | null = null;
let selectedPersonId: string | null = null;
let settings: SettingsValues = { ...DEFAULT_SETTINGS };
let hubData: HubData = { people: [], families: [] };
/** Maps OAKS `mediaId` -> resolved portrait object URL (`maxWidth: 480`). */
const mediaUrls = new Map<string, string>();
/** Tracks already-attempted media IDs so missing portraits are not retried on every render. */
const attemptedMediaIds = new Set<string>();
const renderCtrl = createRenderController();

// ---------------------------------------------------------------------------
// Data Loading & View Mounting
// ---------------------------------------------------------------------------

/** Returns the person currently displayed: the selected person, falling back to the root person. */
function activePersonId(): string | null {
  return selectedPersonId ?? rootPersonId;
}

/** Fetches the active person and their immediate family (`depth: 1`), cancelling stale requests. */
async function loadAndMount(ctx: OaksPluginContext<'hub'>): Promise<void> {
  await renderCtrl.run(async (token) => {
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
    if (!token.isCurrent()) return;
    hubData = res.data;
    mountView();
    scheduleBackgroundMedia(ctx);
  });
}

/** Fetches portrait media for the active person in the background and re-renders if any load. */
function scheduleBackgroundMedia(ctx: OaksPluginContext<'hub'>) {
  const pid = activePersonId();
  if (!pid) return;
  const target = hubData.people.find((p) => p.id === pid);
  if (!target) return;
  const pending = target.mediaIds.filter(
    (mid) => !mediaUrls.has(mid) && !attemptedMediaIds.has(mid),
  );
  if (pending.length === 0) return;

  void Promise.all(
    pending.map(async (mid) => {
      attemptedMediaIds.add(mid);
      try {
        const url = await ctx.getMediaObjectUrl(mid, { maxWidth: 480 });
        mediaUrls.set(mid, url);
        return true;
      } catch {
        return false;
      }
    }),
  ).then((results) => {
    if (results.some(Boolean) && activePersonId() === pid) {
      mountView();
    }
  });
}

/** Applies the active light/dark theme to the document and ensures styles are injected. */
function applyTheme(theme: ThemeMode) {
  const mode: ThemeMode = theme === 'dark' ? 'dark' : 'light';
  if (!document.getElementById('person-info-styles')) {
    const style = document.createElement('style');
    style.id = 'person-info-styles';
    style.textContent = PERSON_INFO_CSS;
    document.head.appendChild(style);
  }
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
}

/** Renders the profile HTML into `#app` and attaches click handlers for family, root, and external links. */
function mountView() {
  const app = document.getElementById('app');
  if (!app) return;
  app.innerHTML = renderProfileHtml({
    hubData,
    mediaUrls,
    activePersonId: activePersonId(),
    rootPersonId,
    locale,
    settings,
    forPrint: false,
  });

  const pid = activePersonId();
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
    ctxRef = ctx;
    locale = init.locale;
    applyTheme(init.theme);
    rootPersonId = init.rootPersonId;
    selectedPersonId = init.selectedPersonId ?? init.rootPersonId;
    settings = { ...settings, ...init.settings };
    await loadAndMount(ctx);
    return {
      settingsSchema: buildSettingsSchema(locale),
      supportedExports: ['print-html'] satisfies ExportFormat[],
    };
  },
  /** Refreshes the displayed profile when the host shell changes the root person. */
  async onRootPersonChange(personId, ctx) {
    rootPersonId = personId;
    if (!selectedPersonId) selectedPersonId = personId;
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
  /** Exports a clean printable HTML document for the currently displayed person. */
  async onExport(format) {
    if (format === 'print-html') {
      const pid = activePersonId();
      const body = renderProfileHtml({
        hubData,
        mediaUrls,
        activePersonId: pid,
        rootPersonId,
        locale,
        settings,
        forPrint: true,
      });
      const lang = locale.startsWith('pl') ? 'pl' : 'en';
      const person = pid ? hubData.people.find((p) => p.id === pid) : undefined;
      const personName = person?.primaryName.full?.trim();
      const s = tr(locale);
      const title = personName ? `${personName} — ${s.printTitle}` : s.printTitle;
      return {
        mimeType: 'text/html',
        data: `<!DOCTYPE html><html lang="${lang}" data-theme="light"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${PERSON_INFO_CSS}body{margin:0;background:#fff;}</style></head><body>${body}</body></html>`,
        filename: 'person-profile.html',
      };
    }
    throw new Error(`Unsupported export format: ${format}`);
  },
  onDestroy() {
    renderCtrl.cancel();
    ctxRef = null;
  },
});
