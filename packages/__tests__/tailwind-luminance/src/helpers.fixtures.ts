import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { compile } from 'tailwindcss';

const require = createRequire(import.meta.url);

export interface CompileOptions {
  range?: string | number | null;
  space?: string | number | null;
}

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

const compileCss = async (css: string) =>
  compile(css, {
    base: process.cwd(),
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

export const buildCandidates = async (candidates: string[], css = baseCss()) => {
  const compiler = await compileCss(css);
  return compiler.build(candidates);
};

const escapeClassName = (candidate: string) =>
  candidate.replace(/[^a-zA-Z0-9_-]/g, char => `\\${char}`);

export const getDeclaration = (
  output: string,
  candidate: string,
  property: string,
): string | undefined => {
  const selector = `.${escapeClassName(candidate)}`;
  const selectorIndex = output.indexOf(selector);
  if (selectorIndex === -1) return undefined;

  const openBrace = output.indexOf('{', selectorIndex);
  const closeBrace = output.indexOf('}', openBrace);
  const rule = output.slice(openBrace + 1, closeBrace);
  const matches = [
    ...rule.matchAll(new RegExp(`^\\s*${property}:\\s*([^;]+);`, 'gm')),
  ];

  return matches.at(-1)?.[1].trim();
};
