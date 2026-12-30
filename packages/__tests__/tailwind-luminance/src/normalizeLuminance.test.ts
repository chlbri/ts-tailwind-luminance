import { normalizeLuminance } from '@bemedev/tailwind-luminance';

describe('#01 => normalizeLuminance', () => {
  test('#01 => keeps a value on the 200 scale', () =>
    expect(normalizeLuminance(50, 200)).toBe(50));

  test('#02 => doubles a value on the 100 scale', () =>
    expect(normalizeLuminance(50, 100)).toBe(100));

  test('#03 => accepts 0 on the 200 scale', () =>
    expect(normalizeLuminance(0, 200)).toBe(0));

  test('#04 => accepts 200 on the 200 scale', () =>
    expect(normalizeLuminance(200, 200)).toBe(200));

  test('#05 => accepts 0 on the 100 scale', () =>
    expect(normalizeLuminance(0, 100)).toBe(0));

  test('#06 => accepts 100 on the 100 scale', () =>
    expect(normalizeLuminance(100, 100)).toBe(200));

  test('#07 => keeps decimals on the 200 scale', () =>
    expect(normalizeLuminance(25.5, 200)).toBe(25.5));

  test('#08 => returns null for a negative value', () =>
    expect(normalizeLuminance(-1, 200)).toBeNull());

  test('#09 => returns null above 200', () =>
    expect(normalizeLuminance(201, 200)).toBeNull());

  test('#10 => returns null below 0 on the 100 scale', () =>
    expect(normalizeLuminance(-1, 100)).toBeNull());

  test('#11 => returns null above 100 on the 100 scale', () =>
    expect(normalizeLuminance(101, 100)).toBeNull());

  test('#12 => returns null for NaN', () =>
    expect(normalizeLuminance(NaN, 200)).toBeNull());

  test('#13 => returns null for Infinity', () =>
    expect(normalizeLuminance(Infinity, 200)).toBeNull());

  test('#14 => returns null for -Infinity', () =>
    expect(normalizeLuminance(-Infinity, 200)).toBeNull());
});
