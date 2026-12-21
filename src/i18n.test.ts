import { describe, expect, it } from 'vitest';
import manifest from '../manifest.json';
import { buildSettingsSchema, DEFAULT_SETTINGS, I18N, isPolishLocale, tr } from './i18n.js';

describe('i18n parity and locale handling', () => {
  it('keeps EN and PL top-level and nested translation keys in parity', () => {
    expect(Object.keys(I18N.pl).sort()).toEqual(Object.keys(I18N.en).sort());
    expect(Object.keys(I18N.pl.altNameTypes).sort()).toEqual(
      Object.keys(I18N.en.altNameTypes).sort(),
    );
    expect(Object.keys(I18N.pl.tags).sort()).toEqual(Object.keys(I18N.en.tags).sort());

    for (const [k, v] of Object.entries(I18N.en)) {
      if (typeof v === 'string') {
        expect(v.trim().length, `en.${k}`).toBeGreaterThan(0);
      }
    }
    for (const [k, v] of Object.entries(I18N.pl)) {
      if (typeof v === 'string') {
        expect(v.trim().length, `pl.${k}`).toBeGreaterThan(0);
      }
    }
  });

  it('matches manifest.json EN and PL metadata parity', () => {
    expect(manifest.title.trim().length).toBeGreaterThan(0);
    expect(manifest.description.trim().length).toBeGreaterThan(0);
    expect(manifest.locales.pl.title.trim().length).toBeGreaterThan(0);
    expect(manifest.locales.pl.description.trim().length).toBeGreaterThan(0);
  });

  it('detects Polish locales case-insensitively', () => {
    expect(isPolishLocale('pl')).toBe(true);
    expect(isPolishLocale('PL')).toBe(true);
    expect(isPolishLocale('PL-pl')).toBe(true);
    expect(isPolishLocale('pl-PL')).toBe(true);
    expect(isPolishLocale('en-US')).toBe(false);
    expect(tr('PL-pl')).toBe(I18N.pl);
    expect(tr('en')).toBe(I18N.en);
  });
});

describe('buildSettingsSchema', () => {
  it('exposes all 3 display settings matching DEFAULT_SETTINGS in EN and PL', () => {
    const enSchema = buildSettingsSchema('en');
    const plSchema = buildSettingsSchema('PL-pl');

    expect(enSchema.sections).toHaveLength(1);
    expect(plSchema.sections).toHaveLength(1);

    const enFields = enSchema.sections[0]!.fields;
    const plFields = plSchema.sections[0]!.fields;

    expect(enFields.map((f) => f.key).sort()).toEqual(Object.keys(DEFAULT_SETTINGS).sort());
    expect(plFields.map((f) => f.key)).toEqual(enFields.map((f) => f.key));

    for (const field of [...enFields, ...plFields]) {
      expect(field.type).toBe('boolean');
      expect(field.label.trim().length).toBeGreaterThan(0);
      if (field.type === 'boolean') {
        expect(field.default).toBe(DEFAULT_SETTINGS[field.key]);
      }
    }

    expect(enSchema.sections[0]!.title).not.toBe(plSchema.sections[0]!.title);
  });
});
