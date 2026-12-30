const SWATCHES = [
  { value: '0', className: 'bg-brand---0' },
  { value: '50', className: 'bg-brand---50' },
  { value: '100', className: 'bg-brand---100' },
  { value: '150', className: 'bg-brand---150' },
  { value: '200', className: 'bg-brand---200' },
  { value: 'opacity', className: 'bg-brand---150/50' },
  { value: 'legacy', className: 'bg-brand/150-lum' },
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
