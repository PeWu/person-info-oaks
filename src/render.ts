/**
 * HTML rendering and theme-aware CSS for the biographical Person Info Page
 * (interactive view and print export).
 */

import type { HubCitation, HubData, HubPerson, SettingsValues } from '@oaksjs/plugin';
import { escapeHtml, formatDate } from './format.js';
import {
  buildLookups,
  collectCitations,
  collectChronologicalEvents,
  collectImmediateFamily,
  type HubLookups,
  type TimelineEvent,
} from './hub-model.js';
import { tr, type Strings } from './i18n.js';

export interface RenderProfileOptions {
  hubData: HubData;
  mediaUrls: ReadonlyMap<string, string>;
  activePersonId: string | null;
  rootPersonId: string | null;
  locale: string;
  settings: SettingsValues;
  forPrint: boolean;
}

/** Theme-aware stylesheet using `--oaks-*` tokens with light/dark fallbacks. */
export const PERSON_INFO_CSS = `:root {
  color-scheme: light;
  --pi-bg: var(--oaks-bg, #ffffff);
  --pi-subtle: var(--oaks-canvas, #f8fafc);
  --pi-surface-hover: var(--oaks-surface-hover, #f1f5f9);
  --pi-text: var(--oaks-text, #0f172a);
  --pi-text-secondary: #334155;
  --pi-text-muted: var(--oaks-text-muted, #64748b);
  --pi-border: var(--oaks-border, #e2e8f0);
  --pi-border-strong: var(--oaks-border-strong, #cbd5e1);
  --pi-accent: var(--oaks-accent, #2563eb);
  --pi-accent-soft: var(--oaks-accent-soft, #eff6ff);
  --pi-accent-text: var(--oaks-accent-text, #1d4ed8);
  --pi-badge-bg: #f1f5f9;
  --pi-badge-text: #334155;
}
[data-theme="dark"] {
  color-scheme: dark;
  --pi-bg: var(--oaks-bg, #0f172a);
  --pi-subtle: #1e293b;
  --pi-surface-hover: var(--oaks-surface-hover, #334155);
  --pi-text: var(--oaks-text, #f1f5f9);
  --pi-text-secondary: #cbd5e1;
  --pi-text-muted: var(--oaks-text-muted, #94a3b8);
  --pi-border: var(--oaks-border, #334155);
  --pi-border-strong: var(--oaks-border-strong, #475569);
  --pi-accent: var(--oaks-accent, #60a5fa);
  --pi-accent-soft: var(--oaks-accent-soft, rgba(96, 165, 250, 0.16));
  --pi-accent-text: var(--oaks-accent-text, #93c5fd);
  --pi-badge-bg: #1e293b;
  --pi-badge-text: #cbd5e1;
}
#app {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  background: var(--pi-bg);
  color: var(--pi-text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.pi-empty {
  display: flex;
  align-items: center;
  justify-content: center;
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
  gap: 8px;
}
.pi-portrait {
  width: 96px;
  height: 96px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid var(--pi-border);
}
.pi-header-body {
  flex: 1;
  min-width: 220px;
}
.pi-name {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
}
.pi-alt-name {
  font-size: 14px;
  color: var(--pi-text-muted);
  margin-top: 2px;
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
}
.pi-set-root:hover {
  background: var(--pi-accent);
  color: #ffffff;
}
.pi-set-root:focus-visible,
.family-link:focus-visible,
.ext-link-btn:focus-visible {
  outline: 2px solid var(--pi-accent);
  outline-offset: 1px;
}
.pi-section {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--pi-border);
}
.pi-section-first {
  margin-top: 20px;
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
  margin-bottom: 4px;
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
  justify-content: space-between;
  gap: 12px;
  align-items: baseline;
}
.pi-event-title {
  font-size: 14px;
  color: var(--pi-text);
}
.pi-event-date {
  font-size: 13px;
  color: var(--pi-text-secondary);
  font-weight: 500;
}
.pi-event-place {
  font-size: 13px;
  color: var(--pi-text-muted);
  margin-top: 2px;
}
.pi-event-desc {
  font-size: 13px;
  color: var(--pi-text-secondary);
  margin-top: 3px;
}
.pi-event-note {
  font-size: 12px;
  color: var(--pi-text-muted);
  font-style: italic;
  margin-top: 4px;
}
.pi-attr-list {
  margin: 0;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 6px 14px;
  font-size: 13px;
}
.pi-attr-term {
  font-weight: 600;
  color: var(--pi-text-muted);
}
.pi-attr-val {
  margin: 0;
  color: var(--pi-text);
}
.pi-note {
  margin: 0 0 8px;
  font-size: 13.5px;
  color: var(--pi-text-secondary);
  white-space: pre-line;
}
.pi-sources {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  color: var(--pi-text-secondary);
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
}
.ext-link-btn:hover {
  background: var(--pi-accent);
  color: #ffffff;
}
.pi-print-link {
  font-size: 13px;
  color: var(--pi-accent-text);
}
.family-link:focus-visible,
.pi-set-root:focus-visible,
.ext-link-btn:focus-visible {
  outline: 2px solid var(--pi-accent);
  outline-offset: 1px;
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
      const name = escapeHtml(m.primaryName.full || s.unknownName);
      if (forPrint) {
        return `<span class="pi-print-chip">${name}</span>`;
      }
      return `<button type="button" class="family-link" data-person-id="${escapeHtml(m.id)}">${name}</button>`;
    })
    .join('');
  return `<div class="pi-family-group"><div class="pi-family-label">${escapeHtml(title)}</div><div class="pi-chip-row">${items}</div></div>`;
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
      const tagLabel = event.label || s.tags[event.type] || event.type;
      const dateStr = formatDate(event.date, locale);
      const place = lookups.resolvePlace(event);
      const coordStr =
        Boolean(settings.showCoordinates ?? true) && place?.coordinates
          ? ` (${place.coordinates.lat.toFixed(4)}, ${place.coordinates.lng.toFixed(4)})`
          : '';
      const evNotes = Boolean(settings.showNotes ?? true)
        ? (event.notes ?? [])
            .map((r) => lookups.resolveNote(r)?.text)
            .filter((t): t is string => Boolean(t))
        : [];
      return `<div class="pi-event">
        <div class="pi-event-head">
          <strong class="pi-event-title">${escapeHtml(tagLabel)}${familyPartner ? ` — ${escapeHtml(familyPartner.primaryName.full)}` : ''}</strong>
          ${dateStr ? `<span class="pi-event-date">${escapeHtml(dateStr)}</span>` : ''}
        </div>
        ${place ? `<div class="pi-event-place">${escapeHtml(place.name)}${escapeHtml(coordStr)}</div>` : ''}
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
        .map((lnk) =>
          forPrint
            ? `<span class="pi-print-link">${escapeHtml(lnk.label || lnk.url)}: ${escapeHtml(lnk.url)}</span>`
            : `<button type="button" class="ext-link-btn" data-url="${escapeHtml(lnk.url)}">${escapeHtml(lnk.label || lnk.url)} ↗</button>`,
        )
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
}: RenderProfileOptions): string {
  const s = tr(locale);
  const lookups = buildLookups(hubData);
  const person = activePersonId ? lookups.peopleById.get(activePersonId) : undefined;

  if (!person) {
    return `<div class="pi-empty">${escapeHtml(s.empty)}</div>`;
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

  const portraitsHtml = person.mediaIds
    .map((mid) => mediaUrls.get(mid))
    .filter((u): u is string => Boolean(u))
    .map(
      (url) =>
        `<img class="pi-portrait" src="${escapeHtml(url)}" alt="${escapeHtml(person.primaryName.full)}"/>`,
    )
    .join('');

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

  return `<article class="pi-article">
    <header class="pi-header">
      ${portraitsHtml ? `<div class="pi-portraits">${portraitsHtml}</div>` : ''}
      <div class="pi-header-body">
        <h1 class="pi-name">${escapeHtml(person.primaryName.full || s.unknownName)}</h1>
        ${(person.alternateNames ?? [])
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
        ? `<section class="pi-section-first">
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
