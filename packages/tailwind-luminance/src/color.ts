/**
 * Flattens a Tailwind color theme object into `color-name` to value pairs.
 *
 * Nested color objects use `-` as separator. Keys starting with `__` and
 * non-string/non-number leaf values are ignored.
 *
 * @param colors - Raw Tailwind color theme value, usually from
 *   `theme('colors')`.
 * @param prefix - Optional prefix added to each resulting color name.
 * @param result - Result object to mutate and return.
 * @returns A flat record mapping color names to CSS color values.
 *
 * @see {@linkcode flattenColors}
 */
export function flattenColors(
  colors: unknown,
  prefix = '',
  result: Record<string, string> = {},
): Record<string, string> {
  if (!colors || typeof colors !== 'object' || Array.isArray(colors)) {
    return result;
  }

  for (const [key, value] of Object.entries(colors as Record<string, unknown>)) {
    if (key.startsWith('__')) continue;

    const name = prefix ? `${prefix}-${key}` : key;

    if (typeof value === 'string') {
      result[name] = value;
    } else if (typeof value === 'number') {
      result[name] = `${value}`;
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      flattenColors(value, name, result);
    }
  }

  return result;
}
