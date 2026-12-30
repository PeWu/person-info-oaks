/**
 * HTML rendering and theme-aware CSS for the biographical Person Info Page
 * (interactive view and print export).
 */

import type { HubCitation, HubData, HubPerson, SettingsValues } from '@oaksjs/plugin';
import { escapeHtml } from '@oaksjs/plugin/helpers';
import { formatDate } from './format.js';
import {
  buildLookups,
  collectCitations,
  collectChronologicalEvents,
  collectImmediateFamily,
  getOrderedMediaIds,
  type HubLookups,
  type TimelineEvent,
} from './hub-model.js';
import { I18N, resolveLocale, tr, type Strings } from './i18n.js';

export interface RenderProfileOptions {
  hubData: HubData;
  mediaUrls: ReadonlyMap<string, string>;
  activePersonId: string | null;
  rootPersonId: string | null;
  locale: string;
  settings: SettingsValues;
  forPrint: boolean;
  partial?: boolean;
  errorMessage?: string | null;
}

/** Theme-aware stylesheet using `--oaks-*` tokens with light/dark fallbacks. */
export const PERSON_INFO_CSS = `:root {
  color-scheme: light;
  --pi-bg: var(--oaks-bg, #ffffff);
  --pi-subtle: var(--oaks-surface-solid, var(--oaks-canvas, #f8fafc));
  --pi-surface-hover: var(--oaks-surface-hover, #f1f5f9);
  --pi-text: var(--oaks-text, #0f172a);
  --pi-text-secondary: var(--oaks-text-secondary, #334155);
  --pi-text-muted: var(--oaks-text-muted, #64748b);
  --pi-border: var(--oaks-border, #e2e8f0);
  --pi-border-strong: var(--oaks-border-strong, #cbd5e1);
  --pi-accent: var(--oaks-accent, #2563eb);
  --pi-accent-soft: var(--oaks-accent-soft, #eff6ff);
  --pi-accent-text: var(--oaks-accent-text, #1d4ed8);
  --pi-badge-bg: var(--oaks-surface-hover, #f1f5f9);
  --pi-badge-text: var(--pi-text-secondary);
}
[data-theme="dark"] {
  color-scheme: dark;
  --pi-bg: var(--oaks-bg, #0f172a);
  --pi-subtle: var(--oaks-surface-solid, var(--oaks-surface, #1e293b));
  --pi-surface-hover: var(--oaks-surface-hover, #334155);
  --pi-text: var(--oaks-text, #f1f5f9);
  --pi-text-secondary: var(--oaks-text-secondary, #cbd5e1);
  --pi-text-muted: var(--oaks-text-muted, #94a3b8);
  --pi-border: var(--oaks-border, #334155);
  --pi-border-strong: var(--oaks-border-strong, #475569);
  --pi-accent: var(--oaks-accent, #60a5fa);
  --pi-accent-soft: var(--oaks-accent-soft, rgba(96, 165, 250, 0.16));
  --pi-accent-text: var(--oaks-accent-text, #93c5fd);
  --pi-badge-bg: var(--oaks-surface-solid, var(--oaks-surface, #1e293b));
  --pi-badge-text: var(--pi-text-secondary);
}
html,
body {
  height: 100%;
}
body {
  margin: 0;
  background: var(--pi-bg);
  color: var(--pi-text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
#app {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  background: var(--pi-bg);
  color: var(--pi-text);
}
.pi-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 100%;
  padding: 24px;
  text-align: center;
  color: var(--pi-text-muted);
  font-size: 14px;
  box-sizing: border-box;
}
.pi-article {
  max-width: 780px;
  margin: 0 auto;
  padding: 24px 28px 40px;
  color: var(--pi-text);
  line-height: 1.5;
}
.pi-header {
  display: flex;
  gap: 18px;
  align-items: flex-start;
  flex-wrap: wrap;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--pi-border);
}
.pi-portraits {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.pi-portraits:empty {
  display: none;
}
.pi-portrait {
  width: 96px;
  height: 96px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid var(--pi-border);
}
.pi-header-body {
  flex: 1 1 min(200px, 100%);
  min-width: 0;
}
.pi-name {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;
}
.pi-alt-name {
  font-size: 14px;
  color: var(--pi-text-muted);
  margin-top: 2px;
  overflow-wrap: anywhere;
}
.pi-meta-row {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 10px;
}
.pi-badge {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--pi-badge-bg);
  color: var(--pi-badge-text);
}
.pi-badge-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  overflow-wrap: anywhere;
}
.pi-set-root {
  border: 1px solid var(--pi-accent);
  background: var(--pi-accent-soft);
  color: var(--pi-accent-text);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  max-width: 100%;
  overflow-wrap: anywhere;
  text-align: left;
}
.pi-set-root:hover {
  background: var(--pi-accent);
  color: #ffffff;
}
.pi-scope {display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; background:var(--oaks-info-bg, var(--pi-subtle)); color:var(--oaks-info-text, inherit);}
.pi-scope button {background:transparent; color:inherit; border:0; cursor:pointer; font-size:18px;}
.pi-scope button:focus-visible,
.pi-set-root:focus-visible,
.family-link:focus-visible,
.ext-link-btn:focus-visible {
  outline: 2px solid var(--pi-accent);
  outline-offset: 1px;
}
.pi-section {
  margin-top: 20px;
}
.pi-section + .pi-section {
  padding-top: 16px;
  border-top: 1px solid var(--pi-border);
}
.pi-section-title {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--pi-text-muted);
  margin: 0 0 10px;
}
.pi-family-group {
  margin-bottom: 10px;
}
.pi-family-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--pi-text-muted);
  margin: 0 0 4px;
}
.pi-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.family-link {
  border: 1px solid var(--pi-border-strong);
  background: var(--pi-subtle);
  color: var(--pi-accent-text);
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  font-weight: 500;
  max-width: 100%;
  overflow-wrap: anywhere;
  text-align: left;
}
.family-link:hover {
  background: var(--pi-surface-hover);
  border-color: var(--pi-accent);
}
.pi-print-chip {
  display: inline-block;
  margin: 2px 6px 2px 0;
  padding: 3px 8px;
  border: 1px solid var(--pi-border-strong);
  border-radius: 6px;
  font-size: 13px;
}
.pi-event {
  padding: 10px 12px;
  border-left: 3px solid var(--pi-accent);
  background: var(--pi-subtle);
  border-radius: 0 8px 8px 0;
  margin-bottom: 8px;
}
.pi-event-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  align-items: baseline;
}
.pi-event-title {
  font-size: 14px;
  color: var(--pi-text);
  overflow-wrap: anywhere;
}
.pi-event-date {
  font-size: 13px;
  color: var(--pi-text-secondary);
  font-weight: 500;
  overflow-wrap: anywhere;
  max-width: 100%;
}
.pi-event-place {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 8px;
  font-size: 13px;
  color: var(--pi-text-muted);
  margin-top: 2px;
  overflow-wrap: anywhere;
}
.pi-event-coords {
  font-size: 11.5px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--pi-text-muted);
  opacity: 0.8;
  white-space: nowrap;
}
.pi-event-desc {
  font-size: 13px;
  color: var(--pi-text-secondary);
  margin-top: 3px;
  overflow-wrap: anywhere;
}
.pi-event-note {
  font-size: 12px;
  color: var(--pi-text-muted);
  font-style: italic;
  margin-top: 4px;
  overflow-wrap: anywhere;
}
.pi-attr-list {
  margin: 0;
  display: grid;
  grid-template-columns: minmax(0, auto) minmax(0, 1fr);
  gap: 6px 14px;
  font-size: 13px;
}
.pi-attr-term {
  font-weight: 600;
  color: var(--pi-text-muted);
  overflow-wrap: anywhere;
}
.pi-attr-val {
  margin: 0;
  color: var(--pi-text);
  overflow-wrap: anywhere;
}
.pi-note {
  margin: 0 0 8px;
  font-size: 13.5px;
  color: var(--pi-text-secondary);
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.pi-sources {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  color: var(--pi-text-secondary);
  overflow-wrap: anywhere;
}
.pi-sources li {
  margin-bottom: 6px;
}
.pi-links-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ext-link-btn {
  border: 1px solid var(--pi-accent);
  background: var(--pi-accent-soft);
  color: var(--pi-accent-text);
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  font-weight: 500;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.ext-link-btn:hover {
  background: var(--pi-accent);
  color: #ffffff;
}
[data-theme="dark"] .pi-set-root:hover,
[data-theme="dark"] .ext-link-btn:hover {
  color: #0f172a;
}
.pi-print-link {
  font-size: 13px;
  color: var(--pi-accent-text);
  overflow-wrap: anywhere;
}
@page {
  margin: 14mm;
}
@media (max-width: 420px) {
  .pi-article {
    padding: 16px 16px 32px;
  }
  .pi-name {
    font-size: 22px;
  }
  .pi-event-place--named .pi-event-coords {
    display: none;
  }
  .pi-attr-list {
    grid-template-columns: 1fr;
    gap: 2px;
  }
  .pi-attr-val {
    margin-bottom: 6px;
  }
}
@media print {
  .pi-event-place--named .pi-event-coords {
    display: inline;
  }
  .pi-event,
  .pi-family-group,
  .pi-sources li {
    break-inside: avoid;
  }
  .pi-section-title {
    break-after: avoid;
  }
}
`;

