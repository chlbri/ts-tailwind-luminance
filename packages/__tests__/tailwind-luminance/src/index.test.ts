import {
  baseCss,
  buildCandidates,
  getDeclaration,
} from '../../fixtures/helpers.fixtures';

describe('#01 => default 0-200 scale', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-brand/0-lum',
      'bg-brand/50-lum',
      'bg-brand/100-lum',
      'bg-brand/150-lum',
      'bg-brand/200-lum',
      'bg-brand/25.5-lum',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => renders black at 0', () =>
    expect(background('bg-brand/0-lum')).toBe('black'));

  test('#02 => mixes black at 50', () =>
    expect(background('bg-brand/50-lum')).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));

  test('#03 => keeps the base color at 100', () =>
    expect(background('bg-brand/100-lum')).toBe('#123456'));

  test('#04 => mixes white at 150', () =>
    expect(background('bg-brand/150-lum')).toBe(
      'color-mix(in oklab, #123456 50%, white)',
    ));

  test('#05 => renders white at 200', () =>
    expect(background('bg-brand/200-lum')).toBe('white'));

  test('#06 => supports decimal values', () =>
    expect(background('bg-brand/25.5-lum')).toBe(
      'color-mix(in oklab, #123456 25.5%, black)',
    ));
});

describe('#02 => 0-100 scale option', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates(
      [
        'bg-brand/0-lum',
        'bg-brand/25-lum',
        'bg-brand/50-lum',
        'bg-brand/75-lum',
        'bg-brand/100-lum',
      ],
      baseCss({ range: 100 }),
    );
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => renders black at 0', () =>
    expect(background('bg-brand/0-lum')).toBe('black'));

  test('#02 => mixes black at 25', () =>
    expect(background('bg-brand/25-lum')).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));

  test('#03 => keeps the base color at 50', () =>
    expect(background('bg-brand/50-lum')).toBe('#123456'));

  test('#04 => mixes white at 75', () =>
    expect(background('bg-brand/75-lum')).toBe(
      'color-mix(in oklab, #123456 50%, white)',
    ));

  test('#05 => renders white at 100', () =>
    expect(background('bg-brand/100-lum')).toBe('white'));
});

describe('#03 => arbitrary colors', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-[#ff0000]/150-lum',
      'bg-[var(--brand)]/50-lum',
      'bg-[rgb(255_0_0)]/25-lum',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => supports hex colors', () =>
    expect(background('bg-[#ff0000]/150-lum')).toBe(
      'color-mix(in oklab, #ff0000 50%, white)',
    ));

  test('#02 => supports CSS variables', () =>
    expect(background('bg-[var(--brand)]/50-lum')).toBe(
      'color-mix(in oklab, var(--brand) 50%, black)',
    ));

  test('#03 => supports rgb colors', () =>
    expect(background('bg-[rgb(255_0_0)]/25-lum')).toBe(
      'color-mix(in oklab, rgb(255 0 0) 25%, black)',
    ));
});

describe('#04 => color utility properties', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-brand/150-lum',
      'text-brand/150-lum',
      'border-brand/150-lum',
      'outline-brand/150-lum',
      'fill-brand/150-lum',
      'stroke-brand/150-lum',
      'caret-brand/150-lum',
      'accent-brand/150-lum',
      'decoration-brand/150-lum',
    ]);
  });

  const value = 'color-mix(in oklab, #123456 50%, white)';

  test('#01 => supports bg', () =>
    expect(getDeclaration(output, 'bg-brand/150-lum', 'background-color')).toBe(
      value,
    ));

  test('#02 => supports text', () =>
    expect(getDeclaration(output, 'text-brand/150-lum', 'color')).toBe(value));

  test('#03 => supports border', () =>
    expect(getDeclaration(output, 'border-brand/150-lum', 'border-color')).toBe(
      value,
    ));

  test('#04 => supports outline', () =>
    expect(getDeclaration(output, 'outline-brand/150-lum', 'outline-color')).toBe(
      value,
    ));

  test('#05 => supports fill', () =>
    expect(getDeclaration(output, 'fill-brand/150-lum', 'fill')).toBe(value));

  test('#06 => supports stroke', () =>
    expect(getDeclaration(output, 'stroke-brand/150-lum', 'stroke')).toBe(value));

  test('#07 => supports caret', () =>
    expect(getDeclaration(output, 'caret-brand/150-lum', 'caret-color')).toBe(
      value,
    ));

  test('#08 => supports accent', () =>
    expect(getDeclaration(output, 'accent-brand/150-lum', 'accent-color')).toBe(
      value,
    ));

  test('#09 => supports decoration', () =>
    expect(
      getDeclaration(output, 'decoration-brand/150-lum', 'text-decoration-color'),
    ).toBe(value));
});

