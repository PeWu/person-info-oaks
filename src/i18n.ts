/**
 * Localization strings, GEDCOM tag labels, default display settings,
 * and OAKS settings schema for Person Info Page.
 */

import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';

/** Localized UI labels and GEDCOM event/attribute tag translations (EN/PL). */
export const I18N = {
  en: {
    immediateFamily: 'Immediate family',
    parents: 'Parents',
    spouses: 'Spouses & partners',
    children: 'Children',
    siblings: 'Siblings',
    events: 'Life events',
    attributes: 'Facts & attributes',
    notes: 'Notes',
    sources: 'Sources & citations',
    links: 'External links',
    idLabel: 'ID',
    setRoot: 'Show chart for this person',
    printTitle: 'Person profile',
    empty: 'Select a person to view their biographical profile.',
    notFound: 'Person not found.',
    retry: 'Retry',
    loading: 'The profile is still loading.',
    partial: 'This profile shows only the data loaded from the source.',
    dismiss: 'Dismiss notice',
    loadError: 'Could not load person profile.',
    unknownName: 'N.N.',
    sexM: 'Male',
    sexF: 'Female',
    sexX: 'Non-binary',
    sexU: 'Unknown sex',
    settingsDisplay: 'Display',
    settingShowIds: 'Show record IDs',
    settingShowNotes: 'Show notes',
    settingShowSources: 'Show sources and citations',
    altNameTypes: {
      maiden: 'maiden',
      birth: 'birth',
      married: 'married',
      aka: 'aka',
      immigrant: 'immigrant',
    } as Record<string, string>,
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
      EXID: 'External ID',
    } as Record<string, string>,
  },
  pl: {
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
    idLabel: 'ID',
    setRoot: 'Ustaw jako osobę główną',
    printTitle: 'Profil osoby',
    empty: 'Wybierz osobę, aby zobaczyć jej szczegółowy profil.',
    notFound: 'Nie znaleziono osoby.',
    retry: 'Ponów próbę',
    loading: 'Trwa ładowanie profilu.',
    partial: 'Profil przedstawia tylko dane wczytane ze źródła.',
    dismiss: 'Zamknij powiadomienie',
    loadError: 'Nie udało się załadować profilu osoby.',
    unknownName: 'N.N.',
    sexM: 'Mężczyzna',
    sexF: 'Kobieta',
    sexX: 'Osoba niebinarna',
    sexU: 'Płeć nieznana',
    settingsDisplay: 'Wyświetlanie',
    settingShowIds: 'Pokaż identyfikatory rekordów',
    settingShowNotes: 'Pokaż notatki',
    settingShowSources: 'Pokaż źródła i cytowania',
    altNameTypes: {
      maiden: 'panieńskie',
      birth: 'rodowe',
      married: 'po mężu',
      aka: 'alias',
      immigrant: 'imigracyjne',
    } as Record<string, string>,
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
      EXID: 'Identyfikator zewnętrzny',
    } as Record<string, string>,
  },
} as const;

export type Strings = (typeof I18N)[keyof typeof I18N];

/** Returns `true` when the BCP-47 locale tag selects Polish (case-insensitive). */
export function isPolishLocale(locale: string): boolean {
  return locale.toLowerCase().startsWith('pl');
}

/** Returns localized UI strings for the given BCP-47 locale tag. */
export function tr(locale: string): Strings {
  return isPolishLocale(locale) ? I18N.pl : I18N.en;
}

/** Default display settings showing full biography, notes, and sources. */
export const DEFAULT_SETTINGS: SettingsValues = {
  showIds: true,
  showSources: true,
  showNotes: true,
};

/** Builds the localized OAKS settings schema exposing profile display toggles. */
export function buildSettingsSchema(locale: string): SettingsSchema {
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