/** Renders one immediate-family group (e.g. parents or children) as clickable buttons or print badges. */
function renderFamilyGroup(
  title: string,
  members: HubPerson[],
  s: Strings,
  forPrint: boolean,
): string {
  if (members.length === 0) return '';
  const items = members
    .map((m) => {
      const name = escapeHtml(m.primaryName?.full?.trim() || s.unknownName);
      if (forPrint) {
        return `<span class="pi-print-chip">${name}</span>`;
      }
      return `<button type="button" class="family-link" data-person-id="${escapeHtml(m.id)}">${name}</button>`;
    })
    .join('');
  return `<div class="pi-family-group"><h3 class="pi-family-label">${escapeHtml(title)}</h3><div class="pi-chip-row">${items}</div></div>`;
}

/** Renders chronological life and family event cards with localized dates, places, coordinates, and notes. */
function renderEventsHtml(
  events: TimelineEvent[],
  lookups: HubLookups,
  locale: string,
  settings: SettingsValues,
  s: Strings,
): string {
  return events
    .map(({ event, familyPartner }) => {
      // Gramps retains the English category as a label. Preserve authored labels.
      const tagLabel =
        event.label && event.label !== I18N.en.tags[event.type]
          ? event.label
          : s.tags[event.type] || event.type;
      const dateStr = formatDate(event.date, locale);
      const place = lookups.resolvePlace(event);
      const coordLabel =
        Boolean(settings.showCoordinates ?? true) && place?.coordinates
          ? `${place.coordinates.lat.toFixed(4)}, ${place.coordinates.lng.toFixed(4)}`
          : '';
      const placeName = place?.name?.trim() ?? '';
      let placeHtml = '';
      if (placeName && coordLabel) {
        const fullTitle = `${placeName} (${coordLabel})`;
        placeHtml = `<div class="pi-event-place pi-event-place--named" title="${escapeHtml(fullTitle)}"><span class="pi-event-place-name">${escapeHtml(placeName)}</span><span class="pi-event-coords">${escapeHtml(coordLabel)}</span></div>`;
      } else if (placeName) {
        placeHtml = `<div class="pi-event-place"><span class="pi-event-place-name">${escapeHtml(placeName)}</span></div>`;
      } else if (coordLabel) {
        placeHtml = `<div class="pi-event-place"><span class="pi-event-coords">${escapeHtml(coordLabel)}</span></div>`;
      }
      const evNotes = Boolean(settings.showNotes ?? true)
        ? (event.notes ?? [])
            .map((r) => lookups.resolveNote(r)?.text)
            .filter((t): t is string => Boolean(t))
        : [];
      const partnerName = familyPartner
        ? familyPartner.primaryName?.full?.trim() || s.unknownName
        : '';
      return `<div class="pi-event">
        <div class="pi-event-head">
          <strong class="pi-event-title">${escapeHtml(tagLabel)}${partnerName ? ` — ${escapeHtml(partnerName)}` : ''}</strong>
          ${dateStr ? `<span class="pi-event-date">${escapeHtml(dateStr)}</span>` : ''}
        </div>
        ${placeHtml}
        ${event.description ? `<div class="pi-event-desc">${escapeHtml(event.description)}</div>` : ''}
        ${evNotes.map((n) => `<div class="pi-event-note">${escapeHtml(n)}</div>`).join('')}
      </div>`;
    })
    .join('');
}

