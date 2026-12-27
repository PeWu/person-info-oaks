/**
 * Localization strings, GEDCOM tag labels, default display settings,
 * and OAKS settings schema for Person Info Page.
 */

import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';
import { bg } from './locales/bg.js';
import { cs } from './locales/cs.js';
import { de } from './locales/de.js';
import { en } from './locales/en.js';
import { es } from './locales/es.js';
import { fi } from './locales/fi.js';
import { fr } from './locales/fr.js';
import { hu } from './locales/hu.js';
import { it } from './locales/it.js';
import { nl } from './locales/nl.js';
import { pl } from './locales/pl.js';
import { pt } from './locales/pt.js';
import { ru } from './locales/ru.js';
import { sv } from './locales/sv.js';
import type { LocaleStrings, Strings } from './locales/types.js';
import { uk } from './locales/uk.js';

export type { AltNameType, GedcomTag, LocaleStrings, Strings } from './locales/types.js';

const LOCALES = {
  bg,
  cs,
  de,
  en,
  es,
  fi,
  fr,
  hu,
  it,
  nl,
  pl,
  pt,
  ru,
  sv,
  uk,
} as const satisfies Record<string, LocaleStrings>;

export type SupportedLocale = keyof typeof LOCALES;

/** Ordered list of all 15 supported primary locale codes. */
export const SUPPORTED_LOCALES: readonly SupportedLocale[] = [
  'bg',
  'cs',
  'de',
  'en',
  'es',
  'fi',
  'fr',
  'hu',
  'it',
  'nl',
  'pl',
  'pt',
  'ru',
  'sv',
  'uk',
];

/** Localized UI labels and GEDCOM event/attribute tag translations across all supported locales. */
export const I18N: Readonly<Record<SupportedLocale, Strings>> = LOCALES;

/**
 * Resolves a BCP-47 or POSIX locale tag to its supported primary language subtag,
 * falling back to `'en'` when missing or unsupported.
 */
export function resolveLocale(locale: string | undefined): SupportedLocale {
  const primary = locale
    ?.trim()
    .split(/[-_.@]/)[0]
    ?.toLowerCase();
  if (primary && Object.prototype.hasOwnProperty.call(LOCALES, primary)) {
    return primary as SupportedLocale;
  }
  return 'en';
}

/** Returns localized UI strings for the given locale tag, falling back to English. */
export function tr(locale: string | undefined): Strings {
  return I18N[resolveLocale(locale)];
}

/** Default display settings showing full biography, notes, and sources. */
export const DEFAULT_SETTINGS: SettingsValues = {
  showIds: true,
  showSources: true,
  showNotes: true,
};

/** Builds the localized OAKS settings schema exposing profile display toggles. */
export function buildSettingsSchema(locale: string | undefined): SettingsSchema {
  const s = tr(locale);
  return {
    sections: [
      {
        id: 'display',
        title: s.settingsDisplay,
        fields: [
          {
            key: 'showIds',
            type: 'boolean',
            label: s.settingShowIds,
            default: true,
          },
          {
            key: 'showNotes',
            type: 'boolean',
            label: s.settingShowNotes,
            default: true,
          },
          {
            key: 'showSources',
            type: 'boolean',
            label: s.settingShowSources,
            default: true,
          },
        ],
      },
    ],
  };
}
