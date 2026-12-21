import { Button } from '@repo/ui/components';
import React from 'react';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';

import { toothNames } from './__helpers';
import type { CheckupData } from './__types';

type Props = {
  data: CheckupData;
  tooth: number;
  onAdd: () => void;
  onClose: () => void;
};

const ToothHistory: React.FC<Props> = ({ data, tooth, onAdd, onClose }) => {
  return (
    <DialogDrawer
      open
      title={`${toothNames[(tooth % 10) - 1]} · Tooth ${tooth}`}
      setOpen={(open) => {
        if (!open) onClose();
      }}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Back
          </Button>
          <Button className="flex-1" onClick={onAdd}>
            Add finding
          </Button>
        </>
      }
    >
      <h3 className="font-semibold">Treatment history</h3>
      <ol className="ml-2 border-l">
        {data.toothHistory
          .filter((item) => item.toothNumber === tooth)
          .map((item) => (
            <li key={item.id} className="relative pl-5 pb-5 space-y-2 text-sm">
              <span className="absolute -left-1.5 top-1 size-3 rounded-full bg-primary ring-4 ring-white" />
              <div className="flex items-center justify-between">
                <strong>
                  {item.startTime.toLocaleDateString('en-US', {
                    dateStyle: 'medium',
                  })}
                </strong>
                {item.status === 'DONE' ? (
                  <span className="text-green-700">Done</span>
                ) : (
                  <span className="text-amber-700">Pending</span>
                )}
              </div>
              <div className="space-y-2 rounded-xl border p-4 break-words">
                <p>
                  {
                    data.conditions.find((c) => c.id === item.toothConditionId)
                      ?.name
                  }
                </p>
                <p className="font-semibold">{item.name}</p>
                <p className="text-slate-600">
                  Dr. {item.firstName} {item.lastName}
                </p>
                {item.unapprovedReason && (
                  <p>Reason · {item.unapprovedReason}</p>
                )}
                {item.note && <p>Notes · {item.note}</p>}
              </div>
            </li>
          ))}
      </ol>
    </DialogDrawer>
  );
};

export { ToothHistory };

export default ToothHistory;