describe('#05 => color space option', () => {
  let srgbOutput = '';
  let oklchOutput = '';
  let combinedOutput = '';

  beforeAll(async () => {
    srgbOutput = await buildCandidates(
      ['bg-brand/50-lum'],
      baseCss({ space: 'srgb' }),
    );
    oklchOutput = await buildCandidates(
      ['bg-brand/50-lum'],
      baseCss({ space: 'oklch' }),
    );
    combinedOutput = await buildCandidates(
      ['bg-brand/25-lum'],
      baseCss({ range: 100, space: 'srgb' }),
    );
  });

  test('#01 => supports srgb', () =>
    expect(getDeclaration(srgbOutput, 'bg-brand/50-lum', 'background-color')).toBe(
      'color-mix(in srgb, #123456 50%, black)',
    ));

  test('#02 => supports oklch', () =>
    expect(getDeclaration(oklchOutput, 'bg-brand/50-lum', 'background-color')).toBe(
      'color-mix(in oklch, #123456 50%, black)',
    ));

  test('#03 => supports range and space together', () =>
    expect(
      getDeclaration(combinedOutput, 'bg-brand/25-lum', 'background-color'),
    ).toBe('color-mix(in srgb, #123456 50%, black)'));
});

describe('#06 => normal utilities are unaffected', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates(['bg-brand', 'bg-brand/50', 'text-brand/50']);
  });

  test('#01 => keeps the normal background color', () =>
    expect(getDeclaration(output, 'bg-brand', 'background-color')).toBe(
      'var(--color-brand)',
    ));

  test('#02 => keeps the normal background opacity', () =>
    expect(getDeclaration(output, 'bg-brand/50', 'background-color')).toBe(
      'color-mix(in oklab, var(--color-brand) 50%, transparent)',
    ));

  test('#03 => keeps the normal text opacity', () =>
    expect(getDeclaration(output, 'text-brand/50', 'color')).toBe(
      'color-mix(in oklab, var(--color-brand) 50%, transparent)',
    ));
});

describe('#07 => invalid luminance values', () => {
  let above200 = '';
  let above100 = '';
  let malformed = '';

  beforeAll(async () => {
    above200 = await buildCandidates(['bg-brand/201-lum']);
    above100 = await buildCandidates(['bg-brand/101-lum'], baseCss({ range: 100 }));
    malformed = await buildCandidates(['bg-brand/25.5.5-lum']);
  });

  test('#01 => ignores values above 200', () =>
    expect(above200).not.toContain('bg-brand\\/201-lum'));

  test('#02 => ignores values above 100 on the 100 scale', () =>
    expect(above100).not.toContain('bg-brand\\/101-lum'));

  test('#03 => ignores malformed values', () =>
    expect(malformed).not.toContain('bg-brand\\/25.5.5-lum'));
});

describe('#08 => Tailwind scanner', () => {
  let output150 = '';
  let output50 = '';

  beforeAll(async () => {
    const css150 = `${baseCss()}\n@source inline("bg-brand/150-lum");`;
    const css50 = `${baseCss()}\n@source inline("bg-brand/50-lum");`;
    output150 = await buildCandidates([], css150);
    output50 = await buildCandidates([], css50);
  });

  test('#01 => finds 150-lum', () =>
    expect(getDeclaration(output150, 'bg-brand/150-lum', 'background-color')).toBe(
      'color-mix(in oklab, #123456 50%, white)',
    ));

  test('#02 => finds 50-lum', () =>
    expect(getDeclaration(output50, 'bg-brand/50-lum', 'background-color')).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));
});

describe('#09 => option validation', () => {
  test('#01 => rejects an invalid range', async () => {
    await expect(
      buildCandidates(['bg-brand/50-lum'], baseCss({ range: 150 })),
    ).rejects.toThrow('Expected 100 or 200');
  });

  test('#02 => rejects an invalid color space', async () => {
    await expect(
      buildCandidates(['bg-brand/50-lum'], baseCss({ space: 'invalid' })),
    ).rejects.toThrow('Invalid luminance color space');
  });

  test('#03 => rejects unknown options', async () => {
    const css = `@import 'tailwindcss';
@plugin '@bemedev/tailwind-luminance' {
  unknown: true;
}`;

    await expect(buildCandidates(['bg-brand/50-lum'], css)).rejects.toThrow(
      'unknown option',
    );
  });
});
