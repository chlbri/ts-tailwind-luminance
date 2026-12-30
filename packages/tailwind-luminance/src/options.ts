import type { ColorSpace, LuminanceOptions } from './types';

/**
 * CSS color interpolation spaces of type {@linkcode ColorSpace} accepted by
 * the `color-mix()` function.
 */
export const COLOR_SPACES = [
  'srgb',
  'srgb-linear',
  'display-p3',
  'a98-rgb',
  'prophoto-rgb',
  'rec2020',
  'lab',
  'oklab',
  'xyz',
  'xyz-d50',
  'xyz-d65',
  'hsl',
  'hwb',
  'lch',
  'oklch',
] as const satisfies readonly ColorSpace[];

/**
 * Checks whether a runtime value is a supported CSS color space.
 *
 * @param value - Value to check.
 * @returns `true` when `value` is a supported type {@linkcode ColorSpace}.
 */
export function isColorSpace(value: unknown): value is ColorSpace {
  return (
    typeof value === 'string' && (COLOR_SPACES as readonly string[]).includes(value)
  );
}

/**
 * Validates runtime plugin options before they are used.
 *
 * Undefined options and undefined option properties are allowed. Throws when
 * the options are not an object, contain unknown keys, or contain invalid
 * `range` or `space` values from interface {@linkcode LuminanceOptions}.
 *
 * @param options - Options of type interface {@linkcode LuminanceOptions} to
 *   validate. May be omitted.
 * @throws {Error} When the options object, an option key, or an option value is
 *   invalid.
 */
export function validateOptions(options?: unknown): void {
  if (options === undefined) return;

  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new Error('Invalid luminance plugin options: expected an object.');
  }

  const entries = options as Record<string, unknown>;
  const unknownKeys = Object.keys(entries).filter(
    key => key !== 'range' && key !== 'space',
  );
  if (unknownKeys.length > 0) {
    throw new Error(
      `Invalid luminance plugin options: unknown option(s) ${unknownKeys.join(', ')}.`,
    );
  }

  const { range, space } = entries as Partial<
    Record<keyof LuminanceOptions, unknown>
  >;

  if (range !== undefined && range !== 100 && range !== 200) {
    throw new Error(
      `Invalid luminance range "${String(range)}". Expected 100 or 200.`,
    );
  }

  if (space !== undefined && !isColorSpace(space)) {
    throw new Error(
      `Invalid luminance color space "${String(space)}". Expected one of: ${COLOR_SPACES.join(', ')}.`,
    );
  }
}
