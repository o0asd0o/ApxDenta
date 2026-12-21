import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@repo/ui/components';
import { useState } from 'react';
import { ToothEditor } from './ToothEditor';
import { ToothHistory } from './ToothHistory';
import { toothNames } from './__helpers';
import type { StepProps } from './__types';

// Offset from the midline, depth, crown rotation and width. Mirror each quadrant in FDI order.
const quadrant = [
  [14, 35, 7, 27],
  [41, 42, 21, 25],
  [65, 56, 41, 26],
  [83, 78, 60, 27],
  [95, 104, 74, 28],
  [102, 133, 82, 31],
  [105, 165, 87, 32],
  [105, 197, 90, 31],
];
const teeth = [1, 2, 4, 3].flatMap((q) =>
  quadrant.map(([offset, y, angle, width], i) => {
    const side = q === 1 || q === 4 ? -1 : 1;
    const lower = q > 2;
    const rotation = lower ? 180 - side * angle : side * angle;
    return {
      number: q * 10 + i + 1,
      index: i,
      width,
      rotation,
      x: 160 + side * offset,
      y: lower ? 430 - y : y,
    };
  }),
);

const crowns = [
  'M4 4 Q15 0 26 4 C30 8 24 21 20 25 Q15 30 10 25 C6 21 0 8 4 4Z',
  'M3 9 Q4 3 14 2 Q25 2 27 9 L24 21 Q21 27 15 28 Q8 27 6 21Z',
  'M3 10 Q3 1 14 3 Q25 0 27 10 C30 18 24 29 15 27 Q4 29 3 19Z',
  'M2 10 C1 4 8 0 15 3 C23 0 29 4 28 12 Q30 19 26 24 Q21 29 15 27 Q7 30 3 23 Q0 18 2 10Z',
];
const grooves = [
  'M6 7 Q15 4 24 7 M9 12 Q15 9 21 12',
  'M7 9 L15 6 L23 9 M9 17 L15 13 L21 17 M15 13 V22',
  'M7 11 Q15 16 23 11 M8 20 L15 14 L22 20',
  'M6 9 L12 14 L9 22 M12 14 L19 15 L24 9 M19 15 L22 22 M15 5 L15 14',
];

