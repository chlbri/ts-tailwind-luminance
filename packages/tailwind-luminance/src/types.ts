/**
 * Supported luminance scales for the plugin.
 *
 * - `200`: `0` is black, `100` is the current color and `200` is white.
 * - `100`: `0` is black, `50` is the current color and `100` is white.
 */
export type LuminanceRange = 100 | 200;

/**
 * Color interpolation spaces supported by CSS `color-mix()`.
 */
export type ColorSpace =
  | 'srgb'
  | 'srgb-linear'
  | 'display-p3'
  | 'a98-rgb'
  | 'prophoto-rgb'
  | 'rec2020'
  | 'lab'
  | 'oklab'
  | 'xyz'
  | 'xyz-d50'
  | 'xyz-d65'
  | 'hsl'
  | 'hwb'
  | 'lch'
  | 'oklch';

/**
 * Parsed result of a `<color>---<luminance>` value suffix.
 */
export type LuminanceSuffix = {
  /**
   * Base color name or arbitrary CSS color without the `---<luminance>`
   * suffix.
   */
  color: string;

  /**
   * Numeric luminance parsed from the suffix, on the configured scale.
   */
  luminance: number;
};

/**
 * Options accepted by the luminance Tailwind plugin.
 */
export type LuminanceOptions = {
  /**
   * Luminance scale of type {@linkcode LuminanceRange} to use.
   *
   * - `200` (default): `0` is black, `100` is the base color and `200` is white.
   * - `100`: `0` is black, `50` is the base color and `100` is white.
   */
  range?: LuminanceRange;

  /**
   * Color interpolation space of type {@linkcode ColorSpace} used by
   * `color-mix()`. Defaults to `oklab`.
   */
  space?: ColorSpace;
};
