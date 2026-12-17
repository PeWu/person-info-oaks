/**
 * HTML rendering for the biographical Person Info Page (interactive view and print export).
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
        return `<span style="display:inline-block;margin:2px 6px 2px 0;padding:3px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;">${name}</span>`;
      }
      return `<button class="family-link" data-person-id="${escapeHtml(m.id)}" style="border:1px solid #cbd5e1;background:#f8fafc;color:#1d4ed8;padding:4px 10px;border-radius:8px;font-size:13px;cursor:pointer;font-weight:500;">${name}</button>`;
    })
    .join('');
  return `<div style="margin-bottom:10px;"><div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;margin-bottom:4px;">${escapeHtml(title)}</div><div style="display:flex;flex-wrap:wrap;gap:6px;">${items}</div></div>`;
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
      return `<div style="padding:10px 12px;border-left:3px solid #3b82f6;background:#f8fafc;border-radius:0 8px 8px 0;margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline;">
          <strong style="font-size:14px;color:#0f172a;">${escapeHtml(tagLabel)}${familyPartner ? ` — ${escapeHtml(familyPartner.primaryName.full)}` : ''}</strong>
          ${dateStr ? `<span style="font-size:13px;color:#334155;font-weight:500;">${escapeHtml(dateStr)}</span>` : ''}
        </div>
        ${place ? `<div style="font-size:13px;color:#475569;margin-top:2px;">${escapeHtml(place.name)}${escapeHtml(coordStr)}</div>` : ''}
        ${event.description ? `<div style="font-size:13px;color:#334155;margin-top:3px;">${escapeHtml(event.description)}</div>` : ''}
        ${evNotes.map((n) => `<div style="font-size:12px;color:#64748b;font-style:italic;margin-top:4px;">${escapeHtml(n)}</div>`).join('')}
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
  return `<section style="margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0;">
    <h2 style="font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#475569;margin:0 0 10px;">${escapeHtml(s.sources)}</h2>
    <ul style="margin:0;padding-left:18px;font-size:13px;color:#334155;">
      ${citations
        .map((c) => {
          const src = c.source ?? (c.sourceId ? lookups.sourcesById.get(c.sourceId) : undefined);
          const pieces = [
            src?.title ? `<strong>${escapeHtml(src.title)}</strong>` : '',
            src?.author ? escapeHtml(src.author) : '',
            c.page ? escapeHtml(c.page) : '',
            c.text ? `<em>${escapeHtml(c.text)}</em>` : '',
          ].filter(Boolean);
          return `<li style="margin-bottom:6px;">${pieces.join(' — ') || escapeHtml(c.id)}</li>`;
        })
        .join('')}
    </ul>
  </section>`;
}

/** Renders external profile links as shell-verified buttons (or plain URLs when printing). */
function renderLinksSection(person: HubPerson, s: Strings, forPrint: boolean): string {
  if (!person.externalLinks || person.externalLinks.length === 0) return '';
  return `<section style="margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0;">
    <h2 style="font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#475569;margin:0 0 10px;">${escapeHtml(s.links)}</h2>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      ${person.externalLinks
        .map((lnk) =>
          forPrint
            ? `<span style="font-size:13px;color:#1d4ed8;">${escapeHtml(lnk.label || lnk.url)}: ${escapeHtml(lnk.url)}</span>`
            : `<button class="ext-link-btn" data-url="${escapeHtml(lnk.url)}" style="border:1px solid #93c5fd;background:#eff6ff;color:#1d4ed8;padding:6px 12px;border-radius:8px;font-size:13px;cursor:pointer;font-weight:500;">${escapeHtml(lnk.label || lnk.url)} ↗</button>`,
        )
        .join('')}
    </div>
  </section>`;
}

/** Renders the complete HTML biographical profile for the active person (or an empty-state prompt). */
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
    return `<div style="padding:32px;color:#64748b;font-size:15px;">${escapeHtml(s.empty)}</div>`;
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
        `<img src="${escapeHtml(url)}" alt="${escapeHtml(person.primaryName.full)}" style="width:96px;height:96px;object-fit:cover;border-radius:12px;border:1px solid #e2e8f0;"/>`,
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

  return `<article style="max-width:780px;margin:0 auto;padding:24px 28px 40px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;line-height:1.5;">
    <header style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;padding-bottom:18px;border-bottom:1px solid #e2e8f0;">
      ${portraitsHtml ? `<div style="display:flex;gap:8px;">${portraitsHtml}</div>` : ''}
      <div style="flex:1;min-width:220px;">
        <h1 style="margin:0;font-size:26px;font-weight:700;line-height:1.2;">${escapeHtml(person.primaryName.full || s.unknownName)}</h1>
        ${(person.alternateNames ?? [])
          .map((an) => {
            const typeLabel = an.type ? (s.altNameTypes[an.type.toLowerCase()] ?? an.type) : '';
            return `<div style="font-size:14px;color:#64748b;margin-top:2px;">${escapeHtml(an.full)}${typeLabel ? ` (${escapeHtml(typeLabel)})` : ''}</div>`;
          })
          .join('')}
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px;">
          <span style="font-size:12px;padding:2px 8px;border-radius:999px;background:#f1f5f9;color:#334155;">${escapeHtml(sexText)}</span>
          ${Boolean(settings.showIds ?? true) ? `<span style="font-size:12px;padding:2px 8px;border-radius:999px;background:#f1f5f9;color:#475569;font-family:monospace;">${escapeHtml(s.idLabel)}: ${escapeHtml(person.id)}</span>` : ''}
          ${!forPrint && person.id !== rootPersonId ? `<button id="btn-set-root" style="border:1px solid #cbd5e1;background:#fff;color:#0f172a;padding:3px 10px;border-radius:6px;font-size:12px;cursor:pointer;">${escapeHtml(s.setRoot)}</button>` : ''}
        </div>
      </div>
    </header>

    ${
      familyGroupsHtml
        ? `<section style="margin-top:20px;">
            <h2 style="font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#475569;margin:0 0 10px;">${escapeHtml(s.immediateFamily)}</h2>
            ${familyGroupsHtml}
          </section>`
        : ''
    }

    ${
      eventsHtml
        ? `<section style="margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0;">
            <h2 style="font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#475569;margin:0 0 10px;">${escapeHtml(s.events)}</h2>
            ${eventsHtml}
          </section>`
        : ''
    }

    ${
      person.attributes && person.attributes.length > 0
        ? `<section style="margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0;">
            <h2 style="font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#475569;margin:0 0 10px;">${escapeHtml(s.attributes)}</h2>
            <dl style="margin:0;display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:13px;">
              ${person.attributes
                .map((a) => {
                  const baseTag = a.type.split(':')[0]!;
                  const label = s.tags[baseTag] ?? a.type;
                  return `<dt style="font-weight:600;color:#475569;">${escapeHtml(label)}</dt><dd style="margin:0;color:#0f172a;">${escapeHtml(a.value)}</dd>`;
                })
                .join('')}
            </dl>
          </section>`
        : ''
    }

    ${
      personNotes.length > 0
        ? `<section style="margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0;">
            <h2 style="font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#475569;margin:0 0 10px;">${escapeHtml(s.notes)}</h2>
            ${personNotes.map((n) => `<p style="margin:0 0 8px;font-size:13.5px;color:#334155;white-space:pre-line;">${escapeHtml(n)}</p>`).join('')}
          </section>`
        : ''
    }

    ${renderSourcesSection(citations, lookups, settings, s)}
    ${renderLinksSection(person, s, forPrint)}
  </article>`;
}
