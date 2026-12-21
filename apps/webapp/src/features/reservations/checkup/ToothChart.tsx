import React, { useState } from 'react';

import OdontogramChart from '@/components/odontogram/OdontogramChart';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import type { CheckupData, Draft } from './__types';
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
  const edits = draft.toothEdits ?? [];
  const services = draft.medicalServices;

  const savedByTooth = new Map(
    services.map((service) => [service.toothNumber, service]),
  );

  const treatedTeeth = new Set(
    data.toothHistory
      .filter((item) => item.status === 'DONE')
      .map((item) => item.toothNumber),
  );

  return (
    <>
      <OdontogramChart
        className={cn(
          'mx-auto',
          readOnly && 'max-w-[clamp(214px,28dvh,275px)]',
        )}
        readOnly={readOnly}
        selected={active ?? history}
        getMarker={(number) => {
          const saved = savedByTooth.get(number);

          if (saved)
            return saved.recommended ? 'recommended' : 'recent finding';

          if (!readOnly && treatedTeeth.has(number))
            return 'previously treated';
        }}
        wrapTooth={
          readOnly
            ? undefined
            : ({ number, x }, trigger) => {
                const saved = savedByTooth.get(number);
                const edit = edits.find((s) => s.toothNumber === number);

                const otherEdits = () =>
                  edits.filter((s) => s.toothNumber !== number);

                const editor = (
                  <ToothEditor
                    data={data}
                    tooth={number}
                    onDismiss={mobile ? undefined : () => setActive(undefined)}
                    existing={saved}
                    edit={edit}
                    onEdit={(item, timing) =>
                      update(
                        {
                          toothEdits: item
                            ? [...otherEdits(), item]
                            : otherEdits(),
                        },
                        timing,
                      )
                    }
                    onSave={(item) => {
                      const rest = services.filter(
                        (s) => s.toothNumber !== number,
                      );

                      update({
                        toothEdits: otherEdits(),
                        medicalServices: item ? [...rest, item] : rest,
                      });
                      setActive(undefined);
                    }}
                  />
                );

                return (
                  <ToothChartPopover
                    mobile={mobile}
                    number={number}
                    x={x}
                    open={active === number}
                    trigger={trigger}
                    editor={editor}
                    onOpenChange={(open) => {
                      if (open && treatedTeeth.has(number) && !saved && !edit)
                        setHistory(number);
                      else setActive(open ? number : undefined);
                    }}
                  />
                );
              }
        }
      />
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
