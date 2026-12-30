# @bemedev/tailwind-luminance

A Tailwind CSS v4 plugin to adjust the luminance of any color with the primary
`bg-red-500---45/50` syntax, where `45` is the luminance and `/50` is an optional
opacity.

Set a color's luminance from `0` (totally black) to `200` (totally white), where
`100` is the original color. An optional `0-100` scale is also available where `50`
is the original color.

The legacy `bg-red-500/45-lum` syntax remains supported for backward compatibility,
but cannot be combined with an opacity modifier.

<br/>

## Installation

```bash
pnpm add -D @bemedev/tailwind-luminance tailwindcss
```

<br/>

## Setup

Register the plugin in your Tailwind CSS entry file:

```css
@import 'tailwindcss';
@plugin '@bemedev/tailwind-luminance';
```

<br/>

## Usage

Append `---<luminance>` to any supported color utility, with an optional `/<opacity>`
modifier:

```html
<div class="bg-red-500---0">black</div>
<div class="bg-red-500---45">darker red-500</div>
<div class="bg-red-500---100">red-500</div>
<div class="bg-red-500---150">lighter red-500</div>
<div class="bg-red-500---200">white</div>
<div class="bg-red-500---45/50">darker red-500 at 50% opacity</div>
<div class="text-brand---150/50">lighter brand text at 50% opacity</div>
```

### Supported utilities

| Utility prefix | CSS property            | Example                    |
| -------------- | ----------------------- | -------------------------- |
| `bg`           | `background-color`      | `bg-red-500---150`         |
| `text`         | `color`                 | `text-brand---50`          |
| `border`       | `border-color`          | `border-red-500---25`      |
| `outline`      | `outline-color`         | `outline-red-500---175`    |
| `fill`         | `fill`                  | `fill-red-500---75`        |
| `stroke`       | `stroke`                | `stroke-red-500---125`     |
| `caret`        | `caret-color`           | `caret-red-500---150`      |
| `accent`       | `accent-color`          | `accent-red-500---150`     |
| `decoration`   | `text-decoration-color` | `decoration-red-500---150` |

### Decimals

Decimal luminance values are supported, including leading-dot decimals:

```html
<div class="bg-red-500---25.5/50"></div>
<div class="bg-red-500---.5/50"></div>
```

`.5` means `0.5`. On the optional `range: 100` scale it becomes an internal luminance
of `1`.

### Opacity

The optional `/<opacity>` modifier is applied as an outer
`color-mix(in oklab, <luminance-color> <opacity>, transparent)`:

| Modifier     | Resulting opacity | Notes                                     |
| ------------ | ----------------- | ----------------------------------------- |
| `/50`        | `50%`             | Bare number above `1` is a percentage.    |
| `/[0.5]`     | `50%`             | Fraction between `0` and `1`.             |
| `/[.5]`      | `50%`             | Leading-dot fraction.                     |
| `/[50%]`     | `50%`             | Explicit percentage, preserved as-is.     |
| `/[1]`       | `100%`            | `1` is treated as the fraction `1`.       |
| `/[0]`       | `0%`              | Zero opacity.                             |
| `/[2]`       | `2%`              | Bare number above `1` (see caveat below). |
| anything bad | utility omitted   | Invalid modifiers return no declaration.  |

Named and arbitrary modifiers are indistinguishable through the Tailwind plugin API:
`/50` and `/[50]` both arrive as `50`, while `/[2]` arrives as `2`. As a result
`/[2]` means `2%` here rather than Tailwind core's `200%`, and `/0.5` also normalizes
to `50%`. Use the explicit percentage form (`/[50%]`) when an exact arbitrary
percentage is required.

Standard Tailwind opacity utilities remain unchanged:

```html
<div class="bg-red-500/50"></div>
```

### Arbitrary CSS colors

The color can be an arbitrary CSS value. The `---<luminance>` suffix goes inside the
square brackets:

```html
<div class="bg-[#ff0000---150]/50"></div>
<div class="bg-[rgb(255_0_0)---25]/50"></div>
<div class="bg-[var(--brand)---45]/50"></div>
```

### CSS variable guidance

| Class                       | Behavior                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `bg-(--brand)---45/50`      | Invalid candidate: Tailwind rejects a suffix after `bg-(...)`, so the plugin is never called.                      |
| `bg-(--brand---45)/50`      | Normal Tailwind variable utility for a precomputed `--brand---45` variable. The plugin does not compute luminance. |
| `bg-[var(--brand)---45]/50` | Auto-computed luminance `45` on `var(--brand)` plus `50%` opacity.                                                 |

- If `--brand---45` is precomputed by you (for example with a `color-mix()` value),
  `bg-(--brand---45)/50` is valid. You must define `--brand---45`, and Tailwind
  handles the `/50` opacity normally.
- If the plugin must compute luminance on `var(--brand)`, use
  `bg-[var(--brand)---45]/50`. The parentheses shorthand cannot be used because
  `bg-(--brand)---45/50` is not parsed.
- `/5` means `5%` opacity; both valid forms follow the same rule.

<br/>

## Options

Options are passed to the plugin in the CSS `@plugin` block:

```css
@plugin '@bemedev/tailwind-luminance' {
  range: 100;
  space: srgb;
}
```

| Option  | Type         | Default | Description                                                                                                                     |
| ------- | ------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `range` | `100 \| 200` | `200`   | Luminance scale. `200`: 0 is black, 100 is the base color, 200 is white. `100`: 0 is black, 50 is the base color, 100 is white. |
| `space` | `ColorSpace` | `oklab` | Color interpolation space used by the luminance `color-mix()`.                                                                  |

Allowed `space` values:

```text
srgb, srgb-linear, display-p3, a98-rgb, prophoto-rgb, rec2020,
lab, oklab, xyz, xyz-d50, xyz-d65, hsl, hwb, lch, oklch
```

### `range: 100`

```css
@plugin '@bemedev/tailwind-luminance' {
  range: 100;
}
```

```html
<div class="bg-red-500---0">black</div>
<div class="bg-red-500---25">darker red-500</div>
<div class="bg-red-500---50">red-500</div>
<div class="bg-red-500---75">lighter red-500</div>
<div class="bg-red-500---100">white</div>
```

### `space`

```css
@plugin '@bemedev/tailwind-luminance' {
  space: oklch;
}
```

The selected space is used in the luminance `color-mix()` declaration:

```css
color-mix(in oklch, #123456 50%, white)
```

Opacity always uses `oklab` to mirror Tailwind core, independently of the configured
luminance `space`:

```css
color-mix(in oklab, color-mix(in oklch, #123456 50%, white) 50%, transparent)
```

Invalid option values, unknown option keys, and non-object options throw a clear
error during the build. Omitted options use their defaults.

<br/>

## Caveats

- `---` is deliberate. `----45` and `--45` are not valid luminance syntax; use
  exactly three hyphens.
- Named bases are validated against theme colors. Unknown named bases such as
  `bg-unknown---45` are ignored.
- Arbitrary `bg-[--name---45]` is rejected by the plugin to avoid custom-property
  collisions. Use `bg-[var(--name)---45]` to compute luminance from a variable.
- Arbitrary values may emit a raw core declaration before the plugin's valid
  declaration; the plugin wins by cascade.
- Dynamic values do not appear in IntelliSense suggestions.
- Exact theme colors win over luminance parsing. A theme color literally named
  `special---45` resolves as a normal theme color.
- `.5` means `0.5`; on `range: 100` it becomes an internal luminance of `1`.
- Legacy `/45-lum` cannot combine with `/opacity`.
- Opacity uses `oklab`; luminance uses the configured `space`.

<br/>

## API

Besides the default plugin, the package exports helpers and types for advanced use
cases:

| Export                     | Kind     | Description                                                              |
| -------------------------- | -------- | ------------------------------------------------------------------------ |
| `flattenColors`            | function | Flattens a Tailwind color theme object into `color-name` to value pairs. |
| `buildLuminanceColor`      | function | Builds the CSS color value for a base color and luminance value.         |
| `normalizeLuminance`       | function | Converts a scale value to the internal `0-200` luminance scale.          |
| `normalizeRange`           | function | Normalizes the configured range option.                                  |
| `normalizeSpace`           | function | Normalizes the configured color interpolation space option.              |
| `parseLuminanceModifier`   | function | Extracts a luminance value from a legacy `-lum` modifier.                |
| `parseLuminanceSuffix`     | function | Parses a `<color>---<luminance>` value suffix.                           |
| `normalizeOpacityModifier` | function | Normalizes an opacity modifier into a CSS percentage.                    |
| `applyOpacity`             | function | Applies an opacity percentage to a color with an `oklab` `color-mix()`.  |
| `validateOptions`          | function | Validates runtime plugin options before they are used.                   |
| `COLOR_SPACES`             | constant | List of supported color interpolation spaces.                            |
| `isColorSpace`             | function | Checks whether a runtime value is a supported color space.               |
| `ColorSpace`               | type     | Supported CSS `color-mix()` interpolation spaces.                        |
| `LuminanceOptions`         | type     | Options accepted by the luminance plugin.                                |
| `LuminanceRange`           | type     | Supported luminance scales (`100` or `200`).                             |
| `LuminanceSuffix`          | type     | Parsed `<color>---<luminance>` suffix result.                            |

<br/>

## How it works

Luminance values are mapped to the internal `0-200` scale and emitted as CSS
`color-mix()` values:

| Luminance `L`   | Result                                             |
| --------------- | -------------------------------------------------- |
| `L = 0`         | `black`                                            |
| `0 < L < 100`   | `color-mix(in <space>, <color> <L>%, black)`       |
| `L = 100`       | `<color>`                                          |
| `100 < L < 200` | `color-mix(in <space>, <color> <200 - L>%, white)` |
| `L = 200`       | `white`                                            |

With an opacity modifier the result is wrapped in an `oklab` mix:

```css
color-mix(in oklab, <luminance-color> <opacity>, transparent)
```

For example `bg-brand---150/50` emits:

```css
color-mix(in oklab, color-mix(in oklab, #123456 50%, white) 50%, transparent)
```

On the optional `0-100` scale, values are multiplied by two before applying the table
above.

### Legacy and migration

The legacy `/<luminance>-lum` modifier is still supported:

```html
<div class="bg-red-500---45">primary syntax</div>
<div class="bg-red-500---45/50">primary syntax with opacity</div>

<div class="bg-red-500/45-lum">legacy, no opacity</div>
```

| Legacy class         | `---` equivalent   |
| -------------------- | ------------------ |
| `bg-red-500/45-lum`  | `bg-red-500---45`  |
| `bg-red-500/150-lum` | `bg-red-500---150` |
| `bg-red-500/0-lum`   | `bg-red-500---0`   |
| `bg-red-500/200-lum` | `bg-red-500---200` |
| `bg-red-500/.5-lum`  | `bg-red-500---.5`  |

To add opacity with the legacy luminance, migrate to the primary syntax:
`bg-red-500---45/50`.

<br/>

## Licence

MIT

<br/>

## CHANGE_LOG

Read [CHANGELOG.md](CHANGELOG.md) for more details about the changes.

<br/>

## Auteur

chlbri (bri_lvi@icloud.com)

[My github](https://github.com/chlbri?tab=repositories)

<br/>

## Liens

- [Documentation](https://github.com/chlbri/ts-tailwind-luminance)
