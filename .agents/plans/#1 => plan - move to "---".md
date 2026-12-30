# Plan — move to `---` syntax

## 0. CSS variable case: `bg-(--brand)---45/50`

Assuming `/5` means `/50`, document both paths explicitly:

| Class                       | Behavior                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `bg-(--brand)---45/50`      | Invalid candidate: Tailwind rejects a suffix after `bg-(...)`, so the plugin is never called.                      |
| `bg-(--brand---45)/50`      | Normal Tailwind variable utility for a precomputed `--brand---45` variable. The plugin does not compute luminance. |
| `bg-[var(--brand)---45]/50` | Auto-computed luminance `45` on `var(--brand)` plus `50%` opacity.                                                 |

Instructions to document:

- If `--brand---45` is precomputed by the user, `bg-(--brand---45)/50` is valid; the
  user must define `--brand---45` (for example with a `color-mix()` value), and
  Tailwind handles the `/50` opacity normally.
- If the plugin must compute luminance on `var(--brand)`, use
  `bg-[var(--brand)---45]/50`. The parentheses shorthand cannot be used because
  `bg-(--brand)---45/50` is not parsed.
- `/5` means 5% opacity; both forms follow the same rule.

---

## 1. Locked-in design decisions

| Decision                 | Recommendation                                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Primary syntax           | `<utility>-<color>---<luminance>` with optional `/<opacity>`                                                      |
| Legacy syntax            | Keep `/45-lum` for backward compatibility; still incompatible with opacity                                        |
| Delimiter                | `---` only; do not also support `--` (avoids `----45` ambiguity)                                                  |
| Luminance decimals       | Support both `---25.5` and `---.5`                                                                                |
| Opacity normalization    | Percent strings kept; fractions `<= 1` multiplied by 100; bare numbers `> 1` treated as percent                   |
| Invalid opacity modifier | Return `{}` so the utility is not emitted                                                                         |
| Named base validation    | Required in `__BARE_VALUE__`; arbitrary fallback allowed except bases starting with `--`                          |
| Opacity mix space        | Use `oklab` to mirror Tailwind core; luminance continues using configured `space`                                 |
| CSS variable guidance    | `bg-(--brand---45)/50` only for precomputed variables; plugin-computed luminance uses `bg-[var(--brand)---45]/50` |

---

## 2. File-by-file implementation

### `packages/tailwind-luminance/src/luminance.ts`

Add shared patterns and helpers:

```ts
/** Matches `<color>---<luminance>` with integer, decimal, or leading-dot luminance. */
export const LUMINANCE_SUFFIX = /^(.+)---(\d+(?:\.\d+)?|\.\d+)$/;

/** Matches a bare finite number such as `25`, `25.5`, or `.5`. */
const NUMBER_PATTERN = /^(?:\d+(?:\.\d+)?|\.\d+)$/;

/** Matches the legacy `<luminance>-lum` modifier. */
const LUMINANCE_MODIFIER = /^(\d+(?:\.\d+)?|\.\d+)-lum$/;
```

Add suffix parsing:

```ts
export type LuminanceSuffix = { color: string; luminance: number };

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
```

Add opacity normalization:

```ts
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
```

Add internal/helper opacity application:

```ts
export function applyOpacity(color: string, opacity: string): string {
  return `color-mix(in oklab, ${color} ${opacity}, transparent)`;
}
```

Notes:

- Update `parseLuminanceModifier` to use the same number allowance if `/.5-lum`
  should be accepted.
- Keep `normalizeLuminance` and `buildLuminanceColor` unchanged;
  `Number('.5') === 0.5` and range handling already work.
- Add JSDoc to every new/changed export with examples and caveats.

### `packages/tailwind-luminance/src/index.ts`

Update `matchUtilities` registration:

1. Build the color map as today.
2. Add `__BARE_VALUE__` to `values`:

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

- lets Tailwind reach the handler for `bg-red-500---45`;
- rejects unknown named bases and typos such as `bg-red-500----45`;
- does not intercept real theme colors because exact `values` lookup happens first.

3. Handler flow:

```ts
[utility]: (value, { modifier }) => {
  const parsed = parseLuminanceSuffix(value);

  if (parsed) {
    const base =
      colors[parsed.color] ??
      (parsed.color.startsWith('--') ? null : parsed.color);

    if (!base) return {};

    const color = buildLuminanceColor(base, parsed.luminance, { range, space });
    if (!color) return {};

    if (modifier === null) return { [property]: color };

    const opacity = normalizeOpacityModifier(modifier);
    if (opacity === null) return {};

    return { [property]: applyOpacity(color, opacity) };
  }

  // Legacy `/45-lum`
  const legacy = parseLuminanceModifier(modifier);
  if (legacy === null) return {};

  const color = buildLuminanceColor(value, legacy, { range, space });
  return color ? { [property]: color } : {};
}
```

