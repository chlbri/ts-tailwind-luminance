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
  test('#01 => renders all swatches', () => {
    render(<Swatches />);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
  });

  test('#02 => keeps the 150-lum class', () => {
    render(<Swatches />);
    expect(screen.getByTestId('swatch-150')).toHaveClass('bg-brand/150-lum');
  });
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
    expect(background('bg-brand/0-lum')).toBe('black'));

  test('#02 => mixes black in display-p3 at 50', () =>
    expect(background('bg-brand/50-lum')).toBe(
      'color-mix(in display-p3, #123456 50%, black)',
    ));

  test('#03 => keeps the base color at 100', () =>
    expect(background('bg-brand/100-lum')).toBe('#123456'));

  test('#04 => mixes white in display-p3 at 150', () =>
    expect(background('bg-brand/150-lum')).toBe(
      'color-mix(in display-p3, #123456 50%, white)',
    ));

  test('#05 => renders white at 200', () =>
    expect(background('bg-brand/200-lum')).toBe('white'));
});

describe('#03 => vite config wiring', () => {
  test('#01 => wires the Tailwind plugin', async () => {
    const config = await readFile(viteConfigPath, 'utf8');
    expect(config).toContain('tailwindcss()');
  });

  test('#02 => wires TanStack Start', async () => {
    const config = await readFile(viteConfigPath, 'utf8');
    expect(config).toContain('tanstackStart(');
  });

  test('#03 => wires the React plugin', async () => {
    const config = await readFile(viteConfigPath, 'utf8');
    expect(config).toContain('viteReact()');
  });
});
