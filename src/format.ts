/**
 * Text escaping and localized genealogical date formatting helpers.
 */

import type { SimpleDate } from '@oaksjs/plugin';

/** Escapes HTML special characters for safe interpolation into markup and attributes. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Formats a single year/month/day date part using `Intl.DateTimeFormat`, falling back to ISO format. */
function formatDatePart(
  part: { year?: number; month?: number; day?: number },
  locale: string,
): string {
  if (part.year && part.month && part.day) {
    try {
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(Date.UTC(part.year, part.month - 1, part.day)));
    } catch {
      return `${part.year}-${String(part.month).padStart(2, '0')}-${String(part.day).padStart(2, '0')}`;
    }
  }
  if (part.year && part.month) {
    try {
      return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short' }).format(
        new Date(Date.UTC(part.year, part.month - 1, 1)),
      );
    } catch {
      return `${part.year}-${String(part.month).padStart(2, '0')}`;
    }
  }
  return part.year ? String(part.year) : '';
}

/** Formats a genealogical `SimpleDate` (exact, qualified, or range) in the active locale. */
export function formatDate(d: SimpleDate | undefined, locale: string): string {
  if (!d) return '';
  const base = formatDatePart(d, locale);
  if (!base) return d.raw ?? '';
  const pl = locale.startsWith('pl');
  switch (d.qualifier) {
    case 'about':
      return `${pl ? 'ok.' : 'abt.'} ${base}`;
    case 'before':
      return `${pl ? 'przed' : 'bef.'} ${base}`;
    case 'after':
      return `${pl ? 'po' : 'aft.'} ${base}`;
    case 'calculated':
      return `${pl ? 'obl.' : 'cal.'} ${base}`;
    case 'estimated':
      return `${pl ? 'szac.' : 'est.'} ${base}`;
    case 'between':
      return d.end
        ? `${pl ? 'między' : 'bet.'} ${base} ${pl ? 'a' : 'and'} ${formatDatePart(d.end, locale)}`
        : base;
    case 'from_to':
      return d.end ? `${base} – ${formatDatePart(d.end, locale)}` : base;
    default:
      return base;
  }
}
