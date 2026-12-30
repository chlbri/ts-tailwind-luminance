import plugin, { type PluginCreator } from 'tailwindcss/plugin';

import { flattenColors } from './color';
import {
  buildLuminanceColor,
  normalizeRange,
  normalizeSpace,
  parseLuminanceModifier,
} from './luminance';
import type { LuminanceOptions } from './types';

export { flattenColors } from './color';
export {
  buildLuminanceColor,
  normalizeLuminance,
  normalizeRange,
  normalizeSpace,
  parseLuminanceModifier,
} from './luminance';
export type { LuminanceOptions, LuminanceRange } from './types';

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

export type LuminanceUtility = keyof typeof PROPERTY_MAP;

type LuminancePlugin = {
  (options?: LuminanceOptions): { handler: PluginCreator };
  __isOptionsFunction: true;
};

const luminancePlugin: LuminancePlugin = plugin.withOptions<LuminanceOptions>(
  (options = {}) =>
    function luminancePlugin({ matchUtilities, theme }) {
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
    },
);

export default luminancePlugin;
