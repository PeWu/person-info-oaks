import { describe, expect, it } from 'vitest';
import { escapeHtml, formatDate } from './format.js';

describe('escapeHtml', () => {
  it('escapes all HTML special characters including single quotes', () => {
    expect(escapeHtml(`<script>alert("xss" & 'test')</script>`)).toBe(
      '&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;test&#39;)&lt;/script&gt;',
    );
  });

  it('returns plain text unchanged', () => {
    expect(escapeHtml('Jan Kowalski')).toBe('Jan Kowalski');
  });
});

describe('formatDate', () => {
  it('returns empty string for undefined date', () => {
    expect(formatDate(undefined, 'en')).toBe('');
  });

  it('formats exact full date in UTC without off-by-one day shift', () => {
    const formatted = formatDate({ year: 1900, month: 1, day: 1 }, 'en-US');
    expect(formatted).toContain('1900');
    expect(formatted).toContain('Jan');
    expect(formatted).toContain('1');
    expect(formatted).not.toContain('1899');
    expect(formatted).not.toContain('Dec');
    expect(formatted).not.toContain('31');
  });

  it('preserves years below 100 without mapping to 1900s', () => {
    const formatted = formatDate({ year: 50, month: 3, day: 15 }, 'en-US');
    expect(formatted).toContain('50');
    expect(formatted).not.toContain('1950');
  });

  it('formats month+year and year-only dates', () => {
    const ym = formatDate({ year: 1945, month: 5 }, 'en-US');
    expect(ym).toContain('May');
    expect(ym).toContain('1945');
    expect(formatDate({ year: 1812 }, 'en')).toBe('1812');
  });

  it('formats localized qualifiers in EN and PL (case-insensitive)', () => {
    expect(formatDate({ year: 1920, qualifier: 'about' }, 'en')).toBe('c. 1920');
    expect(formatDate({ year: 1920, qualifier: 'about' }, 'PL-pl')).toBe('ok. 1920');
    expect(formatDate({ year: 1920, qualifier: 'before' }, 'pl')).toBe('przed 1920');
    expect(formatDate({ year: 1920, qualifier: 'after' }, 'pl')).toBe('po 1920');
    expect(formatDate({ year: 1900, qualifier: 'between', end: { year: 1905 } }, 'pl')).toBe(
      'między 1900 a 1905',
    );
  });

  it('falls back to raw date text when no structured parts are present', () => {
    expect(formatDate({ raw: 'Spring 1880' }, 'en')).toBe('Spring 1880');
  });
});
