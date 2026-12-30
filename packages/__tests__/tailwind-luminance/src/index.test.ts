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

describe('#10 => triple-hyphen luminance syntax', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-brand---0',
      'bg-brand---45',
      'bg-brand---50',
      'bg-brand---100',
      'bg-brand---150',
      'bg-brand---200',
      'bg-brand---25.5',
      'bg-brand---.5',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => renders black at 0', () =>
    expect(background('bg-brand---0')).toBe('black'));

  test('#02 => mixes black at 45', () =>
    expect(background('bg-brand---45')).toBe(
      'color-mix(in oklab, #123456 45%, black)',
    ));

  test('#03 => mixes black at 50', () =>
    expect(background('bg-brand---50')).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));

  test('#04 => keeps the base color at 100', () =>
    expect(background('bg-brand---100')).toBe('#123456'));

  test('#05 => mixes white at 150', () =>
    expect(background('bg-brand---150')).toBe(
      'color-mix(in oklab, #123456 50%, white)',
    ));

  test('#06 => renders white at 200', () =>
    expect(background('bg-brand---200')).toBe('white'));

  test('#07 => supports decimal luminance', () =>
    expect(background('bg-brand---25.5')).toBe(
      'color-mix(in oklab, #123456 25.5%, black)',
    ));

  test('#08 => supports leading-dot decimals', () =>
    expect(background('bg-brand---.5')).toBe(
      'color-mix(in oklab, #123456 0.5%, black)',
    ));
});

