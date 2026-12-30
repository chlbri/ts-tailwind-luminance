import { COLOR_SPACES, isColorSpace } from '@bemedev/tailwind-luminance';

describe('#01 => isColorSpace', () => {
  test('#01 => accepts every supported color space', () =>
    expect(COLOR_SPACES.every(isColorSpace)).toBe(true));

  test('#02 => rejects an unknown string', () =>
    expect(isColorSpace('invalid')).toBe(false));

  test('#03 => rejects ""', () => expect(isColorSpace('')).toBe(false));
  test('#04 => rejects 123', () => expect(isColorSpace(123)).toBe(false));
  test('#05 => null', () => expect(isColorSpace(null)).toBe(false));

  test('#06 => rejects undefined', () =>
    expect(isColorSpace(undefined)).toBe(false));

  test('#07 => rejects an uppercase name', () =>
    expect(isColorSpace('OKLAB')).toBe(false));

  test('#08 => rejects padded names', () =>
    expect(isColorSpace(' oklab ')).toBe(false));
});
