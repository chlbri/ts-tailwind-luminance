import { cn } from 'cn';

const SWATCHES = [
  { value: '0', className: 'bg-brand---0' },
  { value: '50', className: 'bg-brand---50' },
  { value: '100', className: 'bg-brand---100' },
  { value: '150', className: 'bg-brand---150' },
  { value: '200', className: 'bg-brand---200' },
  { value: 'opacity', className: 'bg-brand---150/50' },
];

export function Swatches() {
  return (
    <ul className='flex flex-col space-y-1'>
      {SWATCHES.map((swatch, index) => {
        return (
          <li
            key={swatch.value}
            data-testid={`swatch-${swatch.value}`}
            className={cn(swatch.className, index < 3 && 'text-white')}
          >
            {swatch.className}
          </li>
        );
      })}
    </ul>
  );
}