describe('#11 => triple-hyphen opacity modifier', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-brand---0/50',
      'bg-brand---45/50',
      'bg-brand---100/50',
      'bg-brand---150/50',
      'bg-brand---200/50',
      'bg-brand---25.5/50',
      'bg-brand---.5/50',
      'bg-brand---45/[0.5]',
      'bg-brand---45/[.5]',
      'bg-brand---45/[50%]',
      'bg-brand---45/[150%]',
      'bg-brand---45/[0]',
      'bg-brand---45/[1]',
      'bg-brand---45/[2]',
      'text-brand---150/25',
      'bg-brand---45/[foo]',
      'bg-brand/50',
      'text-brand/[0.5]',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => wraps black at 0', () =>
    expect(background('bg-brand---0/50')).toBe(
      'color-mix(in oklab, black 50%, transparent)',
    ));

  test('#02 => wraps the 45 mix', () =>
    expect(background('bg-brand---45/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 50%, transparent)',
    ));

  test('#03 => wraps the base color at 100', () =>
    expect(background('bg-brand---100/50')).toBe(
      'color-mix(in oklab, #123456 50%, transparent)',
    ));

  test('#04 => wraps the 150 mix', () =>
    expect(background('bg-brand---150/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 50%, white) 50%, transparent)',
    ));

  test('#05 => wraps white at 200', () =>
    expect(background('bg-brand---200/50')).toBe(
      'color-mix(in oklab, white 50%, transparent)',
    ));

  test('#06 => wraps a decimal luminance', () =>
    expect(background('bg-brand---25.5/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 25.5%, black) 50%, transparent)',
    ));

  test('#07 => wraps a leading-dot luminance', () =>
    expect(background('bg-brand---.5/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 0.5%, black) 50%, transparent)',
    ));

  test('#08 => normalizes a fractional arbitrary opacity', () =>
    expect(background('bg-brand---45/[0.5]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 50%, transparent)',
    ));

  test('#09 => normalizes a leading-dot arbitrary opacity', () =>
    expect(background('bg-brand---45/[.5]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 50%, transparent)',
    ));

  test('#10 => preserves an arbitrary percentage', () =>
    expect(background('bg-brand---45/[50%]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 50%, transparent)',
    ));

  test('#11 => preserves percentages above one hundred', () =>
    expect(background('bg-brand---45/[150%]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 150%, transparent)',
    ));

  test('#12 => normalizes zero opacity', () =>
    expect(background('bg-brand---45/[0]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 0%, transparent)',
    ));

  test('#13 => treats one as full opacity', () =>
    expect(background('bg-brand---45/[1]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 100%, transparent)',
    ));

  test('#14 => treats values above one as percentages', () =>
    expect(background('bg-brand---45/[2]')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 45%, black) 2%, transparent)',
    ));

  test('#15 => supports opacity on the text utility', () =>
    expect(getDeclaration(output, 'text-brand---150/25', 'color')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #123456 50%, white) 25%, transparent)',
    ));

  test('#16 => ignores an invalid opacity modifier', () =>
    expect(background('bg-brand---45/[foo]')).toBeUndefined());

  test('#17 => keeps the standard background opacity', () =>
    expect(background('bg-brand/50')).toBe(
      'color-mix(in oklab, var(--color-brand) 50%, transparent)',
    ));

  test('#18 => keeps the standard arbitrary text opacity', () =>
    expect(getDeclaration(output, 'text-brand/[0.5]', 'color')).toBe(
      'color-mix(in oklab, var(--color-brand) 50%, transparent)',
    ));
});

describe('#12 => arbitrary colors with triple-hyphen syntax', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-[#ff0000---150]/50',
      'bg-[var(--brand)---50]/25',
      'bg-[rgb(255_0_0)---25]/50',
      'bg-[--brand---45]/50',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => supports hex colors', () =>
    expect(background('bg-[#ff0000---150]/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, #ff0000 50%, white) 50%, transparent)',
    ));

  test('#02 => supports CSS variables', () =>
    expect(background('bg-[var(--brand)---50]/25')).toBe(
      'color-mix(in oklab, color-mix(in oklab, var(--brand) 50%, black) 25%, transparent)',
    ));

  test('#03 => supports rgb colors', () =>
    expect(background('bg-[rgb(255_0_0)---25]/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, rgb(255 0 0) 25%, black) 50%, transparent)',
    ));

  test('#04 => ignores raw custom property bases', () =>
    expect(background('bg-[--brand---45]/50')).toBe(
      'color-mix(in oklab, --brand---45 50%, transparent)',
    ));
});

describe('#13 => CSS variable guidance', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-(--brand---45)/50',
      'bg-[var(--brand)---45]/50',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => treats the parentheses shorthand as a precomputed variable', () =>
    expect(background('bg-(--brand---45)/50')).toBe(
      'color-mix(in oklab, var(--brand---45) 50%, transparent)',
    ));

  test('#02 => computes luminance on a variable inside brackets', () =>
    expect(background('bg-[var(--brand)---45]/50')).toBe(
      'color-mix(in oklab, color-mix(in oklab, var(--brand) 45%, black) 50%, transparent)',
    ));
});

describe('#14 => invalid triple-hyphen forms', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-brand---201/50',
      'bg-brand----45/50',
      'bg-brand---./50',
      'bg-brand---.5.5/50',
      'bg-unknown---45/50',
      'bg-[#ff0000]---150/50',
      'bg-(--brand)---45/50',
    ]);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => ignores values above 200', () =>
    expect(background('bg-brand---201/50')).toBeUndefined());

  test('#02 => ignores quadruple delimiters', () =>
    expect(background('bg-brand----45/50')).toBeUndefined());

  test('#03 => ignores a missing decimal part', () =>
    expect(background('bg-brand---./50')).toBeUndefined());

  test('#04 => ignores multiple decimal points', () =>
    expect(background('bg-brand---.5.5/50')).toBeUndefined());

  test('#05 => ignores unknown named bases', () =>
    expect(background('bg-unknown---45/50')).toBeUndefined());

  test('#06 => ignores a suffix outside arbitrary brackets', () =>
    expect(background('bg-[#ff0000]---150/50')).toBeUndefined());

  test('#07 => ignores a suffix outside variable parentheses', () =>
    expect(background('bg-(--brand)---45/50')).toBeUndefined());
});

describe('#15 => range 100 with triple-hyphen syntax', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates(
      [
        'bg-brand---25',
        'bg-brand---.5',
        'bg-brand---50',
        'bg-brand---100',
        'bg-brand---101',
      ],
      baseCss({ range: 100 }),
    );
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => doubles 25 to the internal 50 percent mix', () =>
    expect(background('bg-brand---25')).toBe(
      'color-mix(in oklab, #123456 50%, black)',
    ));

  test('#02 => doubles .5 to the internal 1 percent mix', () =>
    expect(background('bg-brand---.5')).toBe(
      'color-mix(in oklab, #123456 1%, black)',
    ));

  test('#03 => keeps the base color at 50', () =>
    expect(background('bg-brand---50')).toBe('#123456'));

  test('#04 => renders white at 100', () =>
    expect(background('bg-brand---100')).toBe('white'));

  test('#05 => ignores values above 100', () =>
    expect(background('bg-brand---101')).toBeUndefined());
});

