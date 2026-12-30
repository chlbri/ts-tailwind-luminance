import { normalizeSpace } from '@bemedev/tailwind-luminance';

describe('#01 => normalizeSpace', () => {
  test('#01 => defaults to oklab for undefined', () =>
    expect(normalizeSpace()).toBe('oklab'));

  test('#02 => defaults to oklab for null', () =>
    expect(normalizeSpace(null)).toBe('oklab'));

  test('#03 => defaults to oklab for non-strings', () =>
    expect(normalizeSpace(123)).toBe('oklab'));

  test('#04 => defaults to oklab for an empty string', () =>
    expect(normalizeSpace('')).toBe('oklab'));

  test('#05 => defaults to oklab for whitespace', () =>
    expect(normalizeSpace('   ')).toBe('oklab'));

  test('#06 => trims a valid space', () =>
    expect(normalizeSpace(' srgb ')).toBe('srgb'));

  test('#07 => keeps a valid space', () =>
    expect(normalizeSpace('oklch')).toBe('oklch'));

  test('#08 => defaults to oklab for an unknown space', () =>
    expect(normalizeSpace('invalid')).toBe('oklab'));
});
