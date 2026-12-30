import plugin, { type PluginAPI, type PluginCreator } from 'tailwindcss/plugin';

import { flattenColors } from './color';
import {
  applyOpacity,
  buildLuminanceColor,
  normalizeOpacityModifier,
  normalizeRange,
  normalizeSpace,
  parseLuminanceModifier,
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
  parseLuminanceModifier,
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
 * The primary syntax is `<utility>-<color>---<luminance>` with an optional
 * `/<opacity>` modifier, for example `bg-red-500---45/50`, `text-brand---150`
 * or `bg-[var(--brand)---45]/50`. The legacy `/<luminance>-lum` modifier
 * remains supported for backward compatibility, but it consumes Tailwind's
 * modifier slot and therefore cannot be combined with an opacity.
 *
 * CSS variable shorthand guidance: `bg-(--brand---45)/50` is handled by
 * Tailwind core for a precomputed `--brand---45` variable, not by this plugin.
 * Use `bg-[var(--brand)---45]/50` when the plugin must compute the luminance
 * from `var(--brand)`. The form `bg-(--brand)---45/50` is invalid and is not
 * parsed by Tailwind.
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
     * Two value forms are handled by each utility:
     *
     * 1. The primary `---<luminance>` suffix parsed from the utility value.
     *    Named bases are validated against the flattened theme colors by the
     *    `__BARE_VALUE__` hook before the handler runs; arbitrary values may
     *    supply any CSS color except a raw custom property starting with `--`,
     *    which is rejected to avoid hijacking `bg-[--brand---45]/50`.
     * 2. The legacy `<luminance>-lum` modifier, which uses the theme color
     *    directly or the arbitrary value as-is.
     *
     * When a primary suffix is present, an optional opacity modifier is
     * normalized with `normalizeOpacityModifier` and applied with
     * `applyOpacity`. An invalid opacity modifier returns an empty object so
     * the utility is not emitted.
     *
     * @param api - Tailwind plugin API of type interface {@linkcode PluginAPI}.
     *
     * @see {@linkcode buildLuminanceColor} | {@linkcode flattenColors}
     *   | {@linkcode parseLuminanceSuffix} | {@linkcode parseLuminanceModifier}
     *   | {@linkcode normalizeOpacityModifier} | {@linkcode applyOpacity}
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

              if (parsed) {
                const base =
                  colors[parsed.color] ??
                  (parsed.color.startsWith('--') ? null : parsed.color);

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
              }

              const luminance = parseLuminanceModifier(modifier);
              if (luminance === null) return {};

              const color = buildLuminanceColor(value, luminance, { range, space });

              return color ? { [property]: color } : {};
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
