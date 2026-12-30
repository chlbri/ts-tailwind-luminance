import { normalizeRange } from '@bemedev/tailwind-luminance';

describe('#01 => normalizeRange', () => {
  test('#01 => defaults to 200', () => expect(normalizeRange()).toBe(200));
  test('#02 => keeps 200', () => expect(normalizeRange(200)).toBe(200));
  test('#03 => keeps 100', () => expect(normalizeRange(100)).toBe(100));
  test('#04 => parses 100', () => expect(normalizeRange('100')).toBe(100));
  test('#05 => parses 200', () => expect(normalizeRange('200')).toBe(200));

  test('#06 => falls back for other numbers', () =>
    expect(normalizeRange(50)).toBe(200));

  test('#07 => NaN fallback', () => expect(normalizeRange(NaN)).toBe(200));

  test('#08 => parses padded strings', () =>
    expect(normalizeRange(' 100 ')).toBe(100));
});
