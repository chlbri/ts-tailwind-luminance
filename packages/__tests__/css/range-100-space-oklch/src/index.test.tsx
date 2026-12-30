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
    expect(screen.getAllByRole('listitem')).toHaveLength(7));

  test('#02 => keeps the primary syntax class', () =>
    expect(screen.getByTestId('swatch-25')).toHaveClass('bg-brand---25'));
});

describe('#02 => range 100 with oklch space', () => {
  let output = '';

  beforeAll(async () => {
    render(<Swatches />);
    const candidates = screen.getAllByRole('listitem').map(item => item.className);

    output = await buildScenario(cssPath, candidates);
  });

  const background = (candidate: string) =>
    getDeclaration(output, candidate, 'background-color');

  test('#01 => renders black at 0', () =>
    expect(background('bg-brand---0')).toBe('black'));

  test('#02 => mixes black in oklch at 25', () =>
    expect(background('bg-brand---25')).toBe(
      'color-mix(in oklch, #123456 50%, black)',
    ));

  test('#03 => keeps the base color at 50', () =>
    expect(background('bg-brand---50')).toBe('#123456'));

  test('#04 => mixes white in oklch at 75', () =>
    expect(background('bg-brand---75')).toBe(
      'color-mix(in oklch, #123456 50%, white)',
    ));

  test('#05 => renders white at 100', () =>
    expect(background('bg-brand---100')).toBe('white'));

  test('#06 => keeps oklab for the opacity mix at 75', () =>
    expect(background('bg-brand---75/50')).toBe(
      'color-mix(in oklab, color-mix(in oklch, #123456 50%, white) 50%, transparent)',
    ));

  test('#07 => keeps the legacy modifier working', () =>
    expect(background('bg-brand/75-lum')).toBe(
      'color-mix(in oklch, #123456 50%, white)',
    ));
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
