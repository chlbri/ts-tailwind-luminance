import '@testing-library/jest-dom/vitest';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { render, screen } from '@testing-library/react';

import { buildScenario, getDeclaration } from '../../../fixtures/helpers.fixtures';
import { Swatches } from './components/Swatches';

const srcDir = dirname(fileURLToPath(import.meta.url));
const cssPath = resolve(srcDir, 'styles.css');
const viteConfigPath = resolve(srcDir, '../vite.config.ts');

describe('#01 => rendered swatches', () => {
  beforeEach(() => {
    render(<Swatches />);
  });

  test('#01 => renders all swatches', () =>
    expect(screen.getAllByRole('listitem')).toHaveLength(6));

  test('#02 => keeps the primary syntax class', () =>
    expect(screen.getByTestId('swatch-150')).toHaveClass('bg-brandL150'));
});

describe('#02 => display-p3 color space option', () => {
  let output = '';

  beforeAll(async () => {
    render(<Swatches />);
    const candidates = screen.getAllByRole('listitem').map(item => item.className);

    output = await buildScenario(cssPath, candidates);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => renders black at 0', () =>
    expect(background('bg-brandL0')).toBe('black'));

  test('#02 => mixes black in display-p3 at 50', () =>
    expect(background('bg-brandL50')).toBe(
      'color-mix(in display-p3, #123456 50%, black)',
    ));

  test('#03 => keeps the base color at 100', () =>
    expect(background('bg-brandL100')).toBe('#123456'));

  test('#04 => mixes white in display-p3 at 150', () =>
    expect(background('bg-brandL150')).toBe(
      'color-mix(in display-p3, #123456 50%, white)',
    ));

  test('#05 => renders white at 200', () =>
    expect(background('bg-brandL200')).toBe('white'));

  test('#06 => keeps oklab for the opacity mix at 150', () =>
    expect(background('bg-brandL150/50')).toBe(
      'color-mix(in oklab, color-mix(in display-p3, #123456 50%, white) 50%, transparent)',
    ));

  test('#07 => does not emit a double-delimiter luminance candidate', async () => {
    const negative = await buildScenario(cssPath, ['bg-brandLL45']);
    expect(
      getDeclaration(negative, 'bg-brandLL45', 'background-color'),
    ).toBeUndefined();
  });
});

describe('#03 => vite config wiring', () => {
  let config = '';

  beforeAll(async () => {
    config = await readFile(viteConfigPath, 'utf8');
  });

  test('#01 => wires the Tailwind plugin', () =>
    expect(config).toContain('tailwindcss()'));

  test('#02 => wires TanStack Start', () =>
    expect(config).toContain('tanstackStart('));

  test('#03 => wires the React plugin', () =>
    expect(config).toContain('viteReact()'));
});
