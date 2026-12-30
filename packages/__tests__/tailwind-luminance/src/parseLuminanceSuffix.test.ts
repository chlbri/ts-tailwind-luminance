import { parseLuminanceSuffix } from '@bemedev/tailwind-luminance';

describe('#01 => parseLuminanceSuffix with valid values', () => {
  test('#01 => parses a named color', () =>
    expect(parseLuminanceSuffix('brand---45')).toEqual({
      color: 'brand',
      luminance: 45,
    }));

  test('#02 => parses a nested named color', () =>
    expect(parseLuminanceSuffix('red-500---25.5')).toEqual({
      color: 'red-500',
      luminance: 25.5,
    }));

  test('#03 => parses a leading-dot decimal', () =>
    expect(parseLuminanceSuffix('red-500---.5')).toEqual({
      color: 'red-500',
      luminance: 0.5,
    }));

  test('#04 => parses zero', () =>
    expect(parseLuminanceSuffix('red-500---0')).toEqual({
      color: 'red-500',
      luminance: 0,
    }));

  test('#05 => parses the upper bound', () =>
    expect(parseLuminanceSuffix('red-500---200')).toEqual({
      color: 'red-500',
      luminance: 200,
    }));

  test('#06 => parses a hex color', () =>
    expect(parseLuminanceSuffix('#dc2626---45')).toEqual({
      color: '#dc2626',
      luminance: 45,
    }));

  test('#07 => parses a CSS variable color', () =>
    expect(parseLuminanceSuffix('var(--brand)---45')).toEqual({
      color: 'var(--brand)',
      luminance: 45,
    }));

  test('#08 => parses an rgb color', () =>
    expect(parseLuminanceSuffix('rgb(255 0 0)---25')).toEqual({
      color: 'rgb(255 0 0)',
      luminance: 25,
    }));

  test('#09 => parses a custom property base for later rejection', () =>
    expect(parseLuminanceSuffix('--brand---45')).toEqual({
      color: '--brand',
      luminance: 45,
    }));
});

describe('#02 => parseLuminanceSuffix with invalid values', () => {
  test('#01 => returns null for a double delimiter', () =>
    expect(parseLuminanceSuffix('brand--45')).toBeNull());

  test('#02 => returns null for a quadruple delimiter', () =>
    expect(parseLuminanceSuffix('brand----45')).toBeNull());

  test('#03 => returns null for a missing decimal part', () =>
    expect(parseLuminanceSuffix('brand---.')).toBeNull());

  test('#04 => returns null for multiple decimal points', () =>
    expect(parseLuminanceSuffix('brand---.5.5')).toBeNull());

  test('#05 => returns null for a missing luminance', () =>
    expect(parseLuminanceSuffix('brand---')).toBeNull());

  test('#06 => returns null for a percent luminance', () =>
    expect(parseLuminanceSuffix('brand---45%')).toBeNull());

  test('#07 => returns null for a trailing suffix', () =>
    expect(parseLuminanceSuffix('brand---45-extra')).toBeNull());

  test('#08 => returns null for null', () =>
    expect(parseLuminanceSuffix(null)).toBeNull());

  test('#09 => returns null for undefined', () =>
    expect(parseLuminanceSuffix(undefined)).toBeNull());

  test('#10 => returns null for an empty string', () =>
    expect(parseLuminanceSuffix('')).toBeNull());

  test('#11 => returns null when the luminance overflows', () =>
    expect(parseLuminanceSuffix(`brand---${'9'.repeat(400)}`)).toBeNull());
});
