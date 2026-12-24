import { ChevronDown, Download, Printer } from 'lucide-react';
import type React from 'react';
import { useId, useState } from 'react';
import { toast } from 'sonner';

import { useTRPCClient } from '@/lib/trpc';
import { cn, getInitials } from '@/lib/utils';

import { money } from '../accounts/__helpers';
import { fee, grid, shortId } from './__helpers';
import type { Sale } from './__types';
import { documentFor } from './document';

type Props = { row: Sale; open: (id: number) => void; canUpdate: boolean };

const SaleRow: React.FC<Props> = ({ row, open, canUpdate }) => {
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const id = useId();
  const client = useTRPCClient();

  const output = async (billId: number, action: 'print' | 'download') => {
    const key = `${billId}:${action}`;
    setBusy(key);

    try {
      await documentFor(
        (await client.billing.getBill.query({ billId })).data,
        action,
      );
    } catch {
      toast.error(
        action === 'download'
          ? 'Unable to download the PDF. Please try again.'
          : 'Could not load bill.',
      );
    } finally {
      setBusy((current) => (current === key ? null : current));
    }
  };

  const full = row.paid === row.count;

  const bookingOnly = row.bills.every(
    (bill) => bill.billType === 'RESERVATION_FEE',
  );

  return (
    <div className={cn('border-b border-slate-100', expanded && 'bg-slate-50')}>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
        className={cn(
          grid,
          'group w-full cursor-pointer py-3 text-left text-sm hover:bg-slate-50 max-lg:grid-cols-[minmax(0,1fr)_auto_1.5rem] max-lg:gap-y-1',
        )}
      >
        <span className="font-medium max-lg:row-start-2 max-lg:text-xs max-lg:text-slate-500">
          {shortId(row.reservationId)}
        </span>
        <span className="flex min-w-0 items-center gap-2 font-medium text-primary max-lg:row-start-1">
          {row.avatar ? (
            <img
              src={row.avatar}
              alt=""
              className="size-7 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-indigo-50 text-xs">
              {getInitials(row.patient)}
            </span>
          )}
          <span className="wrap-anywhere">{row.patient}</span>
        </span>
        <span className="tabular-nums max-lg:col-start-2 max-lg:row-start-3 max-lg:text-right max-lg:text-xs">
          {row.paid}/{row.count}
          <span className="lg:hidden"> paid</span>
        </span>
        <span className="max-lg:col-start-1 max-lg:row-start-3 max-lg:text-xs max-lg:text-slate-500">
          {row.date.toLocaleDateString('en-GB')}
        </span>
        <span className="font-semibold tabular-nums max-lg:col-start-2 max-lg:row-start-1 max-lg:text-right">
          {money(row.amount, true)}
        </span>
        <span
          className={cn(
            'w-fit rounded-full px-2 py-1 text-[11px] font-semibold uppercase max-lg:col-start-2 max-lg:row-start-2 max-lg:justify-self-end',
            full
              ? 'bg-emerald-50 text-emerald-700'
              : row.paid
                ? 'bg-amber-50 text-amber-800'
                : 'bg-rose-50 text-rose-700',
          )}
        >
          {full
            ? bookingOnly
              ? 'Booking fee paid'
              : 'Fully paid'
            : row.paid
              ? 'Partially paid'
              : 'Unpaid'}
        </span>
        <span className="grid size-6 place-items-center rounded-full border bg-white text-slate-500 max-lg:col-start-3 max-lg:row-span-3 max-lg:row-start-1">
          <ChevronDown className="size-4 -rotate-90 group-aria-expanded:rotate-0 motion-safe:transition-transform" />
        </span>
      </button>
      <div id={id} hidden={!expanded}>
        {row.bills.map((bill) => (
          <div
            key={bill.id}
            className="flex flex-wrap items-center gap-2 border-t border-slate-200 px-3 py-2 text-sm lg:pl-[14%]"
          >
            <button
              type="button"
              onClick={() => open(bill.id)}
              className="flex flex-1 cursor-pointer flex-wrap items-center gap-2 text-left hover:text-primary max-sm:basis-full"
            >
              <span className="flex-1 whitespace-nowrap">
                Bill <b>#{bill.id}</b>
              </span>
              <span className="flex-1 whitespace-nowrap">
                {fee[bill.billType]}
              </span>
              <span className="font-medium sm:flex-1">
                {money(bill.amount, true)}
              </span>
            </button>
            <span
              className={cn(
                'text-xs font-semibold max-sm:mr-auto',
                bill.status === 'PAID' ? 'text-emerald-700' : 'text-rose-700',
              )}
            >
              {bill.status === 'PAID' ? 'Paid' : 'Unpaid'}
            </span>
            <button
              type="button"
              className={cn(
                'mr-auto cursor-pointer rounded-md px-3 py-2 text-xs font-medium sm:mr-3',
                bill.status === 'UNPAID' && canUpdate
                  ? 'bg-primary text-white'
                  : 'border bg-white text-primary',
              )}
              onClick={() => open(bill.id)}
            >
              {bill.status === 'PAID'
                ? 'View receipt'
                : canUpdate
                  ? 'Set payment'
                  : 'View bill'}
            </button>
            {(['download', 'print'] as const).map((action) => {
              const Icon = action === 'print' ? Printer : Download;

              return (
                <button
                  key={action}
                  type="button"
                  disabled={busy === `${bill.id}:${action}`}
                  title={action === 'download' ? 'Download PDF' : 'Print'}
                  className="grid size-9 cursor-pointer place-items-center rounded-md text-slate-500 hover:bg-white hover:text-primary disabled:opacity-50"
                  aria-label={action + ' bill ' + bill.id}
                  onClick={() => output(bill.id, action)}
                >
                  <Icon size={17} />
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SaleRow;