/** Renders the deduplicated Sources & Citations section when enabled and non-empty. */
function renderSourcesSection(
  citations: HubCitation[],
  lookups: HubLookups,
  settings: SettingsValues,
  s: Strings,
): string {
  if (!Boolean(settings.showSources ?? true) || citations.length === 0) return '';
  return `<section class="pi-section">
    <h2 class="pi-section-title">${escapeHtml(s.sources)}</h2>
    <ul class="pi-sources">
      ${citations
        .map((c) => {
          const src = c.source ?? (c.sourceId ? lookups.sourcesById.get(c.sourceId) : undefined);
          const pieces = [
            src?.title ? `<strong>${escapeHtml(src.title)}</strong>` : '',
            src?.author ? escapeHtml(src.author) : '',
            c.page ? escapeHtml(c.page) : '',
            c.text ? `<em>${escapeHtml(c.text)}</em>` : '',
          ].filter(Boolean);
          return `<li>${pieces.join(' — ') || escapeHtml(c.id)}</li>`;
        })
        .join('')}
    </ul>
  </section>`;
}

/** Renders external profile links as shell-verified buttons (or plain URLs when printing). */
function renderLinksSection(person: HubPerson, s: Strings, forPrint: boolean): string {
  if (!person.externalLinks || person.externalLinks.length === 0) return '';
  return `<section class="pi-section">
    <h2 class="pi-section-title">${escapeHtml(s.links)}</h2>
    <div class="pi-links-row">
      ${person.externalLinks
        .map((lnk) => {
          const label = lnk.label?.trim();
          if (forPrint) {
            const printText =
              label && label !== lnk.url
                ? `${escapeHtml(label)}: ${escapeHtml(lnk.url)}`
                : escapeHtml(lnk.url);
            return `<span class="pi-print-link">${printText}</span>`;
          }
          return `<button type="button" class="ext-link-btn" data-url="${escapeHtml(lnk.url)}" title="${escapeHtml(lnk.url)}">${escapeHtml(label || lnk.url)} <span aria-hidden="true">↗</span></button>`;
        })
        .join('')}
    </div>
  </section>`;
}

