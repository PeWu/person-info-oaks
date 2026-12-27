/**
 * Shared TypeScript contracts for Person Info Page localization catalogs.
 */

export type AltNameType = 'maiden' | 'birth' | 'married' | 'aka' | 'immigrant';

export type GedcomTag =
  | 'BIRT'
  | 'CHR'
  | 'BAPM'
  | 'DEAT'
  | 'BURI'
  | 'CREM'
  | 'MARR'
  | 'DIV'
  | 'ENGA'
  | 'OCCU'
  | 'TITL'
  | 'RESI'
  | 'EDUC'
  | 'CENS'
  | 'EMIG'
  | 'IMMI'
  | 'NATU'
  | 'EVEN'
  | 'FACT'
  | 'RELI'
  | 'EXID';

interface BaseStrings {
  readonly immediateFamily: string;
  readonly parents: string;
  readonly spouses: string;
  readonly children: string;
  readonly siblings: string;
  readonly events: string;
  readonly attributes: string;
  readonly notes: string;
  readonly sources: string;
  readonly links: string;
  readonly idLabel: string;
  readonly setRoot: string;
  readonly printTitle: string;
  readonly empty: string;
  readonly notFound: string;
  readonly retry: string;
  readonly loading: string;
  readonly partial: string;
  readonly dismiss: string;
  readonly loadError: string;
  readonly unknownName: string;
  readonly sexM: string;
  readonly sexF: string;
  readonly sexX: string;
  readonly sexU: string;
  readonly settingsDisplay: string;
  readonly settingShowIds: string;
  readonly settingShowNotes: string;
  readonly settingShowSources: string;
}

/** Exact translation catalog shape enforced on every locale definition. */
export interface LocaleStrings extends BaseStrings {
  readonly altNameTypes: Readonly<Record<AltNameType, string>>;
  readonly tags: Readonly<Record<GedcomTag, string>>;
}

/** Runtime translation catalog allowing dynamic tag and alternate-name-type lookups. */
export interface Strings extends BaseStrings {
  readonly altNameTypes: Readonly<Record<string, string | undefined>>;
  readonly tags: Readonly<Record<string, string | undefined>>;
}
