## CHANGELOG

<details>
<summary>

## **[0.2.0] - 31/12/2026** => _01:25_

</summary>

- **Breaking:** replace the `---<luminance>` delimiter with a single uppercase
  `L<luminance>` (for example `bg-red-500L45/50`)
- Reject malformed bases such as `brandLL45`, the missing-base form `L45` and
  lowercase `l`
- Reject parenthesized arbitrary bases such as `bg-(--brand)L45/50` in addition to
  raw custom properties
- Update documentation, examples, tests and CSS scenarios to the `L` syntax
- Add a migration table for the legacy `---` syntax in README
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.1.0] - 30/12/2026** => _09:54_

</summary>

- Rename package to `@bemedev/tailwind-luminance`
- **Breaking:** replace the legacy modifier with the `---<luminance>` suffix syntax
- Add optional `/<opacity>` modifier with `oklab` `color-mix()` output
- Add `parseLuminanceSuffix`, `normalizeOpacityModifier` and `applyOpacity` helpers
- Add `LuminanceSuffix` type
- Add runtime validation for the `range` and `space` plugin options
- Add CSS integration test scenarios for ranges and color spaces
- Document the `---` syntax, opacity behavior, CSS variable guidance and caveats in
  README
- Refactor tests to use shared setup hooks
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<br/>
<br/>

<details>
<summary>

## **[0.0.1] - 30/12/2026** => _09:10_

</summary>

- Add Tailwind CSS v4 luminance plugin
- Add `---` luminance suffix support for color utilities
- Add `range` and `space` options with runtime validation
- Add full package test coverage
- Add README usage and options documentation
- <u>Test coverage **_100%_**</u>

</details>

<br/>

## Auteur

chlbri (bri_lvi@icloud.com)

[My github](https://github.com/chlbri?tab=repositories)

<br/>

## Liens

- [Documentation](https://github.com/chlbri/ts-tailwind-luminance)
