import { parseLuminanceModifier } from '@bemedev/tailwind-luminance';

describe('#01 => parseLuminanceModifier', () => {
  test('#01 => 0', () => expect(parseLuminanceModifier('0-lum')).toBe(0));

  test('#02 => parses an integer', () =>
    expect(parseLuminanceModifier('25-lum')).toBe(25));

  test('#03 => parses a decimal', () =>
    expect(parseLuminanceModifier('25.5-lum')).toBe(25.5));

  test('#04 => parses 200', () =>
    expect(parseLuminanceModifier('200-lum')).toBe(200));

  test('#05 => returns null without a -lum suffix', () =>
    expect(parseLuminanceModifier('25')).toBeNull());

  test('#06 => returns null without a number', () =>
    expect(parseLuminanceModifier('lum')).toBeNull());

  test('#07 => returns null for null', () =>
    expect(parseLuminanceModifier(null)).toBeNull());

  test('#08 => returns null for undefined', () =>
    expect(parseLuminanceModifier(undefined)).toBeNull());

  test('#09 => returns null for an empty string', () =>
    expect(parseLuminanceModifier('')).toBeNull());

  test('#10 => returns null for a negative value', () =>
    expect(parseLuminanceModifier('-25-lum')).toBeNull());

  test('#11 => returns null for a trailing suffix', () =>
    expect(parseLuminanceModifier('25-lum-extra')).toBeNull());

  test('#12 => returns null when the number overflows', () =>
    expect(parseLuminanceModifier('9'.repeat(400) + '-lum')).toBeNull());

  test('#13 => parses a leading-dot decimal', () =>
    expect(parseLuminanceModifier('.5-lum')).toBe(0.5));
});