export function ToothChart({
  data,
  draft,
  update,
  readOnly = false,
}: StepProps & { readOnly?: boolean }) {
  const mobile = useIsMobile();
  const Root = mobile ? Dialog : Popover;
  const Trigger = mobile ? DialogTrigger : PopoverTrigger;
  const [history, setHistory] = useState<number>();
  const [active, setActive] = useState<number>();
  const services = draft.medicalServices;
  const edits = draft.toothEdits ?? [];
  return (
    <>
      <fieldset
        className={cn(
          'min-w-0 relative mx-auto aspect-[320/430] w-full',
          readOnly
            ? 'max-w-[clamp(214px,28dvh,275px)]'
            : 'max-w-[clamp(266px,32dvh,310px)]',
        )}
        aria-label="Permanent teeth"
      >
        {teeth.map(({ number, index, x, y, width, rotation }) => {
          const saved = services.find((s) => s.toothNumber === number);
          const edit = !readOnly
            ? edits.find((s) => s.toothNumber === number)
            : undefined;
          const otherEdits = () =>
            edits.filter((s) => s.toothNumber !== number);
          const previous =
            !readOnly &&
            data.toothHistory.some(
              (f) => f.toothNumber === number && f.status === 'DONE',
            );
          const shape = index < 2 ? 0 : index === 2 ? 1 : index < 5 ? 2 : 3;
          const editor = (
            <ToothEditor
              data={data}
              tooth={number}
              onDismiss={mobile ? undefined : () => setActive(undefined)}
              existing={saved}
              edit={edit}
              onEdit={(item, timing) =>
                update(
                  { toothEdits: item ? [...otherEdits(), item] : otherEdits() },
                  timing,
                )
              }
              onSave={(item) => {
                const rest = services.filter((s) => s.toothNumber !== number);
                update({
                  toothEdits: otherEdits(),
                  medicalServices: item ? [...rest, item] : rest,
                });
                setActive(undefined);
              }}
            />
          );
          const trigger = (
            <button
              type="button"
              key={number}
              disabled={readOnly}
              aria-label={`Tooth ${number}, ${toothNames[index]}${saved?.recommended ? ', recommended' : saved ? ', recent finding' : previous ? ', previously treated' : ''}`}
              className={cn(
                'group absolute cursor-pointer rounded-md text-slate-500 focus-visible:ring-2 hover:text-primary data-[state=open]:text-primary',
                saved && 'font-bold text-slate-800',
                readOnly && 'pointer-events-none',
              )}
              style={{
                left: `${x / 3.2}%`,
                top: `${y / 4.3}%`,
                width: `${width / 3.2}%`,
                transform: `translate(-50%,-50%) rotate(${rotation}deg)`,
              }}
            >
              <span
                className="absolute inset-x-0 -top-[16px] text-[11px] leading-3"
                style={{ transform: `rotate(${-rotation}deg)` }}
              >
                {number}
              </span>
              <svg
                viewBox="0 0 30 30"
                aria-hidden="true"
                className={cn(
                  'w-full stroke-slate-500 fill-white transition-colors group-hover:fill-sky-100 group-hover:stroke-sky-500 group-data-[state=open]:fill-sky-100 group-data-[state=open]:stroke-sky-500',
                  saved?.recommended
                    ? 'fill-yellow-200 stroke-yellow-600'
                    : saved
                      ? 'fill-red-100 stroke-red-600'
                      : previous && 'fill-primary-200 stroke-primary',
                )}
              >
                <path d={crowns[shape]} strokeWidth="1.15" />
                <path
                  d={grooves[shape]}
                  fill="none"
                  strokeLinecap="round"
                  opacity=".7"
                />
              </svg>
            </button>
          );
          if (readOnly) return trigger;
          return (
            <Root
              key={number}
              modal
              open={active === number}
              onOpenChange={(open) => {
                if (open && previous && !saved && !edit) setHistory(number);
                else setActive(open ? number : undefined);
              }}
            >
              <Trigger asChild>{trigger}</Trigger>
              {mobile ? (
                <DialogContent
                  className="max-h-[90dvh] max-w-[min(22rem,calc(100vw-2rem))] overflow-y-auto p-4 [&>button]:top-2"
                  aria-describedby={undefined}
                >
                  <DialogTitle className="sr-only">
                    Edit tooth {number}
                  </DialogTitle>
                  {editor}
                </DialogContent>
              ) : (
                <PopoverContent
                  side={x < 160 ? 'right' : 'left'}
                  collisionPadding={{
                    top: 18,
                    bottom: 110,
                    left: 14,
                    right: 14,
                  }}
                  className="w-60 max-h-[calc(100dvh-135px)] overflow-y-auto max-w-[calc(100vw-32px)] rounded-xl bg-white p-3 shadow-[0_6px_18px_rgb(15_23_42/0.15),0_0_0_100vmax_rgb(15_23_42/0.08)]"
                >
                  {editor}
                </PopoverContent>
              )}
            </Root>
          );
        })}
      </fieldset>
      {!readOnly && edits.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          Unfinished edits
          {edits.map(({ toothNumber }) => (
            <button
              key={toothNumber}
              type="button"
              className="text-primary underline"
              onClick={() => setActive(toothNumber)}
            >
              Tooth {toothNumber}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-xs max-sm:text-[11px] max-sm:gap-x-2 text-gray-600">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-red-500" />
          Recent findings
        </span>
        {!readOnly && (
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-primary" />
            Previously treated
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-yellow-400" />
          Recommended
        </span>
      </div>
      {history && (
        <ToothHistory
          data={data}
          tooth={history}
          onClose={() => setHistory(undefined)}
          onAdd={() => {
            setActive(history);
            setHistory(undefined);
          }}
        />
      )}
    </>
  );
}