/** Renders the complete HTML biographical profile for the active person (or a centered empty-state prompt). */
export function renderProfileHtml({
  hubData,
  mediaUrls,
  activePersonId,
  rootPersonId,
  locale,
  settings,
  forPrint,
  partial = false,
  errorMessage = null,
}: RenderProfileOptions): string {
  if (errorMessage) {
    return `<div class="pi-empty" role="alert">${escapeHtml(errorMessage)}</div>`;
  }
  const s = tr(locale);
  if (!activePersonId) {
    return `<div class="pi-empty">${escapeHtml(s.empty)}</div>`;
  }
  const notice = partial
    ? `<div class="pi-scope" role="status">${escapeHtml(s.partial)}${forPrint ? '' : `<button type="button" title="${escapeHtml(s.dismiss)}" aria-label="${escapeHtml(s.dismiss)}">×</button>`}</div>`
    : '';
  const lookups = buildLookups(hubData);
  const person = lookups.peopleById.get(activePersonId);

  if (!person) {
    return `${notice}<div class="pi-empty">${escapeHtml(s.notFound)}</div>`;
  }

  const family = collectImmediateFamily(person, lookups);
  const events = collectChronologicalEvents(person, lookups);
  const citations = collectCitations(person, events, lookups);

  const sexText =
    person.sex === 'M'
      ? s.sexM
      : person.sex === 'F'
        ? s.sexF
        : person.sex === 'X'
          ? s.sexX
          : s.sexU;

  const displayName = person.primaryName?.full?.trim() || s.unknownName;
  const orderedMediaIds = getOrderedMediaIds(person);
  const portraitsHtml = orderedMediaIds
    .map((mid) => ({ mid, url: mediaUrls.get(mid) }))
    .filter((item): item is { mid: string; url: string } => Boolean(item.url))
    .map(
      ({ mid, url }) =>
        `<img class="pi-portrait" data-media-id="${escapeHtml(mid)}" src="${escapeHtml(url)}" alt="${escapeHtml(displayName)}"/>`,
    )
    .join('');

  const portraitsContainerHtml = forPrint
    ? portraitsHtml
      ? `<div class="pi-portraits">${portraitsHtml}</div>`
      : ''
    : orderedMediaIds.length > 0
      ? `<div class="pi-portraits" data-person-id="${escapeHtml(person.id)}">${portraitsHtml}</div>`
      : '';

  const eventsHtml = renderEventsHtml(events, lookups, locale, settings, s);
  const personNotes = Boolean(settings.showNotes ?? true)
    ? (person.notes ?? [])
        .map((r) => lookups.resolveNote(r)?.text)
        .filter((t): t is string => Boolean(t))
    : [];

  const familyGroupsHtml = [
    renderFamilyGroup(s.parents, family.parents, s, forPrint),
    renderFamilyGroup(s.spouses, family.spouses, s, forPrint),
    renderFamilyGroup(s.children, family.children, s, forPrint),
    renderFamilyGroup(s.siblings, family.siblings, s, forPrint),
  ]
    .filter(Boolean)
    .join('');

  return `${notice}<article class="pi-article">
    <header class="pi-header">
      ${portraitsContainerHtml}
      <div class="pi-header-body">
        <h1 class="pi-name">${escapeHtml(displayName)}</h1>
        ${(person.alternateNames ?? [])
          .map((an) => ({ full: an?.full?.trim() ?? '', type: an?.type }))
          .filter((an) => an.full.length > 0)
          .map((an) => {
            const typeLabel = an.type ? (s.altNameTypes[an.type.toLowerCase()] ?? an.type) : '';
            return `<div class="pi-alt-name">${escapeHtml(an.full)}${typeLabel ? ` (${escapeHtml(typeLabel)})` : ''}</div>`;
          })
          .join('')}
        <div class="pi-meta-row">
          <span class="pi-badge">${escapeHtml(sexText)}</span>
          ${Boolean(settings.showIds ?? true) ? `<span class="pi-badge pi-badge-mono">${escapeHtml(s.idLabel)}: ${escapeHtml(person.id)}</span>` : ''}
          ${!forPrint && person.id !== rootPersonId ? `<button type="button" id="btn-set-root" class="pi-set-root">${escapeHtml(s.setRoot)}</button>` : ''}
        </div>
      </div>
    </header>

    ${
      familyGroupsHtml
        ? `<section class="pi-section">
            <h2 class="pi-section-title">${escapeHtml(s.immediateFamily)}</h2>
            ${familyGroupsHtml}
          </section>`
        : ''
    }

    ${
      eventsHtml
        ? `<section class="pi-section">
            <h2 class="pi-section-title">${escapeHtml(s.events)}</h2>
            ${eventsHtml}
          </section>`
        : ''
    }

    ${
      person.attributes && person.attributes.length > 0
        ? `<section class="pi-section">
            <h2 class="pi-section-title">${escapeHtml(s.attributes)}</h2>
            <dl class="pi-attr-list">
              ${person.attributes
                .map((a) => {
                  const baseTag = a.type.split(':')[0]!;
                  const label = s.tags[baseTag] ?? a.type;
                  return `<dt class="pi-attr-term">${escapeHtml(label)}</dt><dd class="pi-attr-val">${escapeHtml(a.value)}</dd>`;
                })
                .join('')}
            </dl>
          </section>`
        : ''
    }

    ${
      personNotes.length > 0
        ? `<section class="pi-section">
            <h2 class="pi-section-title">${escapeHtml(s.notes)}</h2>
            ${personNotes.map((n) => `<p class="pi-note">${escapeHtml(n)}</p>`).join('')}
          </section>`
        : ''
    }

    ${renderSourcesSection(citations, lookups, settings, s)}
    ${renderLinksSection(person, s, forPrint)}
  </article>`;
}

