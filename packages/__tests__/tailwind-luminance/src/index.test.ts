import {
  baseCss,
  buildCandidates,
  getDeclaration,
} from '../../fixtures/helpers.fixtures';

describe('#01 => default 0-200 scale', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-brandL0',
      'bg-brandL50',
      'bg-brandL100',
      'bg-brandL150',
      'bg-brandL200',
      'bg-brandL25.5',
      'bg-brandL.5',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => renders black at 0', () =>
    expect(background('bg-brandL0')).toBe('black'));

  test('#02 => mixes black at 50', () =>
    expect(background('bg-brandL50')).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));

  test('#03 => keeps the base color at 100', () =>
    expect(background('bg-brandL100')).toBe('#123456'));

  test('#04 => mixes white at 150', () =>
    expect(background('bg-brandL150')).toBe(
      'color-mix(in oklab, #123456 50%, white)',
    ));

  test('#05 => renders white at 200', () =>
    expect(background('bg-brandL200')).toBe('white'));

  test('#06 => supports decimal values', () =>
    expect(background('bg-brandL25.5')).toBe(
      'color-mix(in oklab, #123456 25.5%, black)',
    ));

  test('#07 => supports leading-dot decimals', () =>
    expect(background('bg-brandL.5')).toBe(
      'color-mix(in oklab, #123456 0.5%, black)',
    ));
});

describe('#02 => 0-100 scale option', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates(
      [
        'bg-brandL0',
        'bg-brandL25',
        'bg-brandL50',
        'bg-brandL75',
        'bg-brandL100',
        'bg-brandL101',
        'bg-brandL101/50',
        'bg-brandL.5',
      ],
      baseCss({ range: 100 }),
    );
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => renders black at 0', () =>
    expect(background('bg-brandL0')).toBe('black'));

  test('#02 => mixes black at 25', () =>
    expect(background('bg-brandL25')).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));

  test('#03 => keeps the base color at 50', () =>
    expect(background('bg-brandL50')).toBe('#123456'));

  test('#04 => mixes white at 75', () =>
    expect(background('bg-brandL75')).toBe(
      'color-mix(in oklab, #123456 50%, white)',
    ));

  test('#05 => renders white at 100', () =>
    expect(background('bg-brandL100')).toBe('white'));

  test('#06 => ignores values above 100', () =>
    expect(background('bg-brandL101')).toBeUndefined());

  test('#07 => ignores opacity on values above 100', () =>
    expect(background('bg-brandL101/50')).toBeUndefined());

  test('#08 => maps the leading-dot value to an internal luminance of 1', () =>
    expect(background('bg-brandL.5')).toBe(
      'color-mix(in oklab, #123456 1%, black)',
    ));
});

