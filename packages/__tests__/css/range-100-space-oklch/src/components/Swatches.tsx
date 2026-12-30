const SWATCHES = [
  { value: '0', className: 'bg-brand---0' },
  { value: '25', className: 'bg-brand---25' },
  { value: '50', className: 'bg-brand---50' },
  { value: '75', className: 'bg-brand---75' },
  { value: '100', className: 'bg-brand---100' },
  { value: 'opacity', className: 'bg-brand---75/50' },
  { value: 'legacy', className: 'bg-brand/75-lum' },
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
