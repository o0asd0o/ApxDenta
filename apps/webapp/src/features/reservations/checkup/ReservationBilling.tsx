import { Button } from '@repo/ui/components';
import { BellRing, Plus } from 'lucide-react';
import React, { useState } from 'react';

import { money } from '@/features/accounts/__helpers';
import { bothIssued, fee } from '@/features/sales/__helpers';
import BillDrawer from '@/features/sales/BillDrawer';
import IssueBill from '@/features/sales/IssueBill';
import { cn } from '@/lib/utils';

import {
  billingLabels,
  billingState,
} from '../components/reservationVisualHelpers';
import type { Reservation } from '../components/types';
import type { CheckupData } from './__types';

type Props = { reservation: Reservation; data: CheckupData };

const ReservationBilling: React.FC<Props> = ({ reservation, data }) => {
  const [panel, setPanel] = useState<'issue' | number>();
  const close = () => setPanel(undefined);
  const { bills, billingAccess, reservation: patient } = data;

  if (!billingAccess) return null;

  const state = billingState(
    bills.some((b) => b.status === 'PAID'),
    bills.some((b) => b.status === 'UNPAID'),
  );

  const issuedTypes = bills.map((b) => b.billType);

  const bookingOnly =
    issuedTypes.length > 0 && !issuedTypes.includes('TREATMENT_FEE');

  const issueLabel = bookingOnly
    ? 'Issue treatment bill'
    : bills.length
      ? 'Issue booking fee'
      : 'Issue bill';

  const balance = bills.reduce(
    (total, bill) =>
      bill.status === 'UNPAID' && bill.amount !== null
        ? total + Math.round(bill.amount * 100)
        : total,
    0,
  );

  const canIssue =
    billingAccess?.canCreate &&
    patient.status !== 'CANCELLED' &&
    patient.status !== 'NO_SHOW' &&
    !bothIssued(issuedTypes);

  return (
    <section
      className="space-y-3 border-y px-4 py-3 sm:px-6 sm:py-4"
      aria-label="Payment"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold">Payment</h3>
        <span
          className={cn(
            'text-xs font-medium',
            {
              unbilled: 'text-slate-600',
              unpaid: 'text-rose-700',
              partial: 'text-amber-800',
              paid: 'text-emerald-700',
            }[state],
          )}
        >
          {state === 'unbilled'
            ? 'No bill issued'
            : bookingOnly && state === 'paid'
              ? 'Booking fee paid'
              : billingLabels[state]}
        </span>
        {canIssue && (
          <Button
            className="ml-auto gap-1.5"
            variant={bills.length ? 'outline' : 'primary'}
            onClick={() => setPanel('issue')}
          >
            <Plus size={16} />
            {issueLabel}
          </Button>
        )}
      </div>
      {billingAccess && bills.length > 0 && (
        <p className="flex flex-wrap justify-between gap-1 text-sm">
          Balance due{' '}
          <strong className="tabular-nums">{money(balance / 100, true)}</strong>
        </p>
      )}
      {bills.map((bill) => (
        <div
          key={bill.id}
          className="flex flex-wrap items-center gap-2 border-t pt-3"
        >
          <div className="mr-auto">
            <div className="flex flex-wrap gap-x-2 font-medium">
              <span>Bill #{bill.id}</span>
              {billingAccess && bill.amount !== null && (
                <span className="tabular-nums">{money(bill.amount, true)}</span>
              )}
            </div>
            <p className="text-xs text-slate-600">
              {fee[bill.billType]} ·{' '}
              {bill.status === 'PAID' ? 'Paid' : 'Unpaid'}
            </p>
          </div>
          {bill.status === 'UNPAID' && patient.email && (
            <a
              className="inline-flex items-center gap-2 rounded-md border p-2 text-xs hover:bg-slate-50"
              aria-label="Send Reminder"
              title="Open a draft in your email app"
              href={`mailto:${encodeURIComponent(patient.email)}?subject=${encodeURIComponent(`Payment reminder for bill #${bill.id}`)}`}
            >
              <BellRing className="size-4 text-amber-600" />{' '}
              <span className="max-sm:hidden">Send Reminder</span>
            </a>
          )}
          {billingAccess && (
            <Button
              variant={
                bill.status === 'UNPAID' && billingAccess.canUpdate
                  ? 'primary'
                  : 'outline'
              }
              onClick={() => setPanel(bill.id)}
            >
              {bill.status === 'PAID'
                ? 'View receipt'
                : billingAccess.canUpdate
                  ? 'Set payment'
                  : 'View bill'}
            </Button>
          )}
        </div>
      ))}
      {panel === 'issue' && (
        <IssueBill
          close={close}
          issued={setPanel}
          fixedVisit={{
            reservationId: reservation.id,
            treatment: reservation.treatment.name,
            patient: patient.firstName + ' ' + patient.lastName,
            startTime: patient.startTime,
            status: patient.status,
            issuedTypes,
          }}
        />
      )}
      {panel !== undefined && panel !== 'issue' && (
        <BillDrawer fromReservation close={close} billId={panel} />
      )}
    </section>
  );
};

export default ReservationBilling;
