import { BellRing, Clock3, Stethoscope } from 'lucide-react';
import React from 'react';

import Tooth from '@/assets/tooth';
import { cn } from '@/lib/utils';

import type { Reservation } from '../components/types';
import type { CheckupData } from './__types';

type Props = {
  reservation: Reservation;
  data: CheckupData;
};

const ReservationInfo: React.FC<Props> = ({ reservation, data }) => {
  const { startTime, endTime, treatment } = reservation;
  const { reservation: patient, bills, dentist } = data;

  const time = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const date = startTime.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const details = [
    { label: 'Treatment', icon: Tooth, value: treatment.name },
    {
      label: 'Date and time',
      icon: Clock3,
      value: (
        <>
          {date}
          <br />
          {time.format(startTime)} – {time.format(endTime)}
        </>
      ),
    },
    {
      label: 'Dentist',
      icon: Stethoscope,
      value: `Dr. ${dentist.firstName} ${dentist.lastName}`,
    },
  ];

  const fields = [
    ['Full name', `${patient.firstName} ${patient.lastName}`],
    ['Phone number', patient.phoneNumber],
    ['Age', `${patient.age} years`],
    ['Email', patient.email],
    ['Gender', patient.gender.toLowerCase()],
    ['Address', patient.address],
  ];

  return (
    <>
      <dl className="grid grid-cols-[1fr_1.4fr_1fr] gap-2 px-4 py-4 sm:grid-cols-3 sm:px-6 sm:py-8">
        {details.map(({ label, icon: Icon, value }) => (
          <div
            key={label}
            className="flex flex-col gap-1.5 sm:flex-row sm:gap-2"
          >
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/5 text-slate-500">
              <Icon className="size-[18px]" />
            </div>
            <div>
              <dt className="text-[10px] uppercase font-medium text-slate-500">
                {label}
              </dt>
              <dd className="mt-0.5 text-xs leading-[18px] text-pretty">
                {value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      <section className="flex flex-wrap items-start gap-2 border-y px-4 py-3 sm:px-6 sm:py-4 sm:items-center">
        <h3 className="text-slate-500">Payment</h3>
        {!bills.length && <span className="text-sm">No bill issued</span>}
        <div className="flex-1 space-y-2">
          {bills.map((bill) => (
            <div key={bill.id} className="flex flex-wrap items-center gap-2">
              <span className="font-medium">Bill #{bill.id}</span>
              <span
                className={cn(
                  'rounded-full px-2 py-1 text-[10px] font-semibold',
                  bill.status === 'PAID'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-600',
                )}
              >
                {bill.status}
              </span>
              {bill.status === 'UNPAID' && patient.email && (
                <a
                  className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs hover:bg-slate-50 sm:ml-auto"
                  title="Open a draft in your email app"
                  href={`mailto:${encodeURIComponent(patient.email)}?subject=${encodeURIComponent(`Payment reminder for bill #${bill.id}`)}`}
                >
                  <BellRing className="size-4 text-amber-500" /> Send Reminder
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
      <section className="px-4 py-5 sm:px-6">
        <h3 className="mb-4 font-semibold">General info</h3>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className="mb-1 text-[10px] uppercase font-semibold text-slate-500">
                {label}
              </dt>
              <dd className={label === 'Gender' ? 'capitalize' : undefined}>
                {value || '—'}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
};

export { ReservationInfo };

export default ReservationInfo;
