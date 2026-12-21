import { Check, Hourglass, StickyNote } from 'lucide-react';
import type React from 'react';

import { cn, formatDate } from '@/lib/utils';

import type { getCosmeticEntries, getMedicalEntries } from './serviceEntries';

type Props = {
  entries:
    | ReturnType<typeof getMedicalEntries>
    | ReturnType<typeof getCosmeticEntries>;
};

const ServiceTimeline: React.FC<Props> = ({ entries }) => {
  return (
    <ol className="sm:ml-2 sm:border-l-2 border-slate-200 space-y-4">
      {entries.map((item) => {
        const positive = item.status === 'DONE' || item.status === 'APPROVED';

        return (
          <li key={item.id} className="relative sm:pl-4 xl:pl-6">
            <span className="hidden sm:block absolute -left-[7px] top-6 size-3 rounded-full bg-slate-400 ring-2 ring-slate-50" />
            <div className="rounded-lg border bg-background p-4 xl:p-5 text-sm">
              <div className="flex items-start flex-wrap justify-between gap-3">
                <div className="font-semibold xl:hidden">
                  {formatDate(item.date)}
                </div>
                <div className="hidden xl:block text-center font-medium">
                  <div className="text-xs text-muted-foreground uppercase">
                    {item.date.toLocaleString('en-US', {
                      month: 'short',
                    })}
                  </div>
                  <div className="font-semibold text-lg">
                    {String(item.date.getDate()).padStart(2, '0')}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {item.date.getFullYear()}
                  </div>
                </div>
                <dl className="order-last basis-full xl:order-none xl:flex-1 grid grid-cols-2 sm:grid-cols-3 gap-4 [&_dt]:text-xs [&_dt]:uppercase [&_dt]:text-muted-foreground [&_dd]:font-medium [&_dd]:break-words">
                  <div>
                    <dt>Condition</dt>
                    <dd>{item.condition || 'Not recorded'}</dd>
                  </div>
                  <div>
                    <dt>Treatment</dt>
                    <dd>{item.treatment}</dd>
                  </div>
                  <div>
                    <dt>Dentist</dt>
                    <dd>{item.dentist || 'Not recorded'}</dd>
                  </div>
                </dl>
                <span
                  className={cn(
                    'inline-flex gap-1 items-center text-xs font-medium',
                    positive ? 'text-emerald-700' : 'text-amber-700',
                  )}
                >
                  {positive ? (
                    <Check className="size-4" />
                  ) : (
                    <Hourglass className="size-3.5" />
                  )}
                  {item.outcome?.done === false
                    ? 'Not Done'
                    : item.status === 'UNAPPROVED'
                      ? 'Not approved'
                      : item.status[0] + item.status.slice(1).toLowerCase()}
                </span>
              </div>
              {'area' in item && item.area && (
                <p className="mt-3">{item.area}</p>
              )}
              {'toothNumber' in item &&
                !item.tooth &&
                item.toothNumber !== null && (
                  <p className="mt-3">Tooth {item.toothNumber}</p>
                )}
              {(item.outcome?.reason || item.unapprovedReason) && (
                <p className="mt-3 border-l-2 border-primary pl-2 break-words">
                  Reason: {item.outcome?.reason || item.unapprovedReason}
                </p>
              )}
              {'note' in item && item.note && (
                <div className="mt-3 flex items-start gap-2 bg-slate-50 rounded p-3">
                  <StickyNote className="size-4 shrink-0 text-muted-foreground" />
                  <p className="whitespace-pre-wrap break-words min-w-0">
                    <span className="block text-xs text-muted-foreground mb-1">
                      Note
                    </span>
                    {item.note}
                  </p>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default ServiceTimeline;
