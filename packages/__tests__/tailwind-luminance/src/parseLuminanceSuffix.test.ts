import { parseLuminanceSuffix } from '@bemedev/tailwind-luminance';

describe('#01 => parseLuminanceSuffix with valid values', () => {
  test('#01 => parses a named color', () =>
    expect(parseLuminanceSuffix('brandL45')).toEqual({
      color: 'brand',
      luminance: 45,
    }));

  test('#02 => parses a nested named color', () =>
    expect(parseLuminanceSuffix('red-500L25.5')).toEqual({
      color: 'red-500',
      luminance: 25.5,
    }));

  test('#03 => parses a leading-dot decimal', () =>
    expect(parseLuminanceSuffix('red-500L.5')).toEqual({
      color: 'red-500',
      luminance: 0.5,
    }));

  test('#04 => parses zero', () =>
    expect(parseLuminanceSuffix('red-500L0')).toEqual({
      color: 'red-500',
      luminance: 0,
    }));

  test('#05 => parses the upper bound', () =>
    expect(parseLuminanceSuffix('red-500L200')).toEqual({
      color: 'red-500',
      luminance: 200,
    }));

  test('#06 => parses a hex color', () =>
    expect(parseLuminanceSuffix('#dc2626L45')).toEqual({
      color: '#dc2626',
      luminance: 45,
    }));

  test('#07 => parses a CSS variable color', () =>
    expect(parseLuminanceSuffix('var(--brand)L45')).toEqual({
      color: 'var(--brand)',
      luminance: 45,
    }));

  test('#08 => parses an rgb color', () =>
    expect(parseLuminanceSuffix('rgb(255 0 0)L25')).toEqual({
      color: 'rgb(255 0 0)',
      luminance: 25,
    }));

  test('#09 => parses a CSS variable color ending in "Light"', () =>
    expect(parseLuminanceSuffix('var(--brandLight)L45')).toEqual({
      color: 'var(--brandLight)',
      luminance: 45,
    }));

  test('#10 => parses a custom property base for later rejection', () =>
    expect(parseLuminanceSuffix('--brandL45')).toEqual({
      color: '--brand',
      luminance: 45,
    }));

  test('#11 => last delimiter wins', () =>
    expect(parseLuminanceSuffix('brandL4L5')).toEqual({
      color: 'brandL4',
      luminance: 5,
    }));
});

describe('#02 => parseLuminanceSuffix with invalid values', () => {
  test('#01 => returns null for a double delimiter', () =>
    expect(parseLuminanceSuffix('brandLL45')).toBeNull());

  test('#02 => returns null for a lowercase delimiter', () =>
    expect(parseLuminanceSuffix('brandl45')).toBeNull());

  test('#03 => returns null for a missing base', () =>
    expect(parseLuminanceSuffix('L45')).toBeNull());

  test('#04 => returns null for a missing luminance', () =>
    expect(parseLuminanceSuffix('brandL')).toBeNull());

  test('#05 => returns null for a missing decimal part', () =>
    expect(parseLuminanceSuffix('brandL.')).toBeNull());

  test('#06 => returns null for multiple decimal points', () =>
    expect(parseLuminanceSuffix('brandL.5.5')).toBeNull());

  test('#07 => returns null for a percent luminance', () =>
    expect(parseLuminanceSuffix('brandL45%')).toBeNull());

  test('#08 => returns null for a trailing suffix', () =>
    expect(parseLuminanceSuffix('brandL45-extra')).toBeNull());

  test('#09 => returns null for a negative luminance', () =>
    expect(parseLuminanceSuffix('brandL-45')).toBeNull());

  test('#10 => returns null for null', () =>
    expect(parseLuminanceSuffix(null)).toBeNull());

  test('#11 => returns null for undefined', () =>
    expect(parseLuminanceSuffix(undefined)).toBeNull());

  test('#12 => returns null for an empty string', () =>
    expect(parseLuminanceSuffix('')).toBeNull());

  test('#13 => returns null when the luminance overflows', () =>
    expect(parseLuminanceSuffix(`brandL${'9'.repeat(400)}`)).toBeNull());
});
