import plugin, { type PluginAPI, type PluginCreator } from 'tailwindcss/plugin';

import { flattenColors } from './color';
import {
  applyOpacity,
  buildLuminanceColor,
  normalizeOpacityModifier,
  normalizeRange,
  normalizeSpace,
  parseLuminanceSuffix,
} from './luminance';
import { validateOptions } from './options';
import type { LuminanceOptions } from './types';

export { flattenColors } from './color';
export {
  applyOpacity,
  buildLuminanceColor,
  normalizeLuminance,
  normalizeOpacityModifier,
  normalizeRange,
  normalizeSpace,
  parseLuminanceSuffix,
} from './luminance';
export { COLOR_SPACES, isColorSpace, validateOptions } from './options';
export type {
  ColorSpace,
  LuminanceOptions,
  LuminanceRange,
  LuminanceSuffix,
} from './types';

/**
 * Maps supported Tailwind utility prefixes to their CSS color properties.
 */
const PROPERTY_MAP = {
  bg: 'background-color',
  text: 'color',
  border: 'border-color',
  outline: 'outline-color',
  fill: 'fill',
  stroke: 'stroke',
  caret: 'caret-color',
  accent: 'accent-color',
  decoration: 'text-decoration-color',
} as const;

/**
 * Utility prefixes supported by the luminance plugin.
 *
 * @see {@linkcode PROPERTY_MAP}
 */
export type LuminanceUtility = keyof typeof PROPERTY_MAP;

/**
 * Structure of the option-aware plugin returned by `plugin.withOptions`.
 */
type LuminancePlugin = {
  (options?: LuminanceOptions): { handler: PluginCreator };
  __isOptionsFunction: true;
};

/**
 * Tailwind CSS plugin that adds luminance modifiers to color utilities.
 *
 * The syntax is `<utility>-<color>L<luminance>` with an optional `/<opacity>`
 * modifier, for example `bg-red-500L45/50`, `text-brandL150` or
 * `bg-[var(--brand)L45]/50`. The delimiter is a single uppercase `L`; lowercase
 * `l` is not recognized.
 *
 * CSS variable guidance: `bg-(--brandL45)/50` is handled by Tailwind core for a
 * precomputed `--brandL45` variable, not by this plugin. Use
 * `bg-[var(--brand)L45]/50` when the plugin must compute the luminance from
 * `var(--brand)`. The form `bg-(--brand)L45/50` is not valid luminance syntax
 * and is rejected.
 *
 * Accepts options of type interface {@linkcode LuminanceOptions} and validates
 * them before registering utilities.
 *
 * @see {@linkcode validateOptions} | {@linkcode PROPERTY_MAP}
 */
const luminancePlugin: LuminancePlugin = plugin.withOptions<LuminanceOptions>(
  (options = {}) => {
    validateOptions(options);

    /**
     * Registers luminance utilities for every supported color property.
     *
     * Each utility handles the `L<luminance>` suffix parsed from the utility
     * value. Exact theme colors win because `matchUtilities` resolves exact
     * `values` before the `__BARE_VALUE__` hook. Named bases are validated
     * against the flattened theme colors by the `__BARE_VALUE__` hook before the
     * handler runs; it returns the raw value so Tailwind reaches the handler for
     * valid `L` syntax while rejecting unknown bases and typos such as
     * `bg-red-500LL45`.
     *
     * Arbitrary values may supply any CSS color except a raw custom property
     * starting with `--`, which is rejected to avoid hijacking
     * `bg-[--brandL45]/50`, and except a base starting with `(`, which guards a
     * parenthesized shorthand such as `bg-(--brand)L45/50`.
     *
     * An optional opacity modifier is normalized with
     * `normalizeOpacityModifier` and applied with `applyOpacity`. An invalid
     * opacity modifier returns an empty object so the utility is not emitted.
     * The handler always returns `{}` (never `undefined`) when not applicable.
     *
     * @param api - Tailwind plugin API of type interface {@linkcode PluginAPI}.
     *
     * @see {@linkcode buildLuminanceColor} | {@linkcode flattenColors}
     *   | {@linkcode parseLuminanceSuffix} | {@linkcode normalizeOpacityModifier}
     *   | {@linkcode applyOpacity}
     */
    function luminancePluginHandler({ matchUtilities, theme }: PluginAPI) {
      const colors = flattenColors(theme('colors'));
      const range = normalizeRange(options.range);
      const space = normalizeSpace(options.space);

      const values = {
        ...colors,
        __BARE_VALUE__: (raw: { value: string }): string | undefined => {
          const parsed = parseLuminanceSuffix(raw.value);
          if (!parsed || !Object.hasOwn(colors, parsed.color)) {
            return undefined;
          }
          return raw.value;
        },
      } as unknown as Record<string, string> & {
        __BARE_VALUE__?: (value: { value: string }) => string | undefined;
      };

      for (const [utility, property] of Object.entries(PROPERTY_MAP)) {
        matchUtilities(
          {
            [utility]: (value, { modifier }) => {
              const parsed = parseLuminanceSuffix(value);
              if (!parsed) return {};

              const base =
                colors[parsed.color] ??
                (parsed.color.startsWith('--') || parsed.color.startsWith('(')
                  ? null
                  : parsed.color);

              if (!base) return {};

              const color = buildLuminanceColor(base, parsed.luminance, {
                range,
                space,
              });
              if (!color) return {};

              if (modifier === null) return { [property]: color };

              const opacity = normalizeOpacityModifier(modifier);
              if (opacity === null) return {};

              return { [property]: applyOpacity(color, opacity) };
            },
          },
          { values, modifiers: 'any' },
        );
      }
    }

    return luminancePluginHandler;
  },
);

export default luminancePlugin;
