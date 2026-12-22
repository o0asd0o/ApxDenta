import type React from 'react';

import ReservationId from '@/components/ReservationId';
import SearchInput from '@/components/SearchInput';

import { timestamp } from '../accounts/__helpers';
import { bothIssued, shortId } from './__helpers';
import type { Candidate } from './__types';

type Props = {
  locked: boolean;
  visit?: Candidate;
  setVisit: (visit?: Candidate) => void;
  search: string;
  setSearch: (value: string) => void;
  items?: Candidate[];
};

const ReservationPicker: React.FC<Props> = ({
  locked,
  visit,
  setVisit,
  search,
  setSearch,
  items,
}) => {
  return (
    <>
      {visit ? (
        <div className="rounded-xl bg-slate-50 p-3">
          {!locked && (
            <button
              className="float-right text-primary"
              type="button"
              onClick={() => setVisit(undefined)}
            >
              Change
            </button>
          )}
          <b>{visit.patient}</b>
          <p>
            <ReservationId id={visit.reservationId} /> ·{' '}
            {timestamp(visit.startTime)}
          </p>
        </div>
      ) : (
        <>
          <SearchInput
            aria-label="Find reservation"
            placeholder="Patient name or reservation ID"
            value={search}
            maxLength={200}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="max-h-64 divide-y overflow-auto">
            {!items && 'Loading reservations…'}
            {items?.length === 0 && 'No reservations found.'}
            {items?.map((item) => (
              <button
                type="button"
                key={item.reservationId}
                disabled={bothIssued(item.issuedTypes)}
                className="block w-full cursor-pointer p-2 text-left hover:bg-slate-50 disabled:cursor-default disabled:opacity-60"
                onClick={() => {
                  setVisit(item);
                }}
              >
                <b>{item.patient}</b> · {shortId(item.reservationId)}
                <p className="text-slate-500">
                  {timestamp(item.startTime)} · {item.treatment}
                  {bothIssued(item.issuedTypes) && ' · Both bills issued'}
                </p>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
};

export default ReservationPicker;
