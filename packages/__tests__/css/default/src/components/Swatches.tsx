import { cn } from 'cn';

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
    <ul className='flex flex-col space-y-1'>
      {SWATCHES.map((swatch, index) => {
        return (
          <li
            key={swatch.value}
            data-testid={`swatch-${swatch.value}`}
            className={cn(
              'p-2 rounded-xl',
              swatch.className,
              index < 3 && 'text-white border-yellow-500L137 border-4',
            )}
          >
            {swatch.className}
          </li>
        );
      })}
    </ul>
  );
}