describe('#03 => arbitrary colors', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-[#ff0000L150]/50',
      'bg-[var(--brand)L50]/25',
      'bg-[rgb(255_0_0)L25]/50',
      'bg-[--brandL45]/50',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => supports hex colors', () =>
    expect(background('bg-[#ff0000L150]/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #ff0000 50%, white) 50%, transparent)',
    ));

  test('#02 => supports CSS variables', () =>
    expect(background('bg-[var(--brand)L50]/25')).toBe(
      'color-mix(in oklab, color-mix(in oklab, var(--brand) 50%, black) 25%, transparent)',
    ));

  test('#03 => supports rgb colors', () =>
    expect(background('bg-[rgb(255_0_0)L25]/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, rgb(255 0 0) 25%, black) 50%, transparent)',
    ));

  test('#04 => ignores raw custom property bases', () =>
    expect(background('bg-[--brandL45]/50')).toBe(
      'color-mix(in oklab, --brandL45 50%, transparent)',
    ));
});

describe('#04 => color utility properties', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-brandL150',
      'text-brandL150',
      'border-brandL150',
      'outline-brandL150',
      'fill-brandL150',
      'stroke-brandL150',
      'caret-brandL150',
      'accent-brandL150',
      'decoration-brandL150',
    ]);
  });

  const value = 'color-mix(in oklab, #123456 50%, white)';

  test('#01 => supports bg', () =>
    expect(getDeclaration(output, 'bg-brandL150', 'background-color')).toBe(value));

  test('#02 => supports text', () =>
    expect(getDeclaration(output, 'text-brandL150', 'color')).toBe(value));

  test('#03 => supports border', () =>
    expect(getDeclaration(output, 'border-brandL150', 'border-color')).toBe(value));

  test('#04 => supports outline', () =>
    expect(getDeclaration(output, 'outline-brandL150', 'outline-color')).toBe(
      value,
    ));

  test('#05 => supports fill', () =>
    expect(getDeclaration(output, 'fill-brandL150', 'fill')).toBe(value));

  test('#06 => supports stroke', () =>
    expect(getDeclaration(output, 'stroke-brandL150', 'stroke')).toBe(value));

  test('#07 => supports caret', () =>
    expect(getDeclaration(output, 'caret-brandL150', 'caret-color')).toBe(value));

  test('#08 => supports accent', () =>
    expect(getDeclaration(output, 'accent-brandL150', 'accent-color')).toBe(value));

  test('#09 => supports decoration', () =>
    expect(
      getDeclaration(output, 'decoration-brandL150', 'text-decoration-color'),
    ).toBe(value));
});

describe('#05 => color space option', () => {
  let srgbOutput = '';
  let oklchOutput = '';
  let combinedOutput = '';

  beforeAll(async () => {
    srgbOutput = await buildCandidates(['bg-brandL50'], baseCss({ space: 'srgb' }));
    oklchOutput = await buildCandidates(
      ['bg-brandL50'],
      baseCss({ space: 'oklch' }),
    );
    combinedOutput = await buildCandidates(
      ['bg-brandL25'],
      baseCss({ range: 100, space: 'srgb' }),
    );
  });

  test('#01 => supports srgb', () =>
    expect(getDeclaration(srgbOutput, 'bg-brandL50', 'background-color')).toBe(
      'color-mix(in srgb, #123456 50%, black)',
    ));

  test('#02 => supports oklch', () =>
    expect(getDeclaration(oklchOutput, 'bg-brandL50', 'background-color')).toBe(
      'color-mix(in oklch, #123456 50%, black)',
    ));

  test('#03 => supports range and space together', () =>
    expect(getDeclaration(combinedOutput, 'bg-brandL25', 'background-color')).toBe(
      'color-mix(in srgb, #123456 50%, black)',
    ));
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
  let malformed = '';

  beforeAll(async () => {
    above200 = await buildCandidates(['bg-brandL201']);
    malformed = await buildCandidates(['bg-brandL25.5.5']);
  });

  test('#01 => ignores values above 200', () =>
    expect(above200).not.toContain('bg-brandL201'));

  test('#02 => ignores malformed values', () =>
    expect(malformed).not.toContain('bg-brandL25.5.5'));
});

describe('#08 => Tailwind scanner', () => {
  let output150 = '';
  let output50 = '';

  beforeAll(async () => {
    const css150 = `${baseCss()}\n@source inline("bg-brandL150");`;
    const css50 = `${baseCss()}\n@source inline("bg-brandL150/50");`;
    output150 = await buildCandidates([], css150);
    output50 = await buildCandidates([], css50);
  });

  test('#01 => finds 150', () =>
    expect(getDeclaration(output150, 'bg-brandL150', 'background-color')).toBe(
      'color-mix(in oklab, #123456 50%, white)',
    ));

  test('#02 => finds 150 with opacity', () =>
    expect(getDeclaration(output50, 'bg-brandL150/50', 'background-color')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 50%, white) 50%, transparent)',
    ));
});

