# Plan — move to `L` syntax

## 0. CSS variable case: `bg-(--brand)L45/50`

The delimiter changes from `---` to a single uppercase `L`. Document both paths
explicitly:

| Class                     | Behavior                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `bg-(--brand)L45/50`      | Invalid for luminance: the parenthesized shorthand (`(--brand)`) is not a valid CSS color and is rejected.       |
| `bg-(--brandL45)/50`      | Normal Tailwind variable utility for a precomputed `--brandL45` variable. The plugin does not compute luminance. |
| `bg-[var(--brand)L45]/50` | Auto-computed luminance `45` on `var(--brand)` plus `50%` opacity.                                               |

Instructions to document:

- If `--brandL45` is precomputed by the user, `bg-(--brandL45)/50` is valid; the user
  must define `--brandL45` (for example with a `color-mix()` value), and Tailwind
  handles the `/50` opacity normally.
- If the plugin must compute luminance on `var(--brand)`, use
  `bg-[var(--brand)L45]/50`. The parentheses shorthand cannot be used because
  `bg-(--brand)L45/50` is not a valid luminance form.
- `/5` means 5% opacity; both valid forms follow the same rule.

---

## 1. Locked-in design decisions

| Decision                 | Recommendation                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Primary syntax           | `<utility>-<color>L<luminance>` with optional `/<opacity>`                                                         |
| Delimiter                | Uppercase `L` only; lowercase `l` is not recognized (avoids collisions with color names such as `blue`, `emerald`) |
| Legacy `---` syntax      | Removed (breaking change); migration table maps `---` to `L`                                                       |
| Luminance decimals       | Support both `L25.5` and `L.5`                                                                                     |
| Base rules               | Base must be non-empty and must not end with `L`, so `LL45` is rejected instead of being split as `L` + `L45`      |
| Last delimiter wins      | Greedy match means `brandL4L5` parses as color `brandL4`, luminance `5`; exact theme colors still win              |
| Opacity normalization    | Unchanged: percent strings kept; fractions `<= 1` multiplied by 100; bare numbers `> 1` treated as percent         |
| Invalid opacity modifier | Return `{}` so the utility is not emitted                                                                          |
| Named base validation    | Required in `__BARE_VALUE__`; arbitrary fallback allowed except bases starting with `--` or `(`                    |
| Opacity mix space        | Use `oklab` to mirror Tailwind core; luminance continues using configured `space`                                  |
| CSS variable guidance    | `bg-(--brandL45)/50` only for precomputed variables; plugin-computed luminance uses `bg-[var(--brand)L45]/50`      |

---

## 2. File-by-file implementation

### `packages/tailwind-luminance/src/luminance.ts`

Update the shared pattern:

```ts
/**
 * Matches `<color>L<luminance>` with integer, decimal, or leading-dot luminance.
 *
 * The delimiter is a single uppercase `L`. The base color must contain at least
 * one character and must not end with `L`, so malformed values such as
 * `brandLL45` are rejected instead of being split as `brandL` plus `L45`.
 * Lowercase `l` is not a delimiter.
 */
export const LUMINANCE_SUFFIX = /^(.*[^L])L(\d+(?:\.\d+)?|\.\d+)$/;
```

Keep `NUMBER_PATTERN`, `parseLuminanceSuffix`, `normalizeOpacityModifier`,
`applyOpacity`, `normalizeRange`, `normalizeSpace`, `normalizeLuminance`, and
`buildLuminanceColor` functionally unchanged. Only update JSDoc and examples to use
the `L` syntax.

Expected suffix parsing examples:

```ts
parseLuminanceSuffix('red-500L25.5'); // { color: 'red-500', luminance: 25.5 }
parseLuminanceSuffix('var(--brand)L.5'); // { color: 'var(--brand)', luminance: 0.5 }
parseLuminanceSuffix('red-500L45'); // { color: 'red-500', luminance: 45 }
```

Notes:

- `parseLuminanceSuffix` still does not validate range or trim/validate the base;
  range validation remains in `buildLuminanceColor`.
- Rejected malformed forms include `brandLL45`, `brandL`, `brandL.`, `brandL.5.5`,
  `brandL45%`, `brandL45-extra`, `brandl45` and `L45`.

### `packages/tailwind-luminance/src/index.ts`

Update `matchUtilities` registration:

1. Build the color map as today.
2. Add `__BARE_VALUE__` to `values` (logic unchanged, now driven by the `L` regex):

```ts
values: {
  ...colors,
  __BARE_VALUE__: (raw: { value: string }) => {
    const parsed = parseLuminanceSuffix(raw.value);
    if (!parsed || !Object.hasOwn(colors, parsed.color)) return undefined;
    return raw.value;
  },
},
```

This:

