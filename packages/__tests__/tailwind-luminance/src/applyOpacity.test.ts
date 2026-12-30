import { applyOpacity } from '@bemedev/tailwind-luminance';

describe('#01 => applyOpacity', () => {
  test('#01 => applies an opacity percentage in oklab', () =>
    expect(applyOpacity('#123456', '50%')).toBe(
      'color-mix(in oklab, #123456 50%, transparent)',
    ));

  test('#02 => wraps an existing color-mix value', () =>
    expect(applyOpacity('color-mix(in srgb, #123456 50%, black)', '25%')).toBe(
      'color-mix(in oklab, color-mix(in srgb, #123456 50%, black) 25%, transparent)',
    ));
});
