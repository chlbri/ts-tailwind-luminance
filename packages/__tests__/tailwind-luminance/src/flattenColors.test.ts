import { flattenColors } from '@bemedev/tailwind-luminance';

describe('#01 => flattenColors', () => {
  test('#01 => returns an empty object for null', () =>
    expect(flattenColors(null)).toEqual({}));

  test('#02 => returns an empty object for undefined', () =>
    expect(flattenColors(undefined)).toEqual({}));

  test('#03 => returns an empty object for a string', () =>
    expect(flattenColors('red')).toEqual({}));

  test('#04 => returns an empty object for a number', () =>
    expect(flattenColors(42)).toEqual({}));

  test('#05 => returns an empty object for an array', () =>
    expect(flattenColors(['red'])).toEqual({}));

  test('#06 => returns an empty object for an empty object', () =>
    expect(flattenColors({})).toEqual({}));

  test('#07 => keeps string values', () =>
    expect(flattenColors({ red: '#f00' })).toEqual({ red: '#f00' }));

  test('#08 => converts numbers to strings', () =>
    expect(flattenColors({ weight: 500 })).toEqual({ weight: '500' }));

  test('#09 => flattens nested objects', () =>
    expect(flattenColors({ brand: { primary: '#123456' } })).toEqual({
      'brand-primary': '#123456',
    }));

  test('#10 => flattens nested numbers with a prefix', () =>
    expect(flattenColors({ brand: { weight: 100 } }, 'theme')).toEqual({
      'theme-brand-weight': '100',
    }));

  test('#11 => uses a custom prefix', () =>
    expect(flattenColors({ red: '#f00' }, 'color')).toEqual({
      'color-red': '#f00',
    }));

  test('#12 => skips __ keys', () =>
    expect(flattenColors({ __CSS_VALUES__: '#fff', red: '#f00' })).toEqual({
      red: '#f00',
    }));

  test('#13 => ignores array values', () =>
    expect(flattenColors({ list: ['red'] })).toEqual({}));

  test('#14 => ignores null values', () =>
    expect(flattenColors({ empty: null })).toEqual({}));

  test('#15 => ignores boolean values', () =>
    expect(flattenColors({ flag: true })).toEqual({}));

  describe('#16 => writes into a provided result object', () => {
    const result = { existing: '#000' };

    test('#01 => writes the new entry', () => {
      flattenColors({ red: '#f00' }, '', result);
    });

    test('#02 => keeps existing entries', () =>
      expect(result).toEqual({ existing: '#000', red: '#f00' }));
  });
});
