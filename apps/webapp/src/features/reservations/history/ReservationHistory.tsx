import { Button, type DateRange, DateRangePicker } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import type React from 'react';
import { useEffect, useState } from 'react';

import { DataTable } from '@/components/data-table/DataTable';
import FilterButton from '@/components/FilterButton';
import Paginate from '@/components/Paginate';
import SearchInput from '@/components/SearchInput';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

import { mapApiReservationToReservation } from '../components/__helpers';
import DentistFilter from '../components/DentistFilter';
import ReservationFilterDialog from '../components/ReservationFilterDialog';
import {
  hasReservationFilters,
  type ReservationFilterType,
} from '../components/reservationFilters';
import type { Doctor, Reservation } from '../components/types';
import { historyColumns } from './__columns';
import HistorySummary from './HistorySummary';

type Props = {
  doctors: Doctor[];
  myId?: string | null;
  selectedDoctorId?: string;
  onDoctorChange?: (doctorId: string | null) => void;
  onSelectReservation: (reservation: Reservation) => void;
};

const ReservationHistory: React.FC<Props> = ({
  doctors,
  myId,
  selectedDoctorId,
  onDoctorChange,
  onSelectReservation,
}) => {
  const trpc = useTRPC();
  const [input, setInput] = useState('');
  const search = useDebouncedValue(input.trim(), 300);
  const [range, setRange] = useState<DateRange>();
  const today = new Date();
  const defaultDoctorId = myId || 'all';
  const [localDoctorId, setLocalDoctorId] = useState(defaultDoctorId);
  const doctorId = selectedDoctorId ?? localDoctorId;
  const [filters, setFilters] = useState<ReservationFilterType>({});
  const [filterOpen, setFilterOpen] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const firstPage = () => setPagination((prev) => ({ ...prev, current: 1 }));
  const hasFilters = hasReservationFilters(filters);

  const filtered = Boolean(
    input || range || doctorId !== defaultDoctorId || hasFilters,
  );

  const updateDoctorId = (next: string | null) => {
    if (onDoctorChange) {
      onDoctorChange(next);
    } else {
      setLocalDoctorId(next ?? defaultDoctorId);
    }
  };

  const { data, isLoading, isError, refetch } = useQuery(
    trpc.reservations.getReservationHistory.queryOptions({
      ...filters,
      search: search || undefined,
      staffId: doctorId === 'all' ? undefined : doctorId,
      from: range?.from,
      until: dayjs(range?.to ?? range?.from ?? today)
        .startOf('day')
        .add(1, 'day')
        .toDate(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      page: pagination.current,
      perPage: pagination.pageSize,
    }),
  );

  useEffect(() => {
    if (!data) return;
    const lastPage = Math.max(1, Math.ceil(data.count / pagination.pageSize));

    if (pagination.current > lastPage) {
      setPagination((prev) => ({ ...prev, current: lastPage }));
    }
  }, [data, pagination.current, pagination.pageSize]);

  const rows = (data?.data ?? [])
    .map(mapApiReservationToReservation)
    .filter((row) => row !== null);

  const reset = () => {
    setInput('');
    setRange(undefined);
    updateDoctorId(null);
    setFilters({});
    firstPage();
  };

  return (
    <div className="space-y-5">
      {!isError && (
        <HistorySummary count={data?.count} summary={data?.summary} />
      )}
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          aria-label="Search reservations"
          placeholder="Search patient, dentist or treatment"
          className="sm:max-w-xs sm:mr-auto"
          value={input}
          maxLength={200}
          onChange={(event) => {
            setInput(event.target.value);
            firstPage();
          }}
        />
        <DateRangePicker
          aria-label="Reservation date range"
          placeholder="All dates through today"
          className="sm:w-auto"
          disabledDays={{ after: today }}
          value={range}
          onChange={(next) => {
            setRange(next);
            firstPage();
          }}
        />
        <DentistFilter
          doctors={doctors}
          myId={myId}
          selectedDoctorId={doctorId}
          onDoctorChange={(id) => {
            updateDoctorId(id);
            firstPage();
          }}
        />
        <FilterButton
          hasFilters={hasFilters}
          onClick={() => setFilterOpen(true)}
        />
        {filtered && (
          <Button variant="ghost" onClick={reset}>
            Clear all
          </Button>
        )}
      </div>
      {isError ? (
        <div
          role="alert"
          className="flex items-center justify-center gap-3 py-10 text-sm"
        >
          Could not load reservation history.
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : (
        <DataTable
          columns={historyColumns(onSelectReservation)}
          data={rows}
          loading={isLoading}
          loaderCount={pagination.pageSize}
          emptyMessage={
            filtered
              ? 'No reservations match your filters.'
              : 'No reservation history yet.'
          }
        />
      )}
      {!isError && !!data?.count && (
        <Paginate
          listCount={data.count}
          pagination={{ state: pagination, setState: setPagination }}
        />
      )}
      <ReservationFilterDialog
        open={filterOpen}
        setOpen={setFilterOpen}
        defaultFilters={filters}
        treatments={data?.treatments ?? []}
        applyFilters={(next) => {
          setFilters(next);
          firstPage();
        }}
      />
    </div>
  );
};

export default ReservationHistory;
