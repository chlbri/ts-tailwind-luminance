import { validateOptions } from '@bemedev/tailwind-luminance';

describe('#01 => validateOptions', () => {
  test('#01 => accepts undefined', () =>
    expect(() => validateOptions()).not.toThrow());

  test('#02 => accepts an empty object', () =>
    expect(() => validateOptions({})).not.toThrow());

  test('#03 => accepts range 100', () =>
    expect(() => validateOptions({ range: 100 })).not.toThrow());

  test('#04 => accepts range 200', () =>
    expect(() => validateOptions({ range: 200 })).not.toThrow());

  test('#05 => accepts the srgb space', () =>
    expect(() => validateOptions({ space: 'srgb' })).not.toThrow());

  test('#06 => accepts the oklch space', () =>
    expect(() => validateOptions({ space: 'oklch' })).not.toThrow());

  test('#07 => accepts range and space together', () =>
    expect(() => validateOptions({ range: 100, space: 'srgb' })).not.toThrow());

  test('#08 => rejects null', () =>
    expect(() => validateOptions(null)).toThrow('expected an object'));

  test('#09 => rejects a string', () =>
    expect(() => validateOptions('options')).toThrow('expected an object'));

  test('#10 => rejects an array', () =>
    expect(() => validateOptions([])).toThrow('expected an object'));

  test('#11 => rejects unknown options', () =>
    expect(() => validateOptions({ unknown: true })).toThrow(
      'unknown option(s) unknown',
    ));

  test('#12 => rejects range 150', () =>
    expect(() => validateOptions({ range: 150 })).toThrow('Expected 100 or 200'));

  test('#13 => rejects a string range', () =>
    expect(() => validateOptions({ range: '100' })).toThrow('Expected 100 or 200'));

  test('#14 => rejects a null range', () =>
    expect(() => validateOptions({ range: null })).toThrow('Expected 100 or 200'));

  test('#15 => rejects an invalid space', () =>
    expect(() => validateOptions({ space: 'invalid' })).toThrow(
      'Invalid luminance color space',
    ));

  test('#16 => rejects a numeric space', () =>
    expect(() => validateOptions({ space: 123 })).toThrow(
      'Invalid luminance color space',
    ));

  test('#17 => rejects a null space', () =>
    expect(() => validateOptions({ space: null })).toThrow(
      'Invalid luminance color space',
    ));
});
