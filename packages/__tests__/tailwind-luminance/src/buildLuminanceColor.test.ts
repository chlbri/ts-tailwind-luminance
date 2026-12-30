import { buildLuminanceColor } from '@bemedev/tailwind-luminance';

describe('#01 => buildLuminanceColor', () => {
  test('#01 => returns black for luminance 0', () =>
    expect(buildLuminanceColor('#123456', 0)).toBe('black'));

  test('#02 => mixes black for luminance 50', () =>
    expect(buildLuminanceColor('#123456', 50)).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));

  test('#03 => returns the base color for luminance 100', () =>
    expect(buildLuminanceColor('#123456', 100)).toBe('#123456'));

  test('#04 => mixes white for luminance 150', () =>
    expect(buildLuminanceColor('#123456', 150)).toBe(
      'color-mix(in oklab, #123456 50%, white)',
    ));

  test('#05 => returns white for luminance 200', () =>
    expect(buildLuminanceColor('#123456', 200)).toBe('white'));

  test('#06 => mixes white for luminance 180', () =>
    expect(buildLuminanceColor('#123456', 180)).toBe(
      'color-mix(in oklab, #123456 20%, white)',
    ));

  test('#07 => handles decimal luminance', () =>
    expect(buildLuminanceColor('#123456', 25.5)).toBe(
      'color-mix(in oklab, #123456 25.5%, black)',
    ));

  test('#08 => rounds luminance to four decimals', () =>
    expect(buildLuminanceColor('#123456', 33.33333)).toBe(
      'color-mix(in oklab, #123456 33.3333%, black)',
    ));

  test('#09 => trims the base color', () =>
    expect(buildLuminanceColor(' #123456 ', 50)).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));

  test('#10 => supports 0 on the 100 scale', () =>
    expect(buildLuminanceColor('#123456', 0, { range: 100 })).toBe('black'));

  test('#11 => supports 25 on the 100 scale', () =>
    expect(buildLuminanceColor('#123456', 25, { range: 100 })).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));

  test('#12 => supports 50 on the 100 scale', () =>
    expect(buildLuminanceColor('#123456', 50, { range: 100 })).toBe('#123456'));

  test('#13 => supports 75 on the 100 scale', () =>
    expect(buildLuminanceColor('#123456', 75, { range: 100 })).toBe(
      'color-mix(in oklab, #123456 50%, white)',
    ));

  test('#14 => supports 100 on the 100 scale', () =>
    expect(buildLuminanceColor('#123456', 100, { range: 100 })).toBe('white'));

  test('#15 => uses a custom color space', () =>
    expect(buildLuminanceColor('#123456', 50, { space: 'srgb' })).toBe(
      'color-mix(in srgb, #123456 50%, black)',
    ));

  test('#16 => trims a custom color space', () =>
    expect(buildLuminanceColor('#123456', 50, { space: ' oklch ' })).toBe(
      'color-mix(in oklch, #123456 50%, black)',
    ));

  test('#17 => defaults for an empty color space', () =>
    expect(buildLuminanceColor('#123456', 50, { space: '' })).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));

  test('#18 => returns null for an empty color', () =>
    expect(buildLuminanceColor('', 50)).toBeNull());

  test('#19 => returns null for a whitespace color', () =>
    expect(buildLuminanceColor('   ', 50)).toBeNull());

  test('#20 => returns null for negative luminance', () =>
    expect(buildLuminanceColor('#123456', -1)).toBeNull());

  test('#21 => returns null above 200', () =>
    expect(buildLuminanceColor('#123456', 201)).toBeNull());

  test('#22 => returns null above 100 on the 100 scale', () =>
    expect(buildLuminanceColor('#123456', 101, { range: 100 })).toBeNull());

  test('#23 => returns null for NaN luminance', () =>
    expect(buildLuminanceColor('#123456', NaN)).toBeNull());

  test('#24 => returns null for Infinity luminance', () =>
    expect(buildLuminanceColor('#123456', Infinity)).toBeNull());
});
