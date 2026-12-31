const SWATCHES = [
  { value: '0', className: 'bg-brandL0' },
  { value: '50', className: 'bg-brandL50' },
  { value: '100', className: 'bg-brandL100' },
  { value: '150', className: 'bg-brandL150' },
  { value: '200', className: 'bg-brandL200' },
  { value: 'opacity', className: 'bg-brandL150/50' },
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