describe('#16 => space option with triple-hyphen opacity', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates(['bg-brand---50/50'], baseCss({ space: 'srgb' }));
  });

  test('#01 => uses srgb for luminance and oklab for opacity', () =>
    expect(getDeclaration(output, 'bg-brand---50/50', 'background-color')).toBe(
      'color-mix(in oklab, color-mix(in srgb, #123456 50%, black) 50%, transparent)',
    ));
});

describe('#17 => all utilities with triple-hyphen syntax', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates([
      'bg-brand---150',
      'text-brand---150',
      'border-brand---150',
      'outline-brand---150',
      'fill-brand---150',
      'stroke-brand---150',
      'caret-brand---150',
      'accent-brand---150',
      'decoration-brand---150',
    ]);
  });

  const value = 'color-mix(in oklab, #123456 50%, white)';

  test('#01 => supports bg', () =>
    expect(getDeclaration(output, 'bg-brand---150', 'background-color')).toBe(
      value,
    ));

  test('#02 => supports text', () =>
    expect(getDeclaration(output, 'text-brand---150', 'color')).toBe(value));

  test('#03 => supports border', () =>
    expect(getDeclaration(output, 'border-brand---150', 'border-color')).toBe(
      value,
    ));

  test('#04 => supports outline', () =>
    expect(getDeclaration(output, 'outline-brand---150', 'outline-color')).toBe(
      value,
    ));

  test('#05 => supports fill', () =>
    expect(getDeclaration(output, 'fill-brand---150', 'fill')).toBe(value));

  test('#06 => supports stroke', () =>
    expect(getDeclaration(output, 'stroke-brand---150', 'stroke')).toBe(value));

  test('#07 => supports caret', () =>
    expect(getDeclaration(output, 'caret-brand---150', 'caret-color')).toBe(value));

  test('#08 => supports accent', () =>
    expect(getDeclaration(output, 'accent-brand---150', 'accent-color')).toBe(
      value,
    ));

  test('#09 => supports decoration', () =>
    expect(
      getDeclaration(output, 'decoration-brand---150', 'text-decoration-color'),
    ).toBe(value));
});

describe('#18 => legacy compatibility', () => {
  let output = '';

  beforeAll(async () => {
    output = await buildCandidates(['bg-brand/150-lum', 'bg-brand/.5-lum']);
  });

  test('#01 => keeps the legacy luminance modifier', () =>
    expect(getDeclaration(output, 'bg-brand/150-lum', 'background-color')).toBe(
      'color-mix(in oklab, #123456 50%, white)',
    ));

  test('#02 => supports leading-dot legacy luminance', () =>
    expect(getDeclaration(output, 'bg-brand/.5-lum', 'background-color')).toBe(
      'color-mix(in oklab, #123456 0.5%, black)',
    ));
});

describe('#19 => exact theme colors win over luminance parsing', () => {
  let output = '';

  beforeAll(async () => {
    const css = `@import 'tailwindcss';
@theme { --color-brand: #123456; --color-special---45: #abcdef; }
@plugin '@bemedev/tailwind-luminance';`;

    output = await buildCandidates(['bg-special---45'], css);
  });

  test('#01 => resolves the exact theme color', () =>
    expect(getDeclaration(output, 'bg-special---45', 'background-color')).toBe(
      'var(--color-special---45)',
    ));
});