Key rules:

- Return `{}`, never `undefined`, from the handler when not applicable —
  `matchUtilities` expects a CSS object once invoked.
- Reject arbitrary bases starting with `--` in the arbitrary fallback to avoid
  hijacking `bg-[--brand---45]/50`.
- `bg-(--brand---45)/50` receives value `var(--brand---45)`, which ends with `)`, so
  `parseLuminanceSuffix` returns `null`; the plugin stays out and core handles the
  variable.
- `bg-[var(--brand)---45]/50` ends with `---45`, so the plugin computes it.
- Export `parseLuminanceSuffix`, `normalizeOpacityModifier`, and `applyOpacity` from
  `index.ts` if they are public helpers; otherwise keep `applyOpacity` internal.

### `packages/tailwind-luminance/src/types.ts`

- Add `LuminanceSuffix` type with JSDoc if exported.
- No changes needed to `LuminanceOptions` (`range` / `space` unchanged).

### `packages/tailwind-luminance/src/options.ts` and `color.ts`

No functional changes.

---

## 3. Tests

Add or update under `packages/__tests__/tailwind-luminance/src/`:

### `parseLuminanceSuffix.test.ts`

- Valid: `brand---45`, `red-500---25.5`, `red-500---.5`, `red-500---0`,
  `red-500---200`
- Arbitrary: `#dc2626---45`, `var(--brand)---45`, `rgb(255 0 0)---25`
- Invalid: `brand--45`, `brand----45`, `brand---.`, `brand---.5.5`, `brand---`,
  `brand---45%`, `brand---45-extra`, `null`, `''`

### `normalizeOpacityModifier.test.ts`

- `null` / `undefined` / `''` → `null`
- `'50'` → `'50%'`, `'37'` → `'37%'`, `'0'` → `'0%'`, `'1'` → `'100%'`
- `'0.5'`, `'.5'`, `'0.45'` → `'50%'`, `'50%'`, `'45%'`
- `'50%'`, `'50.0%'`, `'.5%'`, `'150%'` → normalized while keeping one `%`
- Invalid: `'foo'`, `'%'`, `'50%%'`, `'--50'`, `'50-lum'` → `null`
- Comment that `'2'` intentionally maps to `'2%'` and `'50'` to `'50%'` because named
  and arbitrary modifiers are indistinguishable through the plugin API.

### `parseLuminanceModifier.test.ts`

- Add `'.5-lum'` → `0.5` if leading-dot support is applied to legacy syntax too.

### `index.test.ts` integration

Add a suite for triple-hyphen behavior:

- `bg-brand---0/50`, `---50/50`, `---100/50`, `---150/50`, `---200/50`, `---25.5/50`,
  `---.5/50`
- Expected nested `color-mix(in oklab, <lumColor> <opacity>, transparent)`
- Opacity forms:
  - `bg-brand---45/50`
  - `bg-brand---45/[0.5]`, `/[.5]`, `/[50%]`, `/[150%]`, `/[0]`, `/[1]`, `/[2]`
  - invalid `bg-brand---45/[foo]` → not emitted
  - standard `bg-brand/50` and `text-brand/[0.5]` remain unaffected
- Arbitrary colors:
  - `bg-[#ff0000]---150/50`
  - `bg-[var(--brand)]---50/25`
  - `bg-[rgb(255_0_0)]---25/50`
  - `bg-[--brand---45]/50` → ignored by plugin
- CSS variable guidance:
  - `bg-(--brand---45)/50` resolves to normal `var(--brand---45)` opacity utility,
    not luminance
  - `bg-[var(--brand)---45]/50` resolves to plugin nested mix
- Invalid forms:
  - `bg-brand---201/50`, `bg-brand---101/50` with `range: 100`
  - `bg-brand----45/50`, `bg-brand---./50`, `bg-brand---.5.5/50`
  - `bg-unknown---45/50`
- Range and space:
  - `range: 100`: `bg-brand---25` → internal 50% mix; `bg-brand---.5` → internal 1%
    mix
  - `space: 'srgb'`: inner luminance mix uses `srgb`, outer opacity mix uses `oklab`
- All nine utilities using `---` syntax.
- If practical, add a theme color literally named `--color-special---45` and assert
  `bg-special---45` resolves to the theme color, not luminance.

### CSS scenarios

