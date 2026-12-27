import { cn } from '@repo/ui/lib/utils';
import type React from 'react';
import { Fragment, useRef } from 'react';

import { adjacentTooth, chart, teeth } from './odontogram-teeth';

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

const markers = {
  recorded: ['text-primary', 'fill-primary/20 group-hover:fill-primary/30'],
  'previously treated': [
    'text-primary',
    'fill-primary/20 group-hover:fill-primary/30',
  ],
  'recent finding': ['text-red-600', 'fill-red-100 group-hover:fill-red-200'],
  recommended: [
    'text-yellow-600',
    'fill-yellow-200 group-hover:fill-yellow-300',
  ],
};

type Props = {
  selected?: number | null;
  getMarker: (number: number) => keyof typeof markers | undefined;
  unmarkedLabel?: string;
  onSelect?: (number: number) => void;
  wrapTooth?: (
    tooth: (typeof teeth)[number],
    button: React.ReactElement,
  ) => React.ReactNode;
  readOnly?: boolean;
  className?: string;
};

const OdontogramChart: React.FC<Props> = ({
  selected = null,
  getMarker,
  unmarkedLabel,
  onSelect,
  wrapTooth,
  readOnly,
  className,
}) => {
  const buttons = useRef(new Map<number, HTMLButtonElement>());

  return (
    <div
      role="group"
      aria-label="Permanent teeth"
      className={cn('relative w-full max-w-[315px]', className)}
      style={{ aspectRatio: chart.width / chart.height }}
    >
      <div className="absolute top-1/2 inset-x-[30%] h-px bg-border" />
      <div className="absolute inset-y-[35%] left-1/2 w-px bg-border" />
      {teeth.map((tooth) => {
        const { number, name, x, y, angle, width, toothType } = tooth;
        const active = selected === number;
        const marker = getMarker(number);
        const label = marker ?? unmarkedLabel;
        const [color, fill] = marker ? markers[marker] : [];
        const [outline, grooves] = crowns[toothType];

        const button = (
          <button
            type="button"
            disabled={readOnly}
            ref={(element) => {
              if (element) buttons.current.set(number, element);
              else buttons.current.delete(number);
            }}
            tabIndex={
              onSelect ? (number === (selected ?? 11) ? 0 : -1) : undefined
            }
            onKeyDown={(event) => {
              if (!onSelect) return;
              const next = adjacentTooth(number, event.key);

              if (!next) return;
              event.preventDefault();
              buttons.current.get(next)?.focus();
              onSelect(next);
            }}
            aria-label={`Tooth ${number}, ${name}${label ? `, ${label}` : ''}`}
            aria-pressed={onSelect ? active : undefined}
            title={`${number} · ${name}`}
            onClick={onSelect && (() => onSelect(number))}
            className={cn(
              'group pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-lg text-slate-400 enabled:hover:z-10 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-primary',
              !marker && 'enabled:hover:text-primary',
              active && 'z-10 text-primary',
              color,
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
              <path
                d={outline}
                className={cn(
                  'fill-background group-enabled:pointer-events-auto group-enabled:cursor-pointer group-hover:fill-primary/10',
                  fill,
                  active &&
                    (!marker || marker === 'recorded') &&
                    'fill-primary/35 group-hover:fill-primary/35',
                )}
              />
              <path d={grooves} fill="none" />
            </svg>
            <span
              aria-hidden="true"
              style={{ transform: `rotate(${-angle}deg)` }}
              className={cn(
                'absolute bottom-[130%] left-1/2 -translate-x-1/2 text-[11px] leading-4 tabular-nums text-slate-500 group-enabled:pointer-events-auto group-enabled:cursor-pointer group-enabled:group-hover:text-primary',
                active && 'font-bold text-foreground',
              )}
            >
              {number}
            </span>
          </button>
        );

        return (
          <Fragment key={number}>
            {wrapTooth ? wrapTooth(tooth, button) : button}
          </Fragment>
        );
      })}
    </div>
  );
};

export { OdontogramChart, type Props as OdontogramChartProps };
