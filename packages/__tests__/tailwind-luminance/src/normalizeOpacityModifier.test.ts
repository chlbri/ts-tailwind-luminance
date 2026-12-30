import { normalizeOpacityModifier } from '@bemedev/tailwind-luminance';

describe('#01 => normalizeOpacityModifier with bare numbers', () => {
  test('#01 => treats 50 as a percentage', () =>
    expect(normalizeOpacityModifier('50')).toBe('50%'));

  test('#02 => treats 37 as a percentage', () =>
    expect(normalizeOpacityModifier('37')).toBe('37%'));

  test('#03 => treats 0 as zero percent', () =>
    expect(normalizeOpacityModifier('0')).toBe('0%'));

  test('#04 => treats 1 as full opacity', () =>
    expect(normalizeOpacityModifier('1')).toBe('100%'));

  test('#05 => treats 0.5 as a fraction', () =>
    expect(normalizeOpacityModifier('0.5')).toBe('50%'));

  test('#06 => treats .5 as a fraction', () =>
    expect(normalizeOpacityModifier('.5')).toBe('50%'));

  test('#07 => treats 0.45 as a fraction', () =>
    expect(normalizeOpacityModifier('0.45')).toBe('45%'));

  test('#08 => treats 2 as two percent', () =>
    expect(normalizeOpacityModifier('2')).toBe('2%'));

  test('#09 => trims surrounding whitespace', () =>
    expect(normalizeOpacityModifier(' 50 ')).toBe('50%'));
});

describe('#02 => normalizeOpacityModifier with percentages', () => {
  test('#01 => preserves an integer percentage', () =>
    expect(normalizeOpacityModifier('50%')).toBe('50%'));

  test('#02 => removes trailing zeros', () =>
    expect(normalizeOpacityModifier('50.0%')).toBe('50%'));

  test('#03 => preserves a leading-dot percentage', () =>
    expect(normalizeOpacityModifier('.5%')).toBe('0.5%'));

  test('#04 => preserves values above one hundred', () =>
    expect(normalizeOpacityModifier('150%')).toBe('150%'));
});

describe('#03 => normalizeOpacityModifier with invalid values', () => {
  test('#01 => returns null for null', () =>
    expect(normalizeOpacityModifier(null)).toBeNull());

  test('#02 => returns null for undefined', () =>
    expect(normalizeOpacityModifier(undefined)).toBeNull());

  test('#03 => returns null for an empty string', () =>
    expect(normalizeOpacityModifier('')).toBeNull());

  test('#04 => returns null for non-numeric text', () =>
    expect(normalizeOpacityModifier('foo')).toBeNull());

  test('#05 => returns null for a bare percent sign', () =>
    expect(normalizeOpacityModifier('%')).toBeNull());

  test('#06 => returns null for a doubled percent sign', () =>
    expect(normalizeOpacityModifier('50%%')).toBeNull());

  test('#07 => returns null for a negative number', () =>
    expect(normalizeOpacityModifier('-50')).toBeNull());

  test('#08 => returns null for double leading hyphens', () =>
    expect(normalizeOpacityModifier('--50')).toBeNull());

  test('#09 => returns null for a legacy luminance modifier', () =>
    expect(normalizeOpacityModifier('50-lum')).toBeNull());

  test('#10 => returns null when the number overflows', () =>
    expect(normalizeOpacityModifier('9'.repeat(400))).toBeNull());
});
