import { cn } from '@/lib/utils';
import { useRef } from 'react';
import { adjacentTooth, chart, teeth } from './teeth';

const crowns = {
  incisor: ['M3 6Q3 1 16 1T29 6C29 15 22 31 16 31S3 15 3 6Z', 'M4 8Q16 2 28 8'],
  canine: [
    'M3 10Q4 5 16 2Q28 5 29 10C29 18 23 29 16 30C9 29 3 18 3 10Z',
    'M4 12Q8 7 16 6Q24 7 28 12',
  ],
  premolar: [
    'M5 11Q6 2 16 1Q26 2 27 11L26 22Q25 30 16 31Q7 30 6 22Z',
    'M7 16L11 15L16 17L21 15L25 16M16 17L15 20',
  ],
  molar: [
    'M3 14C3 6 9 1 16 1S29 6 29 14Q29 19 27 22C25 26 29 30 22 31Q16 29 10 31C3 30 7 26 5 22Q3 19 3 14Z',
    'M5 16L10 14L15 17L21 15L27 16M10 14L9 11M15 17L13 21M21 15L23 12',
  ],
};

type Props = {
  selected: number | null;
  recorded: Set<number>;
  onSelect: (number: number) => void;
};

export default function Odontogram({ selected, recorded, onSelect }: Props) {
  const buttons = useRef(new Map<number, HTMLButtonElement>());
  return (
    <div className="flex flex-col items-center gap-3 px-2 py-5">
      <h3 className="font-semibold">Odontogram</h3>
      <div
        className="relative w-full max-w-[315px]"
        style={{ aspectRatio: chart.width / chart.height }}
      >
        <div className="absolute top-1/2 inset-x-[30%] h-px bg-border" />
        <div className="absolute inset-y-[35%] left-1/2 w-px bg-border" />
        {teeth.map(({ number, name, x, y, angle, width, shape }) => {
          const active = selected === number;
          const hasRecord = recorded.has(number);
          const [outline, grooves] = crowns[shape];
          return (
            <button
              type="button"
              key={number}
              ref={(element) => {
                if (element) buttons.current.set(number, element);
                else buttons.current.delete(number);
              }}
              tabIndex={active || (selected === null && number === 11) ? 0 : -1}
              onKeyDown={(event) => {
                const next = adjacentTooth(number, event.key);
                if (!next) return;
                event.preventDefault();
                buttons.current.get(next)?.focus();
                onSelect(next);
              }}
              aria-label={`Tooth ${number}, ${name}, ${hasRecord ? 'recorded' : 'no records'}`}
              aria-pressed={active}
              title={`${number} · ${name}`}
              onClick={() => onSelect(number)}
              className={cn(
                'group pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-lg text-slate-400 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary hover:z-10 focus-visible:z-10',
                (active || hasRecord) && 'text-primary',
                active && 'z-10',
              )}
              style={{
                left: `${(x / chart.width) * 100}%`,
                top: `${(y / chart.height) * 100}%`,
                width: `${(width / chart.width) * 100}%`,
                transform: `rotate(${angle}deg)`,
              }}
            >
              <svg
                viewBox="0 0 32 32"
                aria-hidden="true"
                stroke="currentColor"
                strokeWidth={1.1}
                strokeLinejoin="round"
                strokeLinecap="round"
                className="size-full overflow-visible"
              >
                {active && (
                  <path
                    d={outline}
                    transform="translate(16 16) scale(1.16) translate(-16 -16)"
                    fill="none"
                    strokeDasharray="2 2"
                  />
                )}
                {/* Rotated button boxes overlap. Only the crown and its number accept clicks. */}
                <path
                  d={outline}
                  className={cn(
                    'pointer-events-auto fill-background group-hover:fill-primary/10',
                    hasRecord && 'fill-primary/20 group-hover:fill-primary/30',
                    active && 'fill-primary/35 group-hover:fill-primary/35',
                  )}
                />
                <path d={grooves} fill="none" />
              </svg>
              <span
                aria-hidden="true"
                style={{ transform: `rotate(${-angle}deg)` }}
                className={cn(
                  'pointer-events-auto absolute bottom-[130%] left-1/2 -translate-x-1/2 text-[11px] leading-4 tabular-nums text-slate-500 group-hover:text-primary',
                  active && 'font-bold text-foreground',
                )}
              >
                {number}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-primary/35 border border-primary outline-1 outline-dashed outline-offset-2 outline-primary" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-primary/20 border border-primary" />
          Has records
        </span>
      </div>
      <select
        aria-label="Select tooth"
        value={selected ?? ''}
        onChange={(event) => onSelect(Number(event.target.value))}
        className="min-h-11 w-full max-w-xs rounded-md border bg-background px-2 text-sm lg:hidden"
      >
        <option disabled value="">
          Select tooth
        </option>
        {teeth.map(({ number, name }) => (
          <option key={number} value={number}>
            {number} · {name}
            {recorded.has(number) ? ' •' : ''}
          </option>
        ))}
      </select>
    </div>
  );
}
