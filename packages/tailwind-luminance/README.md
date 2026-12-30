# @bemedev/tailwind-luminance

A Tailwind CSS v4 plugin to adjust the luminance of any color with a `-lum` modifier.

Set a color's luminance from `0` (totally black) to `200` (totally white), where
`100` is the original color. An optional `0-100` scale is also available where `50`
is the original color.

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

Append `/<luminance>-lum` to any supported color utility:

```html
<div class="bg-red-500/0-lum">black</div>
<div class="bg-red-500/50-lum">darker red-500</div>
<div class="bg-red-500/100-lum">red-500</div>
<div class="bg-red-500/150-lum">lighter red-500</div>
<div class="bg-red-500/200-lum">white</div>
```

### Supported utilities

| Utility prefix | CSS property            | Example                      |
| -------------- | ----------------------- | ---------------------------- |
| `bg`           | `background-color`      | `bg-red-500/150-lum`         |
| `text`         | `color`                 | `text-brand/50-lum`          |
| `border`       | `border-color`          | `border-red-500/25-lum`      |
| `outline`      | `outline-color`         | `outline-red-500/175-lum`    |
| `fill`         | `fill`                  | `fill-red-500/75-lum`        |
| `stroke`       | `stroke`                | `stroke-red-500/125-lum`     |
| `caret`        | `caret-color`           | `caret-red-500/150-lum`      |
| `accent`       | `accent-color`          | `accent-red-500/150-lum`     |
| `decoration`   | `text-decoration-color` | `decoration-red-500/150-lum` |

### Arbitrary CSS colors

The color can also be an arbitrary CSS value:

```html
<div class="bg-[#ff0000]/150-lum"></div>
<div class="bg-[var(--brand)]/50-lum"></div>
<div class="bg-[rgb(255_0_0)]/25-lum"></div>
```

Decimal luminance values are supported too:

```html
<div class="bg-red-500/25.5-lum"></div>
```

Normal Tailwind opacity utilities remain unchanged:

```html
<div class="bg-red-500/50"></div>
```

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
| `space` | `ColorSpace` | `oklab` | Color interpolation space used by `color-mix()`.                                                                                |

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
<div class="bg-red-500/0-lum">black</div>
<div class="bg-red-500/25-lum">darker red-500</div>
<div class="bg-red-500/50-lum">red-500</div>
<div class="bg-red-500/75-lum">lighter red-500</div>
<div class="bg-red-500/100-lum">white</div>
```

### `space`

```css
@plugin '@bemedev/tailwind-luminance' {
  space: oklch;
}
```

The selected space is used in the generated `color-mix()` declaration:

```css
color-mix(in oklch, #123456 50%, white)
```

Invalid option values, unknown option keys, and non-object options throw a clear
error during the build. Omitted options use their defaults.

<br/>

## API

Besides the default plugin, the package exports helpers and types for advanced use
cases:

| Export                   | Kind     | Description                                                              |
| ------------------------ | -------- | ------------------------------------------------------------------------ |
| `flattenColors`          | function | Flattens a Tailwind color theme object into `color-name` to value pairs. |
| `buildLuminanceColor`    | function | Builds the CSS color value for a base color and luminance value.         |
| `normalizeLuminance`     | function | Converts a scale value to the internal `0-200` luminance scale.          |
| `normalizeRange`         | function | Normalizes the configured range option.                                  |
| `normalizeSpace`         | function | Normalizes the configured color interpolation space option.              |
| `parseLuminanceModifier` | function | Extracts a luminance value from a `-lum` modifier.                       |
| `validateOptions`        | function | Validates runtime plugin options before they are used.                   |
| `COLOR_SPACES`           | constant | List of supported color interpolation spaces.                            |
| `isColorSpace`           | function | Checks whether a runtime value is a supported color space.               |
| `ColorSpace`             | type     | Supported CSS `color-mix()` interpolation spaces.                        |
| `LuminanceOptions`       | type     | Options accepted by the luminance plugin.                                |
| `LuminanceRange`         | type     | Supported luminance scales (`100` or `200`).                             |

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

On the optional `0-100` scale, values are multiplied by two before applying the table
above.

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
