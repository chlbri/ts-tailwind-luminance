import plugin, { type PluginAPI, type PluginCreator } from 'tailwindcss/plugin';

import { flattenColors } from './color';
import {
  buildLuminanceColor,
  normalizeRange,
  normalizeSpace,
  parseLuminanceModifier,
} from './luminance';
import { validateOptions } from './options';
import type { LuminanceOptions } from './types';

export { flattenColors } from './color';
export {
  buildLuminanceColor,
  normalizeLuminance,
  normalizeRange,
  normalizeSpace,
  parseLuminanceModifier,
} from './luminance';
export { COLOR_SPACES, isColorSpace, validateOptions } from './options';
export type { ColorSpace, LuminanceOptions, LuminanceRange } from './types';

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
     * @param api - Tailwind plugin API of type interface {@linkcode PluginAPI}.
     *
     * @see {@linkcode buildLuminanceColor} | {@linkcode flattenColors}
     *   | {@linkcode normalizeRange} | {@linkcode normalizeSpace}
     *   | {@linkcode parseLuminanceModifier}
     */
    function luminancePluginHandler({ matchUtilities, theme }: PluginAPI) {
      const colors = flattenColors(theme('colors'));
      const range = normalizeRange(options.range);
      const space = normalizeSpace(options.space);

      for (const [utility, property] of Object.entries(PROPERTY_MAP)) {
        matchUtilities(
          {
            [utility]: (value, { modifier }) => {
              const luminance = parseLuminanceModifier(modifier);
              if (luminance === null) return {};

              const color = buildLuminanceColor(value, luminance, { range, space });

              return color ? { [property]: color } : {};
            },
          },
          { values: colors, modifiers: 'any' },
        );
      }
    }

    return luminancePluginHandler;
  },
);

export default luminancePlugin;
