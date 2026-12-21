import React, { useState } from 'react';

import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { toothNames } from './__helpers';
import type { CheckupData, Draft } from './__types';
import { crowns, grooves, teeth } from './toothChartGeometry';
import { ToothChartLegend } from './ToothChartLegend';
import { ToothChartPopover } from './ToothChartPopover';
import { ToothEditor } from './ToothEditor';
import { ToothHistory } from './ToothHistory';

type Props = {
  data: CheckupData;
  draft: Draft;
  update: (changes: Partial<Draft>, timing?: 'blur') => void;
  readOnly?: boolean;
};

const ToothChart: React.FC<Props> = ({
  data,
  draft,
  update,
  readOnly = false,
}) => {
  const mobile = useIsMobile();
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

          const toothType = index < 2 ? 0 : index === 2 ? 1 : index < 5 ? 2 : 3;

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
                <path d={crowns[toothType]} strokeWidth="1.15" />
                <path
                  d={grooves[toothType]}
                  fill="none"
                  strokeLinecap="round"
                  opacity=".7"
                />
              </svg>
            </button>
          );

          if (readOnly) return trigger;

          return (
            <ToothChartPopover
              key={number}
              mobile={mobile}
              number={number}
              x={x}
              open={active === number}
              trigger={trigger}
              editor={editor}
              onOpenChange={(open) => {
                if (open && previous && !saved && !edit) setHistory(number);
                else setActive(open ? number : undefined);
              }}
            />
          );
        })}
      </fieldset>
      <ToothChartLegend
        edits={edits}
        readOnly={readOnly}
        onSelect={(toothNumber) => setActive(toothNumber)}
      />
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
};

export { ToothChart };

export default ToothChart;