- lets Tailwind reach the handler for `bg-red-500L45`;
- rejects unknown named bases and typos such as `bg-red-500LL45`;
- does not intercept real theme colors because exact `values` lookup happens first (a
  theme color literally named `specialL45` resolves as a normal theme color).

3. Handler flow:

```ts
[utility]: (value, { modifier }) => {
  const parsed = parseLuminanceSuffix(value);

  if (parsed) {
    const base =
      colors[parsed.color] ??
      (parsed.color.startsWith('--') || parsed.color.startsWith('(')
        ? null
        : parsed.color);

    if (!base) return {};

    const color = buildLuminanceColor(base, parsed.luminance, { range, space });
    if (!color) return {};

    if (modifier === null) return { [property]: color };

    const opacity = normalizeOpacityModifier(modifier);
    if (opacity === null) return {};

    return { [property]: applyOpacity(color, opacity) };
  }

  return {};
},
```

Key rules:

- Return `{}`, never `undefined`, from the handler when not applicable.
- Reject arbitrary bases starting with `--` (avoids hijacking `bg-[--brandL45]/50`)
  and starting with `(` (guards a parenthesized shorthand such as `bg-(--brand)L45`
  reaching the handler).
- `bg-(--brandL45)/50` receives value `var(--brandL45)`, which ends with `)`, so
  `parseLuminanceSuffix` returns `null`; core handles the variable.
- `bg-[var(--brand)L45]/50` ends with `L45`, so the plugin computes it.
- Exact theme colors win because `matchUtilities` resolves exact `values` before
  `__BARE_VALUE__` and the handler.

Update JSDoc in `index.ts` to describe the `L` syntax and the `(` / `--` rejection
rules.

### `packages/tailwind-luminance/src/types.ts`

Update JSDoc wording from `---` to `L` for `LuminanceSuffix`. No structural changes
to `LuminanceOptions`, `LuminanceRange`, or `ColorSpace`.

### `packages/tailwind-luminance/src/options.ts` and `color.ts`

No functional changes.

### `packages/tailwind-luminance/package.json`

Update the `description` from `---` wording to `L`, e.g. "`bg-red-500L150/50`".

---

## 3. Tests

Add or update under `packages/__tests__/tailwind-luminance/src/`:

### `parseLuminanceSuffix.test.ts`

- Valid: `brandL45`, `red-500L25.5`, `red-500L.5`, `red-500L0`, `red-500L200`
- Arbitrary: `#dc2626L45`, `var(--brand)L45`, `rgb(255 0 0)L25`,
  `var(--brandLight)L45`
- Custom property base for later rejection: `--brandL45`
- Invalid: `brandLL45`, `brandl45`, `L45`, `brandL`, `brandL.`, `brandL.5.5`,
  `brandL45%`, `brandL45-extra`, `brandL-45`, `null`, `''`
- Overflow: `brandL` followed by 400 nines → `null`
- Edge: `brandL4L5` → `{ color: 'brandL4', luminance: 5 }` (last delimiter wins)

### `parseLuminanceModifier.test.ts`

No longer applicable (legacy `-lum` was already removed); delete or keep as-is per
existing state.

### `normalizeOpacityModifier.test.ts`

Unchanged; verify still passes with `L` syntax integration.

### `index.test.ts` integration

Update every existing class to `L` and add an `L`-specific suite:

- `bg-brandL0`, `L50`, `L100`, `L150`, `L200`, `L25.5`, `L.5` for default scale
- Nested `color-mix(in oklab, <lumColor> <opacity>, transparent)` for
  `bg-brandL45/50`, `bg-brandL0/50` etc.
- Opacity forms:
  - `bg-brandL45/50`
  - `bg-brandL45/[0.5]`, `/[.5]`, `/[50%]`, `/[150%]`, `/[0]`, `/[1]`, `/[2]`
  - invalid `bg-brandL45/[foo]` → not emitted
  - standard `bg-brand/50` and `text-brand/[0.5]` remain unaffected
- Arbitrary colors:
  - `bg-[#ff0000L150]/50`
  - `bg-[var(--brand)L50]/25`
  - `bg-[rgb(255_0_0)L25]/50`
  - `bg-[--brandL45]/50` → ignored by plugin
- CSS variable guidance:
  - `bg-(--brandL45)/50` resolves to normal `var(--brandL45)` opacity utility, not
    luminance
  - `bg-(--brand)L45/50` → not emitted
  - `bg-[var(--brand)L45]/50` → plugin nested mix
- Invalid forms:
  - `bg-brandL201/50`, `bg-brandL101/50` with `range: 100`
  - `bg-brandLL45/50`, `bg-brandL./50`, `bg-brandL.5.5/50`, `bg-brandl45/50`
  - `bg-unknownL45/50`
