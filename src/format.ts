/**
 * Text escaping and localized genealogical date formatting helpers.
 */

import type { SimpleDate } from '@oaksjs/plugin';
import { escapeHtml, formatSimpleDate } from '@oaksjs/plugin/helpers';

export { escapeHtml };

/** Formats a genealogical `SimpleDate` (exact, qualified, or range) in the active locale using UTC. */
export function formatDate(d: SimpleDate | undefined, locale: string): string {
  return formatSimpleDate(d, { locale });
}
