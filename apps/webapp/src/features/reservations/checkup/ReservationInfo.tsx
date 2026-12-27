import { Clock3, Stethoscope } from 'lucide-react';
import React from 'react';

import Tooth from '@/assets/tooth';

import type { Reservation } from '../components/types';
import type { CheckupData } from './__types';
import OralHygieneDialog from './OralHygieneDialog';
import ReservationBilling from './ReservationBilling';

type Props = {
  reservation: Reservation;
  data: CheckupData;
  canViewPrices: boolean;
};

const ReservationInfo: React.FC<Props> = ({
  reservation,
  data,
  canViewPrices,
}) => {
  const { startTime, endTime, treatment } = reservation;
  const { reservation: patient, dentist } = data;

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

  const fields: ReadonlyArray<{
    label: string;
    value: string;
    fullWidth?: boolean;
    capitalize?: boolean;
  }> = [
    { label: 'Full name', value: `${patient.firstName} ${patient.lastName}` },
    { label: 'Phone number', value: patient.phoneNumber },
    { label: 'Age', value: `${patient.age} years` },
    { label: 'Gender', value: patient.gender.toLowerCase(), capitalize: true },
    { label: 'Email', value: patient.email, fullWidth: true },
    { label: 'Address', value: patient.address, fullWidth: true },
  ];

  return (
    <>
      {reservation.confirmedAt && reservation.status === 'PENDING' && (
        <p className="px-5 pt-4 text-teal-700 font-medium">Patient confirmed</p>
      )}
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
      {canViewPrices && (
        <ReservationBilling reservation={reservation} data={data} />
      )}
      <section className="px-4 py-5 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">General info</h3>
          <OralHygieneDialog
            reservation={patient}
            label="Oral hygiene intake"
          />
        </div>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
          {fields.map(({ label, value, fullWidth, capitalize }) => (
            <div
              key={label}
              className={fullWidth ? 'col-span-2 min-w-0' : 'min-w-0'}
            >
              <dt className="mb-1 text-[10px] uppercase font-semibold text-slate-500">
                {label}
              </dt>
              <dd className={capitalize ? 'capitalize' : undefined}>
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
