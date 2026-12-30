import type { LuminanceOptions, LuminanceRange } from './types';

export const DEFAULT_RANGE: LuminanceRange = 200;
export const DEFAULT_SPACE = 'oklab';

const LUMINANCE_MODIFIER = /^(\d+(?:\.\d+)?)-lum$/;

/** Normalizes the configured range option to a supported scale. */
export function normalizeRange(range?: number | string): LuminanceRange {
  return Number(range) === 100 ? 100 : DEFAULT_RANGE;
}

/** Normalizes the color interpolation space option. */
export function normalizeSpace(space?: unknown): string {
  if (typeof space !== 'string') return DEFAULT_SPACE;
  const normalized = space.trim();
  return normalized.length > 0 ? normalized : DEFAULT_SPACE;
}

/**
 * Extracts a luminance value from a Tailwind modifier such as `150-lum`.
 *
 * Returns `null` when the modifier is not a luminance modifier.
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
 * Converts a scale value to the internal 0-200 luminance scale.
 *
 * Returns `null` when the value is outside the configured range.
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

const formatNumber = (value: number): string => `${Number(value.toFixed(4))}`;

/** Builds the CSS color value for a base color and luminance value. */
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