- Range and space:
  - `range: 100`: `bg-brandL25` → internal 50% mix; `bg-brandL.5` → internal 1% mix
  - `space: 'srgb'`: inner luminance mix uses `srgb`, outer opacity mix uses `oklab`
- All nine utilities using `L` syntax.
- Add a theme color literally named `specialL45` and assert `bg-specialL45` resolves
  to the theme color, not luminance.
- Tailwind scanner finds `bg-brandL150/50`.

### CSS scenarios

- Update `packages/__tests__/css/*/src/components/Swatches.tsx` to include `L`
  classes and at least one opacity case.
- Update expectations in all scenario folders: `default`, `range-100`,
  `range-100-space-oklch`, `space-display-p3`, `space-hsl`, `space-oklch`,
  `space-srgb`.
- Update `index.test.tsx` assertions (swatch class and declaration expectations) in
  every scenario.
- Add a negative assertion that a legacy/ambiguous `bg-brandLL45` is not emitted.

---

## 4. README changes

Update `packages/tailwind-luminance/README.md`:

1. **Intro** — primary syntax `bg-red-500L45/50`; luminance documented with `L`.
2. **Usage** — examples for all utilities:
   - `bg-red-500L0`, `L45`, `L100`, `L150`, `L200`
   - `bg-red-500L45/50`, `text-brandL150/50`
   - decimals `bg-red-500L25.5/50`, leading dot `bg-red-500L.5/50`
3. **Opacity section** — table unchanged from `---` plan (`/50`, `/[0.5]`, `/[.5]`,
   `/[50%]`, `/[2]` → `2%`, invalid modifier omitted), with the `L` examples.
4. **Arbitrary colors**:
   - `bg-[#ff0000L150]/50`
   - `bg-[rgb(255_0_0)L25]/50`
   - `bg-[var(--brand)L45]/50`
   - Explicit box:
     - `bg-(--brand)L45/50` is invalid for luminance.
     - If `--brandL45` is precomputed, use `bg-(--brandL45)/50` (plugin does not
       compute it).
     - For plugin-computed luminance on a variable, use `bg-[var(--brand)L45]/50`.
5. **Caveats section**:
   - Delimiter is a single uppercase `L`; lowercase `l` is not recognized.
   - `LL45`, `L45` (no base) and a base ending in `L` are not valid luminance syntax.
   - The last `L<number>` in a value wins as the delimiter.
   - Named bases are validated; unknown bases are ignored.
   - Arbitrary `bg-[--nameL45]` and parenthesized `bg-(--name)L45` are rejected.
   - Exact theme colors win over luminance parsing (e.g. a color named `specialL45`).
   - Arbitrary hex values may emit a raw core declaration before the plugin's valid
     declaration; plugin wins by cascade.
   - Dynamic values do not appear in IntelliSense suggestions.
   - `.5` means `0.5`; on `range: 100` it becomes internal `1`.
   - Opacity uses `oklab`; luminance uses configured `space`.
6. **API table** — keep helper names; update descriptions from `---` to `L`.
7. **How it works** — update tables with `L` examples and nested opacity `color-mix`.
8. **Migration section** — map `bg-red-500---45` → `bg-red-500L45` and
   `bg-red-500---45/50` → `bg-red-500L45/50`.

---

## 5. JSDoc checklist

- **`LUMINANCE_SUFFIX`** — pattern description, why uppercase `L`, why base must not
  end with `L`, supported forms including `.5` and decimals, examples.
- **`parseLuminanceSuffix`** — `@param`, `@returns`, `@example`; note it does not
  validate range; note base is not trimmed/validated; list rejected malformed cases
  including `LL45` and lowercase `l`.
- **`normalizeOpacityModifier`** — keep existing `@remarks` (percent form, `<= 1`
  fraction, `> 1` percent, named vs arbitrary ambiguity, `null` on invalid).
- **`applyOpacity`** — document fixed `oklab` opacity mix and why it differs from
  configured luminance `space`.
- **Plugin/handler JSDoc in `index.ts`** — document:
  - primary `L` syntax;
  - `__BARE_VALUE__` validation rules and why raw value is returned;
  - base resolution (theme map vs arbitrary; `--` and `(` rejection);
  - modifier/opacity normalization and invalid modifier behavior;
  - CSS variable guidance for `bg-(--brandL45)/50` vs `bg-[var(--brand)L45]/50`.

---

## 6. Validation and acceptance

- Run `vp check` and `vp test` per `AGENTS.md`.
- Verify 100% coverage on new helpers and branches.
- Confirm size-limit check still passes (`<10kb` configured in `package.json`).
- Confirm every `---` example in tests, README, package.json and CSS scenarios is
  migrated to `L`.
- Confirm `bg-(--brand)L45/50` guidance is documented exactly as in section 0.