/**
 * Patches portrait `<img>` elements in place when background media finishes loading,
 * avoiding a full `#app.innerHTML` replacement that would wipe keyboard focus and scroll position.
 */
export function patchPortraits(
  container: ParentNode,
  person: HubPerson,
  mediaUrls: ReadonlyMap<string, string>,
  locale: string,
): void {
  const portraitsEl = container.querySelector<HTMLElement>('.pi-portraits');
  if (!portraitsEl || portraitsEl.dataset.personId !== person.id) return;

  const s = tr(locale);
  const altText = person.primaryName?.full?.trim() || s.unknownName;
  const existing = new Map<string, HTMLImageElement>();
  for (const img of Array.from(portraitsEl.querySelectorAll<HTMLImageElement>('img.pi-portrait'))) {
    const mid = img.dataset.mediaId;
    if (mid) existing.set(mid, img);
  }

  let anchor: ChildNode | null = portraitsEl.firstChild;
  for (const mid of getOrderedMediaIds(person)) {
    const url = mediaUrls.get(mid);
    if (!url) continue;
    let img = existing.get(mid);
    if (!img) {
      img = portraitsEl.ownerDocument.createElement('img');
      img.className = 'pi-portrait';
      img.dataset.mediaId = mid;
      img.src = url;
      img.alt = altText;
      portraitsEl.insertBefore(img, anchor);
    } else {
      if (img.getAttribute('src') !== url) img.src = url;
      if (img.alt !== altText) img.alt = altText;
      if (img !== anchor) {
        portraitsEl.insertBefore(img, anchor);
      } else {
        anchor = anchor.nextSibling;
        continue;
      }
    }
    anchor = img.nextSibling;
  }
}

/** Renders a centered localized error state when profile loading fails. */
export function renderErrorHtml(locale: string): string {
  return `<div class="pi-empty" role="alert">${escapeHtml(tr(locale).loadError)}</div>`;
}

/** Renders a standalone printable HTML document for the active person. */
export function renderPrintDocument(options: Omit<RenderProfileOptions, 'forPrint'>): string {
  const { hubData, activePersonId, locale } = options;
  const body = renderProfileHtml({ ...options, forPrint: true });
  const lang = resolveLocale(locale);
  const person = activePersonId ? hubData.people.find((p) => p.id === activePersonId) : undefined;
  const personName = person?.primaryName?.full?.trim();
  const s = tr(locale);
  const title = personName ? `${personName} — ${s.printTitle}` : s.printTitle;
  return `<!DOCTYPE html><html lang="${lang}" data-theme="light"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${PERSON_INFO_CSS}body{margin:0;background:#fff;}</style></head><body>${body}</body></html>`;
}
