const SWATCHES = [
  { value: '0', className: 'bg-brand/0-lum' },
  { value: '25', className: 'bg-brand/25-lum' },
  { value: '50', className: 'bg-brand/50-lum' },
  { value: '75', className: 'bg-brand/75-lum' },
  { value: '100', className: 'bg-brand/100-lum' },
];

export function Swatches() {
  return (
    <ul>
      {SWATCHES.map(swatch => (
        <li
          key={swatch.value}
          data-testid={`swatch-${swatch.value}`}
          className={swatch.className}
        >
          {swatch.className}
        </li>
      ))}
    </ul>
  );
}
