# @bemedev/tailwind-luminance

A Tailwind CSS v4 plugin to adjust the luminance of any color with the
`bg-red-500L45/50` syntax, where `L45` is the luminance and `/50` is an optional
opacity.

Set a color's luminance from `0` (totally black) to `200` (totally white), where
`100` is the original color. An optional `0-100` scale is also available where `50`
is the original color.

The delimiter is a single uppercase `L`. Lowercase `l` is not recognized, which
avoids collisions with color names such as `blue` or `emerald`.

> **Breaking change from `0.1.0`:** the `---` delimiter used in `0.1.0` was replaced
> by `L`. Classes such as `bg-red-500---45` are no longer supported; migrate them to
> `bg-red-500L45`.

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

Append `L<luminance>` to any supported color utility, with an optional `/<opacity>`
modifier:

```html
<div class="bg-red-500L0">black</div>
<div class="bg-red-500L45">darker red-500</div>
<div class="bg-red-500L100">red-500</div>
<div class="bg-red-500L150">lighter red-500</div>
<div class="bg-red-500L200">white</div>
<div class="bg-red-500L45/50">darker red-500 at 50% opacity</div>
<div class="text-brandL150/50">lighter brand text at 50% opacity</div>
```

### Supported utilities

| Utility prefix | CSS property            | Example                  |
| -------------- | ----------------------- | ------------------------ |
| `bg`           | `background-color`      | `bg-red-500L150`         |
| `text`         | `color`                 | `text-brandL50`          |
| `border`       | `border-color`          | `border-red-500L25`      |
| `outline`      | `outline-color`         | `outline-red-500L175`    |
| `fill`         | `fill`                  | `fill-red-500L75`        |
| `stroke`       | `stroke`                | `stroke-red-500L125`     |
| `caret`        | `caret-color`           | `caret-red-500L150`      |
| `accent`       | `accent-color`          | `accent-red-500L150`     |
| `decoration`   | `text-decoration-color` | `decoration-red-500L150` |

### Decimals

Decimal luminance values are supported, including leading-dot decimals:

```html
<div class="bg-red-500L25.5/50"></div>
<div class="bg-red-500L.5/50"></div>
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

The color can be an arbitrary CSS value. The `L<luminance>` suffix goes inside the
square brackets:

```html
<div class="bg-[#ff0000L150]/50"></div>
<div class="bg-[rgb(255_0_0)L25]/50"></div>
<div class="bg-[var(--brand)L45]/50"></div>
```

### CSS variable guidance

| Class                     | Behavior                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `bg-(--brand)L45/50`      | Invalid for luminance: the parenthesized shorthand (`(--brand)`) is not a valid CSS color and is rejected.       |
| `bg-(--brandL45)/50`      | Normal Tailwind variable utility for a precomputed `--brandL45` variable. The plugin does not compute luminance. |
| `bg-[var(--brand)L45]/50` | Auto-computed luminance `45` on `var(--brand)` plus `50%` opacity.                                               |

- If `--brandL45` is precomputed by you (for example with a `color-mix()` value),
  `bg-(--brandL45)/50` is valid. You must define `--brandL45`, and Tailwind handles
  the `/50` opacity normally.
- If the plugin must compute luminance on `var(--brand)`, use
  `bg-[var(--brand)L45]/50`. The parentheses shorthand cannot be used because
  `bg-(--brand)L45/50` is not a valid luminance form.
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
<div class="bg-red-500L0">black</div>
<div class="bg-red-500L25">darker red-500</div>
<div class="bg-red-500L50">red-500</div>
<div class="bg-red-500L75">lighter red-500</div>
<div class="bg-red-500L100">white</div>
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

- The delimiter is a single uppercase `L`; lowercase `l` is not recognized.
- `LL45`, `L45` (no base) and a base ending in `L` are not valid luminance syntax.
- The last `L<number>` in a value wins as the delimiter (for example `brandL4L5`
  parses as color `brandL4` with luminance `5`).
- Named bases are validated against theme colors. Unknown named bases such as
  `bg-unknownL45` are ignored.
- Arbitrary `bg-[--nameL45]` and parenthesized `bg-(--name)L45` are rejected by the
  plugin to avoid custom-property collisions. Use `bg-[var(--name)L45]` to compute
  luminance from a variable.
- Exact theme colors win over luminance parsing. A theme color literally named
  `specialL45` resolves as a normal theme color.
- Arbitrary hex values may emit a raw core declaration before the plugin's valid
  declaration; the plugin wins by cascade.
- Dynamic values do not appear in IntelliSense suggestions.
- `.5` means `0.5`; on `range: 100` it becomes an internal luminance of `1`.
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
| `parseLuminanceSuffix`     | function | Parses a `<color>L<luminance>` value suffix.                             |
| `normalizeOpacityModifier` | function | Normalizes an opacity modifier into a CSS percentage.                    |
| `applyOpacity`             | function | Applies an opacity percentage to a color with an `oklab` `color-mix()`.  |
| `validateOptions`          | function | Validates runtime plugin options before they are used.                   |
| `COLOR_SPACES`             | constant | List of supported color interpolation spaces.                            |
| `isColorSpace`             | function | Checks whether a runtime value is a supported color space.               |
| `ColorSpace`               | type     | Supported CSS `color-mix()` interpolation spaces.                        |
| `LuminanceOptions`         | type     | Options accepted by the luminance plugin.                                |
| `LuminanceRange`           | type     | Supported luminance scales (`100` or `200`).                             |
| `LuminanceSuffix`          | type     | Parsed `<color>L<luminance>` suffix result.                              |
| `LuminanceUtility`         | type     | Utility prefixes supported by the plugin.                                |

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

For example `bg-brandL150/50` emits:

```css
color-mix(in oklab, color-mix(in oklab, #123456 50%, white) 50%, transparent)
```

On the optional `0-100` scale, values are multiplied by two before applying the table
above.

<br/>

## Migration from `---`

**This is a breaking change from `0.1.0`.** The legacy triple-hyphen delimiter has
been replaced by a single uppercase `L`. No other part of the syntax changes:

| Before                   | After                  |
| ------------------------ | ---------------------- |
| `bg-red-500---45`        | `bg-red-500L45`        |
| `bg-red-500---45/50`     | `bg-red-500L45/50`     |
| `bg-[var(--brand)---45]` | `bg-[var(--brand)L45]` |
| `bg-(--brand---45)/50`   | `bg-(--brandL45)/50`   |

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
