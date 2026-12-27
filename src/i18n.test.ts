import { describe, expect, it } from 'vitest';
import manifest from '../manifest.json';
import {
  buildSettingsSchema,
  DEFAULT_SETTINGS,
  I18N,
  resolveLocale,
  SUPPORTED_LOCALES,
  tr,
} from './i18n.js';
import { renderPrintDocument } from './render.js';

const EXPECTED_LOCALES = [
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
] as const;

function extractPlaceholders(value: string): string[] {
  return Array.from(value.matchAll(/\{\{[^}]+\}\}|\{[^}]+\}/g), (m) => m[0]).sort();
}

function flattenStrings(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      result[path] = value;
    } else if (value && typeof value === 'object') {
      Object.assign(result, flattenStrings(value as Record<string, unknown>, path));
    }
  }
  return result;
}

describe('i18n parity and locale handling', () => {
  it('supports all 15 expected locales', () => {
    expect([...SUPPORTED_LOCALES].sort()).toEqual([...EXPECTED_LOCALES]);
    expect(Object.keys(I18N).sort()).toEqual([...EXPECTED_LOCALES]);
  });

  it('keeps top-level keys, nested keys, non-empty values, and placeholders in parity with EN', () => {
    const enFlat = flattenStrings(I18N.en as unknown as Record<string, unknown>);
    const enKeys = Object.keys(enFlat).sort();

    for (const locale of EXPECTED_LOCALES) {
      const catalog = I18N[locale];
      expect(Object.keys(catalog).sort(), `${locale} top-level keys`).toEqual(
        Object.keys(I18N.en).sort(),
      );
      expect(Object.keys(catalog.altNameTypes).sort(), `${locale}.altNameTypes`).toEqual(
        Object.keys(I18N.en.altNameTypes).sort(),
      );
      expect(Object.keys(catalog.tags).sort(), `${locale}.tags`).toEqual(
        Object.keys(I18N.en.tags).sort(),
      );

      const flat = flattenStrings(catalog as unknown as Record<string, unknown>);
      expect(Object.keys(flat).sort(), `${locale} flattened keys`).toEqual(enKeys);

      for (const [key, value] of Object.entries(flat)) {
        expect(value.trim().length, `${locale}.${key}`).toBeGreaterThan(0);
        expect(extractPlaceholders(value), `${locale}.${key} placeholders`).toEqual(
          extractPlaceholders(enFlat[key]!),
        );
      }
    }
  });

  it('matches manifest.json metadata parity and length limits across all 15 locales', () => {
    expect(manifest.title.trim().length).toBeGreaterThan(0);
    expect(manifest.title.length).toBeLessThanOrEqual(120);
    expect(manifest.description.trim().length).toBeGreaterThan(0);
    expect(manifest.description.length).toBeLessThanOrEqual(500);

    const nonEnLocales = EXPECTED_LOCALES.filter((l) => l !== 'en');
    expect(Object.keys(manifest.locales).sort()).toEqual([...nonEnLocales]);

    for (const locale of nonEnLocales) {
      const entry = manifest.locales[locale];
      expect(entry.title.trim().length, `manifest.locales.${locale}.title`).toBeGreaterThan(0);
      expect(entry.title.length, `manifest.locales.${locale}.title length`).toBeLessThanOrEqual(
        120,
      );
      expect(
        entry.description.trim().length,
        `manifest.locales.${locale}.description`,
      ).toBeGreaterThan(0);
      expect(
        entry.description.length,
        `manifest.locales.${locale}.description length`,
      ).toBeLessThanOrEqual(500);
      expect('readme' in entry, `manifest.locales.${locale} must not inline readme`).toBe(false);
    }
  });

  it('resolves all 15 locales, regional/POSIX variants, and falls back to EN', () => {
    for (const locale of EXPECTED_LOCALES) {
      expect(resolveLocale(locale)).toBe(locale);
      expect(resolveLocale(locale.toUpperCase())).toBe(locale);
      expect(resolveLocale(`${locale}-XX`)).toBe(locale);
      expect(resolveLocale(` ${locale.toUpperCase()}_XX.UTF-8@euro `)).toBe(locale);
      expect(tr(locale)).toBe(I18N[locale]);
      expect(tr(`${locale}-XX`)).toBe(I18N[locale]);
    }

    expect(resolveLocale(undefined)).toBe('en');
    expect(resolveLocale('')).toBe('en');
    expect(resolveLocale('   ')).toBe('en');
    expect(resolveLocale('ja-JP')).toBe('en');
    expect(resolveLocale('toString')).toBe('en');
    expect(tr('ja-JP')).toBe(I18N.en);
  });

  it('sets the resolved lang attribute on exported print documents', () => {
    for (const locale of EXPECTED_LOCALES) {
      const doc = renderPrintDocument({
        hubData: { people: [], families: [] },
        mediaUrls: new Map(),
        activePersonId: null,
        rootPersonId: null,
        locale: `${locale}-XX`,
        settings: DEFAULT_SETTINGS,
      });
      expect(doc).toContain(`<html lang="${locale}" data-theme="light">`);
    }

    const fallbackDoc = renderPrintDocument({
      hubData: { people: [], families: [] },
      mediaUrls: new Map(),
      activePersonId: null,
      rootPersonId: null,
      locale: 'ja-JP',
      settings: DEFAULT_SETTINGS,
    });
    expect(fallbackDoc).toContain('<html lang="en" data-theme="light">');
  });
});

describe('buildSettingsSchema', () => {
  it('exposes all 3 display settings matching DEFAULT_SETTINGS across all 15 locales', () => {
    const enSchema = buildSettingsSchema('en');
    expect(enSchema.sections).toHaveLength(1);
    const enFields = enSchema.sections[0]!.fields;
    expect(enFields.map((f) => f.key).sort()).toEqual(Object.keys(DEFAULT_SETTINGS).sort());

    for (const locale of EXPECTED_LOCALES) {
      const schema = buildSettingsSchema(`${locale.toUpperCase()}-xx`);
      expect(schema.sections).toHaveLength(1);
      expect(schema.sections[0]!.title.trim().length, `${locale} section title`).toBeGreaterThan(0);

      const fields = schema.sections[0]!.fields;
      expect(fields.map((f) => f.key)).toEqual(enFields.map((f) => f.key));
      for (const field of fields) {
        expect(field.type).toBe('boolean');
        expect(field.label.trim().length, `${locale}.${field.key}`).toBeGreaterThan(0);
        if (field.type === 'boolean') {
          expect(field.default).toBe(DEFAULT_SETTINGS[field.key]);
        }
      }
    }

    expect(enSchema.sections[0]!.title).not.toBe(buildSettingsSchema('PL-pl').sections[0]!.title);
  });
});
