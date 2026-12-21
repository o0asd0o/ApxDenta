import { Textarea } from '@repo/ui/components';
import { Check, Clock3 } from 'lucide-react';
import React from 'react';

import { cn } from '@/lib/utils';

import type { Decision } from './__types';

const reasons = [
  "Doesn't meet condition",
  'Patient disagrees',
  'Not enough time',
];

type Props = {
  service: Decision;
  decide: (changes: Partial<Decision>, timing?: 'blur') => void;
};

const DecisionControls: React.FC<Props> = ({ service, decide }) => {
  const reason = service.unapprovedReason;
  const other = reasons.includes(reason) ? '' : reason;

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {[true, false].map((approved) => (
          <button
            key={String(approved)}
            type="button"
            aria-pressed={service.approved === approved}
            onClick={() =>
              decide({ approved, unapprovedReason: approved ? '' : reason })
            }
            className={cn(
              'flex items-center justify-center gap-2 cursor-pointer rounded-md border px-3 py-2 font-semibold',
              service.approved !== approved
                ? 'text-gray-700 hover:bg-gray-50'
                : approved
                  ? 'border-primary bg-primary/10 text-primary-700'
                  : 'border-red-400 bg-red-50 text-red-700',
            )}
          >
            {approved ? <Check size={15} /> : <Clock3 size={15} />}
            {approved ? 'Approve' : 'Not now'}
          </button>
        ))}
      </div>
      {service.approved === false && (
        <fieldset className="min-w-0 space-y-2">
          <legend className="mb-2 font-semibold">Reason (optional)</legend>
          <div className="flex flex-wrap gap-1.5">
            {reasons.map((option) => (
              <button
                type="button"
                key={option}
                aria-pressed={reason === option}
                onClick={() =>
                  decide({ unapprovedReason: reason === option ? '' : option })
                }
                className="rounded-md border px-2 py-1.5 cursor-pointer text-xs text-slate-600 aria-pressed:border-primary aria-pressed:text-primary-700 aria-pressed:bg-primary/5"
              >
                {option}
              </button>
            ))}
          </div>
          <div className="block text-xs text-slate-600">
            <span className="flex justify-between">
              Other<span>{other.length}/200</span>
            </span>
            <Textarea
              className="mt-1"
              rows={2}
              aria-label="Other reason"
              maxLength={200}
              placeholder="Type a reason"
              value={other}
              onChange={(e) =>
                decide({ unapprovedReason: e.target.value }, 'blur')
              }
            />
          </div>
        </fieldset>
      )}
    </>
  );
};

export { DecisionControls };

export default DecisionControls;
