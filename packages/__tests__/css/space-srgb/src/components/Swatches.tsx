const SWATCHES = [
  { value: '0', className: 'bg-brand/0-lum' },
  { value: '50', className: 'bg-brand/50-lum' },
  { value: '100', className: 'bg-brand/100-lum' },
  { value: '150', className: 'bg-brand/150-lum' },
  { value: '200', className: 'bg-brand/200-lum' },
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