describe('#09 => option validation', () => {
  test('#01 => rejects an invalid range', async () => {
    await expect(
      buildCandidates(['bg-brandL50'], baseCss({ range: 150 })),
    ).rejects.toThrow('Expected 100 or 200');
  });

  test('#02 => rejects an invalid color space', async () => {
    await expect(
      buildCandidates(['bg-brandL50'], baseCss({ space: 'invalid' })),
    ).rejects.toThrow('Invalid luminance color space');
  });

  test('#03 => rejects unknown options', async () => {
    const css = `@import 'tailwindcss';
@plugin '@bemedev/tailwind-luminance' {
  unknown: true;
}`;

    await expect(buildCandidates(['bg-brandL50'], css)).rejects.toThrow(
      'unknown option',
    );
  });
});

describe('#10 => opacity modifier', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-brandL0/50',
      'bg-brandL45/50',
      'bg-brandL100/50',
      'bg-brandL150/50',
      'bg-brandL200/50',
      'bg-brandL25.5/50',
      'bg-brandL.5/50',
      'bg-brandL45/[0.5]',
      'bg-brandL45/[.5]',
      'bg-brandL45/[50%]',
      'bg-brandL45/[150%]',
      'bg-brandL45/[0]',
      'bg-brandL45/[1]',
      'bg-brandL45/[2]',
      'text-brandL150/25',
      'bg-brandL45/[foo]',
      'bg-brand/50',
      'text-brand/[0.5]',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => wraps black at 0', () =>
    expect(background('bg-brandL0/50')).toBe(
      'color-mix(in oklab, black 50%, transparent)',
    ));

  test('#02 => wraps the 45 mix', () =>
    expect(background('bg-brandL45/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 50%, transparent)',
    ));

  test('#03 => wraps the base color at 100', () =>
    expect(background('bg-brandL100/50')).toBe(
      'color-mix(in oklab, #123456 50%, transparent)',
    ));

  test('#04 => wraps the 150 mix', () =>
    expect(background('bg-brandL150/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 50%, white) 50%, transparent)',
    ));

  test('#05 => wraps white at 200', () =>
    expect(background('bg-brandL200/50')).toBe(
      'color-mix(in oklab, white 50%, transparent)',
    ));

  test('#06 => wraps a decimal luminance', () =>
    expect(background('bg-brandL25.5/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 25.5%, black) 50%, transparent)',
    ));

  test('#07 => wraps a leading-dot luminance', () =>
    expect(background('bg-brandL.5/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 0.5%, black) 50%, transparent)',
    ));

  test('#08 => normalizes a fractional arbitrary opacity', () =>
    expect(background('bg-brandL45/[0.5]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 50%, transparent)',
    ));

  test('#09 => normalizes a leading-dot arbitrary opacity', () =>
    expect(background('bg-brandL45/[.5]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 50%, transparent)',
    ));

  test('#10 => preserves an arbitrary percentage', () =>
    expect(background('bg-brandL45/[50%]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 50%, transparent)',
    ));

  test('#11 => preserves percentages above one hundred', () =>
    expect(background('bg-brandL45/[150%]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 150%, transparent)',
    ));

  test('#12 => normalizes zero opacity', () =>
    expect(background('bg-brandL45/[0]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 0%, transparent)',
    ));

  test('#13 => treats one as full opacity', () =>
    expect(background('bg-brandL45/[1]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 100%, transparent)',
    ));

  test('#14 => treats values above one as percentages', () =>
    expect(background('bg-brandL45/[2]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 2%, transparent)',
    ));

  test('#15 => supports opacity on the text utility', () =>
    expect(getDeclaration(output, 'text-brandL150/25', 'color')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 50%, white) 25%, transparent)',
    ));

  test('#16 => ignores an invalid opacity modifier', () =>
    expect(background('bg-brandL45/[foo]')).toBeUndefined());

  test('#17 => keeps the standard background opacity', () =>
    expect(background('bg-brand/50')).toBe(
      'color-mix(in oklab, var(--color-brand) 50%, transparent)',
    ));

  test('#18 => keeps the standard arbitrary text opacity', () =>
    expect(getDeclaration(output, 'text-brand/[0.5]', 'color')).toBe(
      'color-mix(in oklab, var(--color-brand) 50%, transparent)',
    ));
});

describe('#11 => CSS variable guidance', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-(--brandL45)/50',
      'bg-(--brand)L45/50',
      'bg-[var(--brand)L45]/50',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => treats the parentheses shorthand as a precomputed variable', () =>
    expect(background('bg-(--brandL45)/50')).toBe(
      'color-mix(in oklab, var(--brandL45) 50%, transparent)',
    ));

  test('#02 => ignores a suffix after the parentheses shorthand', () =>
    expect(background('bg-(--brand)L45/50')).toBeUndefined());

  test('#03 => computes luminance on a variable inside brackets', () =>
    expect(background('bg-[var(--brand)L45]/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, var(--brand) 45%, black) 50%, transparent)',
    ));
});

describe('#12 => invalid syntax forms', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-brandL201/50',
      'bg-brandLL45/50',
      'bg-brandL./50',
      'bg-brandL.5.5/50',
      'bg-brandl45/50',
      'bg-unknownL45/50',
      'bg-unknown',
      'bg-[#ff0000]L150/50',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => ignores values above 200', () =>
    expect(background('bg-brandL201/50')).toBeUndefined());

  test('#02 => ignores double delimiters', () =>
    expect(background('bg-brandLL45/50')).toBeUndefined());

  test('#03 => ignores a missing decimal part', () =>
    expect(background('bg-brandL./50')).toBeUndefined());

  test('#04 => ignores multiple decimal points', () =>
    expect(background('bg-brandL.5.5/50')).toBeUndefined());

  test('#05 => ignores a lowercase delimiter', () =>
    expect(background('bg-brandl45/50')).toBeUndefined());

  test('#06 => ignores unknown named bases', () =>
    expect(background('bg-unknownL45/50')).toBeUndefined());

  test('#07 => ignores unknown bare values', () =>
    expect(background('bg-unknown')).toBeUndefined());

  test('#08 => ignores a suffix outside arbitrary brackets', () =>
    expect(background('bg-[#ff0000]L150/50')).toBeUndefined());
});

describe('#13 => space option with opacity', () => {
  let srgbOutput = '';
  let combinedOutput = '';

  beforeAll(async () => {
    srgbOutput = await buildCandidates(
      ['bg-brandL50/50'],
      baseCss({ space: 'srgb' }),
    );
    combinedOutput = await buildCandidates(
      ['bg-brandL25/50'],
      baseCss({ range: 100, space: 'oklch' }),
    );
  });

  test('#01 => uses srgb for luminance and oklab for opacity', () =>
    expect(getDeclaration(srgbOutput, 'bg-brandL50/50', 'background-color')).toBe(
      'color-mix(in oklab, color-mix(in srgb, #123456 50%, black) 50%, transparent)',
    ));

  test('#02 => uses oklch for luminance on range 100 and oklab for opacity', () =>
    expect(
      getDeclaration(combinedOutput, 'bg-brandL25/50', 'background-color'),
    ).toBe(
      'color-mix(in oklab, color-mix(in oklch, #123456 50%, black) 50%, transparent)',
    ));
});

describe('#14 => exact theme colors win over luminance parsing', () => {
  let output = '';

  beforeAll(async () => {
    const css = `@import 'tailwindcss';
@theme { --color-brand: #123456; --color-specialL45: #abcdef; }
@plugin '@bemedev/tailwind-luminance';`;

    output = await buildCandidates(['bg-specialL45', 'bg-brandL45'], css);
  });

  test('#01 => resolves the exact theme color', () =>
    expect(getDeclaration(output, 'bg-specialL45', 'background-color')).toBe(
      'var(--color-specialL45)',
    ));

  test('#02 => still parses luminance for other colors', () =>
    expect(getDeclaration(output, 'bg-brandL45', 'background-color')).toBe(
      'color-mix(in oklab, #123456 45%, black)',
    ));
});
