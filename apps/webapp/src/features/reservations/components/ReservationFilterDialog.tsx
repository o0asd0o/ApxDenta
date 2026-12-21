import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import {
  CalendarClock,
  ClipboardList,
  Stethoscope,
  StickyNote,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';

import MultiSelect from '@/components/MultiSelect';
import { cn } from '@/lib/utils';

import FilterSection from './FilterSection';
import {
  STATUS_OPTIONS,
  TIME_OPTIONS,
  compactFilters,
  toggleValue,
} from './reservationFilterDialogHelpers';
import type { ReservationFilterType } from './reservationFilters';
import ToggleGroup from './ToggleGroup';
import type { Reservation } from './types';

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  defaultFilters: ReservationFilterType;
  reservations: Reservation[];
  applyFilters: (filters: ReservationFilterType) => void;
};

const ReservationFilterDialog: React.FC<Props> = ({
  open,
  setOpen,
  defaultFilters,
  reservations,
  applyFilters,
}) => {
  const [filters, setFilters] = useState<ReservationFilterType>(defaultFilters);

  useEffect(() => {
    if (open) setFilters(defaultFilters);
  }, [open, defaultFilters]);

  const treatmentOptions = useMemo(() => {
    const treatments = new Map<string, string>();

    for (const reservation of reservations) {
      treatments.set(reservation.treatment.id, reservation.treatment.name);
    }

    return Array.from(treatments, ([value, label]) => ({ value, label }));
  }, [reservations]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader className="mb-3">
          <DialogTitle>Filter Reservations By:</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-6">
          <FilterSection
            icon={<ClipboardList className="size-4" />}
            title="Reservation Status"
          >
            <MultiSelect
              items={STATUS_OPTIONS}
              selectedKeys={filters.statuses}
              onSelect={(status) => {
                setFilters((current) => ({
                  ...current,
                  statuses: toggleValue(current.statuses, status),
                }));
              }}
              onUnselect={(status) => {
                setFilters((current) => ({
                  ...current,
                  statuses: toggleValue(current.statuses, status),
                }));
              }}
              placeholder="Select statuses"
            />
          </FilterSection>

          <FilterSection
            icon={<Stethoscope className="size-4" />}
            title="Treatment"
          >
            <MultiSelect
              items={treatmentOptions}
              selectedKeys={filters.treatmentIds}
              onSelect={(treatmentId) => {
                setFilters((current) => ({
                  ...current,
                  treatmentIds: toggleValue(current.treatmentIds, treatmentId),
                }));
              }}
              onUnselect={(treatmentId) => {
                setFilters((current) => ({
                  ...current,
                  treatmentIds: toggleValue(current.treatmentIds, treatmentId),
                }));
              }}
              placeholder="Select treatments"
            />
          </FilterSection>

          <FilterSection
            icon={<CalendarClock className="size-4" />}
            title="Time of Day"
          >
            <ToggleGroup
              options={TIME_OPTIONS}
              selectedValues={filters.timeOfDay}
              onToggle={(timeOfDay) => {
                setFilters((current) => ({
                  ...current,
                  timeOfDay: toggleValue(current.timeOfDay, timeOfDay),
                }));
              }}
            />
          </FilterSection>

          <FilterSection icon={<StickyNote className="size-4" />} title="Notes">
            <button
              type="button"
              aria-pressed={Boolean(filters.hasNotes)}
              onClick={() => {
                setFilters((current) => ({
                  ...current,
                  hasNotes: !current.hasNotes,
                }));
              }}
              className={cn(
                'rounded-md border px-3 py-1.5 text-sm font-medium transition-colors',
                filters.hasNotes
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-white text-gray-600 hover:bg-gray-50',
              )}
            >
              Has notes
            </button>
          </FilterSection>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setFilters({});
              applyFilters({});
              setOpen(false);
            }}
          >
            Reset
          </Button>
          <Button
            onClick={() => {
              applyFilters(compactFilters(filters));
              setOpen(false);
            }}
          >
            Apply Filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReservationFilterDialog;
