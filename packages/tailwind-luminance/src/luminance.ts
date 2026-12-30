import { isColorSpace } from './options';
import type {
  ColorSpace,
  LuminanceOptions,
  LuminanceRange,
  LuminanceSuffix,
} from './types';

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
 * Pattern matching the primary `<color>---<luminance>` value syntax.
 *
 * The delimiter is exactly three hyphens. The base color must contain at least
 * one character and must not end with a hyphen, so malformed values such as
 * `brand----45` are rejected instead of being split as `brand-` plus `---45`.
 * Luminance accepts integers (`45`), decimals (`25.5`) and leading-dot decimals
 * (`.5`).
 *
 * @example
 *   `bg-brand---45`, `bg-red-500---25.5`, `bg-[var(--brand)---45]`
 */
export const LUMINANCE_SUFFIX = /^(.*[^-])---(\d+(?:\.\d+)?|\.\d+)$/;

/**
 * Pattern matching a bare finite number such as `25`, `25.5` or `.5`.
 */
const NUMBER_PATTERN = /^(?:\d+(?:\.\d+)?|\.\d+)$/;

/**
 * Pattern matching the legacy `<luminance>-lum` modifier.
 *
 * Kept for backward compatibility. Because the luminance lives in Tailwind's
 * modifier slot, the legacy syntax cannot be combined with an opacity modifier.
 *
 * @see {@linkcode parseLuminanceModifier}
 */
const LUMINANCE_MODIFIER = /^(\d+(?:\.\d+)?|\.\d+)-lum$/;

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
 * Extracts a luminance value from a legacy Tailwind modifier such as `150-lum`.
 *
 * Returns `null` when the modifier is not a valid luminance modifier. This is
 * the legacy syntax: prefer the `---` value suffix handled by
 * `parseLuminanceSuffix`. Since legacy luminance uses Tailwind's modifier slot,
 * it cannot be combined with an opacity modifier.
 *
 * @param modifier - Tailwind modifier to inspect.
 * @returns The numeric luminance value, or `null`.
 *
 * @example
 *   ```ts
 *   parseLuminanceModifier('150-lum'); // 150
 *   parseLuminanceModifier('.5-lum'); // 0.5
 *   parseLuminanceModifier('foo'); // null
 *   ```;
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
 * Parses a `<color>---<luminance>` value suffix.
 *
 * Returns `null` when `value` is missing or does not match the primary suffix
 * syntax. The returned base color is neither trimmed nor validated, and the
 * luminance range is not checked here; use `buildLuminanceColor` for range
 * validation. Malformed forms such as `brand--45`, `brand----45`, `brand---.`,
 * `brand---.5.5`, `brand---`, `brand---45%`, `brand---45-extra` and negative
 * values return `null`.
 *
 * @param value - Tailwind utility value to inspect, such as `brand---45` or
 *   `var(--brand)---45`.
 * @returns An object of type {@linkcode LuminanceSuffix} with the base color and
 *   numeric luminance, or `null`.
 *
 * @example
 *   ```ts
 *   parseLuminanceSuffix('red-500---25.5'); // { color: 'red-500', luminance: 25.5 }
 *   parseLuminanceSuffix('var(--brand)---.5'); // { color: 'var(--brand)', luminance: 0.5 }
 *   parseLuminanceSuffix('red-500--45'); // null
 *   ```;
 */
export function parseLuminanceSuffix(
  value: string | null | undefined,
): LuminanceSuffix | null {
  if (!value) return null;

  const match = LUMINANCE_SUFFIX.exec(value);
  if (!match) return null;

  const luminance = Number(match[2]);
  if (!Number.isFinite(luminance)) return null;

  return { color: match[1], luminance };
}

/**
 * Normalizes a Tailwind opacity modifier for use in a `color-mix()` percentage.
 *
 * Percent strings are preserved with exactly one `%`. Bare numbers from `0` to
 * `1` inclusive are treated as fractions and multiplied by `100`, while bare
 * numbers greater than `1` are treated as percentages. Invalid input returns
 * `null` so callers can skip the utility.
 *
 * @param modifier - Tailwind modifier string, such as `50`, `0.5`, `.5`, `50%`
 *   or an arbitrary form such as `[.5]`.
 * @returns A CSS percentage string, or `null` when the modifier is invalid.
 *
 * @remarks
 * Named and arbitrary modifiers are indistinguishable through the Tailwind
 * plugin API: `/50` and `/[50]` both arrive as `50`, while `/[2]` arrives as
 * `2`. Consequently `2` means `2%` here (not Tailwind core's `200%`), and
 * `/0.5` also normalizes to `50%`. Use the explicit percentage form (`/[50%]`)
 * when an exact arbitrary percentage is required.
 *
 * @example
 *   ```ts
 *   normalizeOpacityModifier('50'); // '50%'
 *   normalizeOpacityModifier('.5'); // '50%'
 *   normalizeOpacityModifier('50%'); // '50%'
 *   normalizeOpacityModifier('foo'); // null
 *   ```;
 */
export function normalizeOpacityModifier(
  modifier: string | null | undefined,
): string | null {
  if (modifier === null || modifier === undefined) return null;

  const value = modifier.trim();

  if (value.endsWith('%')) {
    const number = value.slice(0, -1);
    if (!NUMBER_PATTERN.test(number)) return null;
    return `${Number(number)}%`;
  }

  if (!NUMBER_PATTERN.test(value)) return null;

  const number = Number(value);
  if (!Number.isFinite(number)) return null;

  const percent = number >= 0 && number <= 1 ? number * 100 : number;
  return `${Number(percent.toFixed(4))}%`;
}

/**
 * Applies an opacity percentage to any CSS color with `color-mix()`.
 *
 * The opacity mix always uses the `oklab` interpolation space to mirror
 * Tailwind core's opacity behavior, independent of the configured luminance
 * type {@linkcode ColorSpace}.
 *
 * @param color - Base CSS color value, which may itself be a `color-mix()`.
 * @param opacity - Normalized CSS percentage, usually from
 *   `normalizeOpacityModifier`.
 * @returns A `color-mix()` expression applying `opacity` to `color`.
 *
 * @example
 *   ```ts
 *   applyOpacity('#123456', '50%');
 *   // 'color-mix(in oklab, #123456 50%, transparent)'
 *   ```;
 */
export function applyOpacity(color: string, opacity: string): string {
  return `color-mix(in oklab, ${color} ${opacity}, transparent)`;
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
