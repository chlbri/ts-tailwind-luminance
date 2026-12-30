/** Supported luminance scales. */
export type LuminanceRange = 100 | 200;

/** Options accepted by the Tailwind luminance plugin. */
export interface LuminanceOptions {
  /**
   * Luminance scale.
   *
   * - `200` (default): `0` is black, `100` is the base color and `200` is white.
   * - `100`: `0` is black, `50` is the base color and `100` is white.
   */
  range?: LuminanceRange;

  /** Interpolation color space used by `color-mix()`. Defaults to `oklab`. */
  space?: string;
}
