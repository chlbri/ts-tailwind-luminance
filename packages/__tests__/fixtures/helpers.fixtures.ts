import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { compile } from 'tailwindcss';

const require = createRequire(import.meta.url);

/**
 * Options injected into the luminance `@plugin` block for generated test CSS.
 */
export interface CompileOptions {
  range?: string | number | null;
  space?: string | number | null;
}

/**
 * Builds a minimal Tailwind stylesheet that registers the luminance plugin with
 * the provided options.
 *
 * @param options - Plugin options converted into CSS declarations.
 *
 * @returns The generated Tailwind stylesheet.
 */
export const baseCss = (options: CompileOptions = {}) => {
  const declarations = [
    options.range !== undefined ? `range: ${options.range};` : null,
    options.space ? `space: ${options.space};` : null,
  ].filter((entry): entry is string => entry !== null);

  const pluginRule = declarations.length
    ? `@plugin '@bemedev/tailwind-luminance' {\n${declarations
        .map(entry => `  ${entry}`)
        .join('\n')}\n}`
    : `@plugin '@bemedev/tailwind-luminance';`;

  return `@import 'tailwindcss';\n@theme { --color-brand: #123456; }\n${pluginRule}`;
};

/**
 * Compiles Tailwind CSS resolving `tailwindcss` and the luminance plugin from
 * the workspace.
 *
 * @param css - Tailwind source CSS.
 * @param base - Base directory used to resolve relative imports.
 *
 * @returns The Tailwind compiler instance.
 */
const compileCss = async (css: string, base = process.cwd()) =>
  compile(css, {
    base,
    loadStylesheet: async (id, base) => {
      const path =
        id === 'tailwindcss'
          ? require.resolve('tailwindcss/index.css')
          : id.startsWith('tailwindcss/')
            ? require.resolve(id)
            : resolve(base, id);

      return { content: await readFile(path, 'utf8'), base: dirname(path), path };
    },
    loadModule: async (id, base) => {
      const path =
        id === '@bemedev/tailwind-luminance'
          ? require.resolve(id)
          : resolve(base, id);
      const loaded = await import(pathToFileURL(path).href);

      return { path, base: dirname(path), module: loaded.default ?? loaded };
    },
  });

/**
 * Builds utilities for candidate classes using the default test stylesheet or a
 * provided CSS source.
 *
 * @param candidates - Tailwind class candidates to build.
 * @param css - Optional stylesheet source, defaults to `{@linkcode baseCss}`.
 *
 * @returns The generated CSS.
 */
export const buildCandidates = async (candidates: string[], css = baseCss()) => {
  const compiler = await compileCss(css);
  return compiler.build(candidates);
};

/**
 * Compiles a scenario stylesheet the same way a Tailwind v4 app does, resolving
 * `tailwindcss` and the luminance plugin from the workspace.
 *
 * @param cssPath - Absolute path to the scenario stylesheet.
 * @param candidates - Class candidates to build.
 *
 * @returns The generated CSS.
 */
export const buildScenario = async (cssPath: string, candidates: string[]) => {
  const css = await readFile(cssPath, 'utf8');
  const compiler = await compileCss(css, dirname(cssPath));
  return compiler.build(candidates);
};

const escapeClassName = (candidate: string) =>
  candidate.replace(/[^a-zA-Z0-9_-]/g, char => `\\${char}`);

/**
 * Reads the last value of a CSS property generated for a candidate selector.
 *
 * @param output - Generated CSS.
 * @param candidate - Original Tailwind class candidate.
 * @param property - CSS property to read.
 *
 * @returns The declaration value, or `undefined` when not found.
 */
export const getDeclaration = (
  output: string,
  candidate: string,
  property: string,
): string | undefined => {
  const selector = `.${escapeClassName(candidate)}`;
  const selectorIndex = output.indexOf(selector);
  if (selectorIndex === -1) return undefined;

  const openBrace = output.indexOf('{', selectorIndex);
  let depth = 0;
  let closeBrace = -1;
  for (let index = openBrace; index < output.length; index++) {
    if (output[index] === '{') depth++;
    else if (output[index] === '}') {
      depth--;
      if (depth === 0) {
        closeBrace = index;
        break;
      }
    }
  }
  if (closeBrace === -1) return undefined;

  const rule = output.slice(openBrace + 1, closeBrace);
  const matches = [
    ...rule.matchAll(new RegExp(`^\\s*${property}:\\s*([^;]+);`, 'gm')),
  ];

  return matches.at(-1)?.[1].trim();
};
