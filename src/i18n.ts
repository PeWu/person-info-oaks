/**
 * Localization strings, GEDCOM tag labels, default display settings,
 * and OAKS settings schema for Person Info Page.
 */

import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';

/** Localized UI labels and GEDCOM event/attribute tag translations (EN/PL). */
export const I18N = {
  en: {
    sectionDisplay: 'Profile Page Options',
    showIds: 'Show Person ID',
    showSources: 'Show Sources & Citations',
    showNotes: 'Show Notes',
    showCoordinates: 'Show Place Coordinates',
    immediateFamily: 'Immediate Family',
    parents: 'Parents',
    spouses: 'Spouses & Partners',
    children: 'Children',
    siblings: 'Siblings',
    events: 'Life Events',
    attributes: 'Facts & Attributes',
    notes: 'Notes',
    sources: 'Sources & Citations',
    links: 'External Links',
    idLabel: 'Identification',
    setRoot: 'Focus as Root',
    empty: 'Select a person to inspect their biographical profile.',
    unknownName: 'N.N.',
    sexM: 'Male',
    sexF: 'Female',
    sexX: 'Non-binary',
    sexU: 'Unknown',
    tags: {
      BIRT: 'Birth',
      CHR: 'Christening',
      BAPM: 'Baptism',
      DEAT: 'Death',
      BURI: 'Burial',
      CREM: 'Cremation',
      MARR: 'Marriage',
      DIV: 'Divorce',
      ENGA: 'Engagement',
      OCCU: 'Occupation',
      TITL: 'Title',
      RESI: 'Residence',
      EDUC: 'Education',
      CENS: 'Census',
      EMIG: 'Emigration',
      IMMI: 'Immigration',
      NATU: 'Naturalization',
      EVEN: 'Event',
      FACT: 'Fact',
      RELI: 'Religion',
    } as Record<string, string>,
  },
  pl: {
    sectionDisplay: 'Opcje karty osoby',
    showIds: 'Pokaż identyfikator (ID)',
    showSources: 'Pokaż źródła i cytowania',
    showNotes: 'Pokaż notatki',
    showCoordinates: 'Pokaż współrzędne miejsc',
    immediateFamily: 'Najbliższa rodzina',
    parents: 'Rodzice',
    spouses: 'Małżonkowie i partnerzy',
    children: 'Dzieci',
    siblings: 'Rodzeństwo',
    events: 'Wydarzenia życiowe',
    attributes: 'Fakty i atrybuty',
    notes: 'Notatki',
    sources: 'Źródła i cytowania',
    links: 'Linki zewnętrzne',
    idLabel: 'Identyfikator',
    setRoot: 'Pokaż drzewo dla tej osoby',
    empty: 'Wybierz osobę, aby zobaczyć jej szczegółowy profil.',
    unknownName: 'N.N.',
    sexM: 'Mężczyzna',
    sexF: 'Kobieta',
    sexX: 'Niebinarna',
    sexU: 'Nieznana',
    tags: {
      BIRT: 'Urodzenie',
      CHR: 'Chrzest',
      BAPM: 'Chrzest',
      DEAT: 'Śmierć',
      BURI: 'Pogrzeb',
      CREM: 'Kremacja',
      MARR: 'Ślub',
      DIV: 'Rozwód',
      ENGA: 'Zaręczyny',
      OCCU: 'Zawód',
      TITL: 'Tytuł',
      RESI: 'Zamieszkanie',
      EDUC: 'Wykształcenie',
      CENS: 'Spis ludności',
      EMIG: 'Emigracja',
      IMMI: 'Imigracja',
      NATU: 'Naturalizacja',
      EVEN: 'Wydarzenie',
      FACT: 'Fakt',
      RELI: 'Wyznanie',
    } as Record<string, string>,
  },
} as const;

export type Strings = (typeof I18N)[keyof typeof I18N];

/** Returns localized UI strings for the given BCP-47 locale tag. */
export function tr(locale: string): Strings {
  return locale.startsWith('pl') ? I18N.pl : I18N.en;
}

/** Default display settings showing full biography, notes, sources, and coordinates. */
export const DEFAULT_SETTINGS: SettingsValues = {
  showIds: true,
  showSources: true,
  showNotes: true,
  showCoordinates: true,
};

/** Builds the OAKS settings schema (empty — full profile is always shown without extra toggles). */
export function buildSettingsSchema(_locale: string): SettingsSchema {
  return {
    sections: [],
  };
}
