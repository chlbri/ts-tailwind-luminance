import { isColorSpace } from './options';
import type { ColorSpace, LuminanceOptions, LuminanceRange } from './types';

/**
 * Default luminance scale of type {@linkcode LuminanceRange}, using
 * `0-200` where `100` is the base color.
 */
export const DEFAULT_RANGE: LuminanceRange = 200;

/**
 * Default color interpolation space of type {@linkcode ColorSpace} used by
 * `color-mix()`.
 */
export const DEFAULT_SPACE: ColorSpace = 'oklab';

/**
 * Pattern matching a numeric modifier followed by the `-lum` suffix.
 */
const LUMINANCE_MODIFIER = /^(\d+(?:\.\d+)?)-lum$/;

/**
 * Normalizes the configured range option to a supported scale.
 *
 * @param range - Raw range value from the plugin options.
 * @returns The normalized type {@linkcode LuminanceRange}.
 */
export function normalizeRange(range?: number | string): LuminanceRange {
  return Number(range) === 100 ? 100 : DEFAULT_RANGE;
}

/**
 * Normalizes the configured color interpolation space option.
 *
 * @param space - Raw space value from the plugin options.
 * @returns A supported type {@linkcode ColorSpace}, or the default when the
 *   value is invalid.
 */
export function normalizeSpace(space?: unknown): ColorSpace {
  if (typeof space !== 'string') return DEFAULT_SPACE;
  const normalized = space.trim();
  return isColorSpace(normalized) ? normalized : DEFAULT_SPACE;
}

/**
 * Extracts a luminance value from a Tailwind modifier such as `150-lum`.
 *
 * Returns `null` when the modifier is not a valid luminance modifier.
 *
 * @param modifier - Tailwind modifier to inspect.
 * @returns The numeric luminance value, or `null`.
 *
 * @see {@linkcode LUMINANCE_MODIFIER}
 */
export function parseLuminanceModifier(
  modifier: string | null | undefined,
): number | null {
  if (!modifier) return null;

  const match = LUMINANCE_MODIFIER.exec(modifier);
  if (!match) return null;

  const value = Number(match[1]);
  return Number.isFinite(value) ? value : null;
}

/**
 * Converts a scale value to the internal `0-200` luminance scale.
 *
 * Returns `null` when the value is outside the configured type
 * {@linkcode LuminanceRange}.
 *
 * @param luminance - Luminance value on the configured scale.
 * @param range - Scale used by the value.
 * @returns The normalized luminance, or `null`.
 *
 * @see {@linkcode normalizeRange}
 */
export function normalizeLuminance(
  luminance: number,
  range: LuminanceRange,
): number | null {
  if (!Number.isFinite(luminance)) return null;

  const max = range === 100 ? 100 : 200;
  if (luminance < 0 || luminance > max) return null;

  return range === 100 ? luminance * 2 : luminance;
}

/**
 * Formats a number for use in a CSS percentage without trailing zeros.
 *
 * @param value - Number to format.
 * @returns The formatted number as a string.
 */
const formatNumber = (value: number): string => `${Number(value.toFixed(4))}`;

/**
 * Builds the CSS color value for a base color and luminance value.
 *
 * @param color - Base CSS color or resolved Tailwind theme color.
 * @param luminance - Luminance value on the configured range.
 * @param options - Optional range and color interpolation space from interface
 *   {@linkcode LuminanceOptions}.
 * @returns A CSS color value, or `null` when the inputs are invalid.
 *
 * @see {@linkcode normalizeLuminance} | {@linkcode normalizeRange}
 *   | {@linkcode normalizeSpace}
 */
export function buildLuminanceColor(
  color: string,
  luminance: number,
  options: Pick<LuminanceOptions, 'range' | 'space'> = {},
): string | null {
  const base = color.trim();
  if (!base) return null;

  const range = normalizeRange(options.range);
  const space = normalizeSpace(options.space);
  const value = normalizeLuminance(luminance, range);
  if (value === null) return null;

  if (value === 0) return 'black';
  if (value === 200) return 'white';
  if (value === 100) return base;

  if (value < 100) {
    return `color-mix(in ${space}, ${base} ${formatNumber(value)}%, black)`;
  }

  return `color-mix(in ${space}, ${base} ${formatNumber(200 - value)}%, white)`;
}
