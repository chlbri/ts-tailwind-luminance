const SWATCHES = [
  { value: '0', className: 'bg-brandL0' },
  { value: '25', className: 'bg-brandL25' },
  { value: '50', className: 'bg-brandL50' },
  { value: '75', className: 'bg-brandL75' },
  { value: '100', className: 'bg-brandL100' },
  { value: 'opacity', className: 'bg-brandL75/50' },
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