- Update `packages/__tests__/css/*/src/components/Swatches.tsx` to include `---`
  classes and at least one opacity case.
- Update expectations in all scenario folders: `default`, `range-100`,
  `range-100-space-oklch`, `space-display-p3`, `space-hsl`, `space-oklch`,
  `space-srgb`.
- Keep at least one legacy `/...-lum` CSS integration test for compatibility.

---

## 4. README changes

Update `packages/tailwind-luminance/README.md`:

1. **Intro** — primary syntax `bg-red-500---45/50`; legacy `/45-lum` still supported.
2. **Usage** — examples for all utilities:
   - `bg-red-500---0`, `---45`, `---100`, `---150`, `---200`
   - `bg-red-500---45/50`, `text-brand---150/50`
   - decimals `bg-red-500---25.5/50`, leading dot `bg-red-500---.5/50`
3. **Opacity section** — table:
   - `/50` → `50%`
   - `/[0.5]`, `/[.5]` → `50%`
   - `/[50%]` → `50%`
   - `/[2]` → `2%` (documented divergence from core's `200%`)
   - invalid modifier → utility not emitted
   - Explain the named-vs-arbitrary ambiguity and recommend `%` form for exact
     arbitrary percentages.
4. **Arbitrary colors**:
   - `bg-[#ff0000]---150/50`
   - `bg-[rgb(255_0_0)]---25/50`
   - `bg-[var(--brand)---45]/50`
   - Explicit box:
     - `bg-(--brand)---45/50` is invalid.
     - If `--brand---45` is precomputed, use `bg-(--brand---45)/50` (plugin does not
       compute it).
     - For plugin-computed luminance on a variable, use `bg-[var(--brand)---45]/50`.
5. **Caveats section**:
   - `---` is deliberate; `----45` and `--45` are not valid luminance syntax.
   - Named bases are validated; unknown bases are ignored.
   - Arbitrary `bg-[--name---45]` is rejected to avoid custom-property collisions.
   - Arbitrary hex values emit a raw core declaration before the plugin's valid
     declaration; plugin wins by cascade.
   - Dynamic values do not appear in IntelliSense suggestions.
   - Exact theme colors win over luminance parsing.
   - `.5` means `0.5`; on `range: 100` it becomes internal `1`.
   - Legacy `/45-lum` cannot combine with `/opacity`.
   - Opacity uses `oklab`; luminance uses configured `space`.
6. **API table** — add `parseLuminanceSuffix`, `normalizeOpacityModifier`, and
   `applyOpacity` if exported.
7. **How it works** — update tables with `---` examples and nested opacity
   `color-mix`.
8. **Legacy/migration section** — map `bg-red-500/45-lum` → `bg-red-500---45` and
   `bg-red-500---45/50`.

---

## 5. JSDoc checklist

- **`LUMINANCE_SUFFIX`** — pattern description, why `---` (preserves Tailwind `/`
  modifier), supported forms including `.5` and decimals, examples.
- **`parseLuminanceSuffix`** — `@param`, `@returns`, `@example`; note it does not
  validate range; note base is not trimmed/validated; list rejected malformed cases.
- **`normalizeOpacityModifier`** — `@param`, `@returns`, `@remarks` documenting:
  - percent form is preserved with exactly one `%`;
  - fractions `<= 1` multiplied by 100;
  - bare numbers `> 1` treated as percent;
  - named vs arbitrary ambiguity and divergences (`/0.5`, `/[2]`, `/[50]`);
  - returns `null` for invalid input so callers skip the utility.
- **`applyOpacity`** — document fixed `oklab` opacity mix and why it differs from
  configured luminance `space`.
- **`parseLuminanceModifier`** — mark legacy syntax; note it consumes Tailwind's
  modifier slot and cannot combine with `/opacity`; link to `parseLuminanceSuffix`.
- **Plugin/handler JSDoc in `index.ts`** — document:
  - primary `---` syntax and legacy support;
  - `__BARE_VALUE__` validation rules and why raw value is returned;
  - base resolution (theme map vs arbitrary; `--` rejection);
  - modifier/opacity normalization and invalid modifier behavior;
  - CSS variable guidance for `bg-(--brand---45)/50` vs `bg-[var(--brand)---45]/50`.

---

## 6. Validation and acceptance

- Run `vp check` and `vp test` per `AGENTS.md`.
- Verify 100% coverage on new helpers and branches.
- Confirm size-limit check still passes (`<10kb` configured in `package.json`).
- Confirm existing legacy tests and CSS scenarios still pass.
- Confirm `bg-(--brand)---45/50` guidance is documented exactly as in section 0.
