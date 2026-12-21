import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { invalidatePatientsList } from '@/features/patients/__common/queries';
import { useDeferredDisclosure } from '@/hooks/use-deferred-disclosure';
import { useTRPC } from '@/lib/trpc';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';
import React, { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CreateWaitlistReservation } from './add/CreateWaitlistReservation';
import { CreateWaitlistProvider } from './add/context/CreateWaitlistProvider';
import { ReservationDetail } from './checkup/ReservationDetail';
import CalendarHeader from './components/CalendarHeader';
import DayView from './components/DayView';
import RescheduleReservationDialog from './components/RescheduleReservationDialog';
import ReservationFilterDialog from './components/ReservationFilterDialog';
import WeekView from './components/WeekView';
import {
  formatTimeValue,
  getDateAtTime,
  mapApiDoctorToReservationDoctor,
  mapApiPatientToReservationPatient,
  mapApiPeripheralSetToPeripheralSet,
  mapApiReservationToReservation,
  mapApiTreatmentToTreatmentOption,
  markPeripheralSetAvailability,
} from './components/__helpers';
import type {
  ReservationAddSlot,
  ReservationRescheduleRequest,
  WaitlistReservationInput,
} from './components/__types';
import {
  type ReservationFilterType,
  hasReservationFilters,
  reservationMatchesFilters,
} from './components/reservationFilters';
import type { Reservation, ViewMode } from './components/types';

const getCalendarQueryRange = (date: Date, viewMode: ViewMode) => {
  const from = new Date(date);
  from.setHours(0, 0, 0, 0);

  if (viewMode === 'Day') {
    const to = new Date(from);
    to.setDate(to.getDate() + 1);
    return { from, to };
  }

  const day = from.getDay();
  const diff = from.getDate() - day + (day === 0 ? -6 : 1);
  from.setDate(diff);

  const to = new Date(from);
  to.setDate(to.getDate() + 7);

  return { from, to };
};

const Reservations: React.FC = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useQueryState('tab', {
    defaultValue: 'calendar',
  });
  const [patientId, setPatientId] = useQueryState('patientId');
  const { data: selected, isPending: loadingPatient } = useQuery({
    ...trpc.patients.getPatient.queryOptions({ patientId: patientId ?? '' }),
    enabled: Boolean(patientId),
  });
  const [viewMode, setViewMode] = useState<ViewMode>('Day');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedDoctorId, setSelectedDoctorId] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<ReservationFilterType>({});
  const detail = useDeferredDisclosure<Reservation>();
  const waitlist = useDeferredDisclosure<ReservationAddSlot>();
  const [rescheduleRequest, setRescheduleRequest] =
    useState<ReservationRescheduleRequest | null>(null);

  const reservationRange = useMemo(
    () => getCalendarQueryRange(selectedDate, viewMode),
    [selectedDate, viewMode],
  );

  const { data: reservationList, isLoading: reservationsLoading } = useQuery(
    trpc.reservations.getAllReservations.queryOptions(reservationRange),
  );
  const { data: staffList } = useQuery(
    trpc.staffs.getAllStaffs.queryOptions({ type: 'DOCTOR' }),
  );
  const { data: patientList } = useQuery({
    ...trpc.patients.getAllPatients.queryOptions({ isActive: true }),
    enabled: !patientId,
  });
  const { data: treatmentList, isLoading: treatmentsLoading } = useQuery({
    ...trpc.treatments.getReservationTreatmentOptions.queryOptions({
      staffId: waitlist.value?.doctor.id ?? '',
    }),
    enabled: Boolean(waitlist.value),
  });
  const { data: peripheralSetList } = useQuery({
    ...trpc.peripherals.getPeripheralSets.queryOptions({}),
    enabled: Boolean(waitlist.value),
  });

  const reservations = useMemo<Reservation[]>(() => {
    return (reservationList?.data ?? [])
      .map(mapApiReservationToReservation)
      .filter((reservation): reservation is Reservation =>
        Boolean(reservation),
      );
  }, [reservationList?.data]);

  const doctors = useMemo(() => {
    return (staffList?.data ?? []).map(mapApiDoctorToReservationDoctor);
  }, [staffList?.data]);

  const patientOptions = useMemo(() => {
    if (patientId)
      return selected?.data
        ? [mapApiPatientToReservationPatient(selected.data)]
        : [];
    return (patientList?.data ?? []).map(mapApiPatientToReservationPatient);
  }, [patientList?.data, patientId, selected]);

  const treatmentOptions = useMemo(() => {
    const slotDoctorTreatmentIds = waitlist.value?.doctor.assignedTreatmentIds;
    const options = (treatmentList?.data ?? []).map(
      mapApiTreatmentToTreatmentOption,
    );

    if (!slotDoctorTreatmentIds?.length) return options;

    return options.filter((treatment) =>
      slotDoctorTreatmentIds.includes(treatment.id),
    );
  }, [treatmentList?.data, waitlist.value?.doctor.assignedTreatmentIds]);

  const peripheralSetOptions = useMemo(() => {
    if (!waitlist.value) return [];

    const slotStart = getDateAtTime(
      waitlist.value.date,
      formatTimeValue(waitlist.value.startTime),
    );
    const slotEnd = getDateAtTime(
      waitlist.value.date,
      formatTimeValue(waitlist.value.endTime),
    );

    const sets = (peripheralSetList?.data ?? []).map(
      mapApiPeripheralSetToPeripheralSet,
    );

    return markPeripheralSetAvailability(
      sets,
      slotStart,
      slotEnd,
      reservations,
    );
  }, [peripheralSetList?.data, reservations, waitlist.value]);

  const invalidateReservations = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: trpc.reservations.getAllReservations.queryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: trpc.patients.getPatientRecord.queryKey(),
      }),
      invalidatePatientsList(queryClient, trpc),
    ]);
  };

  const { mutateAsync: createReservation, isPending: isCreatingReservation } =
    useMutation(
      trpc.reservations.createReservation.mutationOptions({
        onSuccess: invalidateReservations,
      }),
    );

  const {
    mutateAsync: rescheduleReservation,
    isPending: isReschedulingReservation,
  } = useMutation(
    trpc.reservations.rescheduleReservation.mutationOptions({
      onSuccess: invalidateReservations,
    }),
  );

  const hasActiveFilters = hasReservationFilters(filters);

  const filteredReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      const matchesDoctor =
        selectedDoctorId === 'all' ||
        reservation.doctor.id === selectedDoctorId;

      return matchesDoctor && reservationMatchesFilters(reservation, filters);
    });
  }, [selectedDoctorId, filters, reservations]);

  const filteredDoctors = useMemo(() => {
    const visibleDoctors =
      selectedDoctorId === 'all'
        ? doctors
        : doctors.filter((doctor) => doctor.id === selectedDoctorId);
    const appointmentCounts = new Map<string, number>();

    for (const reservation of filteredReservations) {
      appointmentCounts.set(
        reservation.doctor.id,
        (appointmentCounts.get(reservation.doctor.id) ?? 0) + 1,
      );
    }

    return visibleDoctors.map((doctor) => ({
      ...doctor,
      todayAppointments: appointmentCounts.get(doctor.id) ?? 0,
    }));
  }, [selectedDoctorId, filteredReservations, doctors]);

  // Get week start date for week view
  const weekStartDate = useMemo(() => {
    const date = new Date(selectedDate);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
    date.setDate(diff);
    return date;
  }, [selectedDate]);

  const showNoFilterResults =
    hasActiveFilters && filteredReservations.length === 0;

  const handleCreateReservation = async (input: WaitlistReservationInput) => {
    await createReservation({
      staffId: input.slot.doctor.id,
      patientId: input.patient.id,
      initialTreatmentId: input.treatment.id,
      startTime: input.startTime,
      endTime: input.endTime,
      duration: input.duration,
      peripheralSetId: input.peripheralSetId,
      note: input.note ?? null,
    });
    if (patientId) void setPatientId(null);
  };

  const handleConfirmReschedule = async () => {
    if (!rescheduleRequest) return;

    try {
      await rescheduleReservation({
        id: rescheduleRequest.reservation.id,
        staffId: rescheduleRequest.doctor.id,
        startTime: rescheduleRequest.startTime,
        endTime: rescheduleRequest.endTime,
        duration: rescheduleRequest.duration,
        peripheralSetId: rescheduleRequest.peripheralSetId,
        initialTreatmentId: rescheduleRequest.reservation.treatment.id,
      });
      setRescheduleRequest(null);
      toast.success('Reservation rescheduled successfully');
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to reschedule reservation. Please try again.',
      );
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <Root defaultValue={activeTab ?? 'calendar'} onChangeTab={setActiveTab}>
        <List>
          <ListItem value="calendar">Calendar</ListItem>
          <ListItem value="log">Log History</ListItem>
        </List>
        <TabContent
          value="calendar"
          className="py-5 gap-5 flex flex-col flex-1 min-h-0 overflow-hidden"
        >
          {patientId && (
            <div className="flex items-center justify-between gap-2 rounded-md bg-primary/5 px-4 py-2 text-sm">
              <span>
                {loadingPatient ? (
                  'Loading patient…'
                ) : patientOptions[0] ? (
                  <>
                    Choose a time for <strong>{patientOptions[0].name}</strong>
                  </>
                ) : (
                  'Patient unavailable'
                )}
              </span>
              <button
                type="button"
                className="text-primary"
                onClick={() => setPatientId(null)}
              >
                Cancel
              </button>
            </div>
          )}
          {/* Calendar header */}
          <CalendarHeader
            date={selectedDate}
            viewMode={viewMode}
            totalAppointments={filteredReservations.length}
            doctors={doctors}
            selectedDoctorId={selectedDoctorId}
            hasFilters={hasActiveFilters}
            onDateChange={setSelectedDate}
            onViewModeChange={setViewMode}
            onDoctorChange={setSelectedDoctorId}
            onFilterClick={() => setFilterOpen(true)}
          />

          {/* Calendar view */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {patientId &&
            !patientOptions.length ? null : reservationsLoading ? (
              <div className="flex h-full items-center justify-center rounded-lg border bg-white text-sm font-medium text-gray-500">
                Loading reservations...
              </div>
            ) : showNoFilterResults ? (
              <div className="flex h-full items-center justify-center rounded-lg border bg-white text-sm font-medium text-gray-500">
                No matching reservations found. Adjust or reset filters to see
                appointments.
              </div>
            ) : viewMode === 'Day' ? (
              <DayView
                date={selectedDate}
                doctors={filteredDoctors}
                reservations={filteredReservations}
                validationReservations={reservations}
                onAddSlot={waitlist.show}
                onSelectReservation={detail.show}
                onRequestReschedule={setRescheduleRequest}
              />
            ) : (
              <WeekView
                startDate={weekStartDate}
                doctors={filteredDoctors}
                reservations={filteredReservations}
                validationReservations={reservations}
                onAddSlot={waitlist.show}
                onSelectReservation={detail.show}
              />
            )}
          </div>

          {detail.value && (
            <ReservationDetail
              key={detail.value.id}
              reservation={detail.value}
              open={detail.open}
              setOpen={detail.setOpen}
            />
          )}
          <ReservationFilterDialog
            open={filterOpen}
            setOpen={setFilterOpen}
            defaultFilters={filters}
            reservations={reservations}
            applyFilters={setFilters}
          />

          {waitlist.value && (
            <CreateWaitlistProvider
              key={`${waitlist.value.doctor.id}-${waitlist.value.startTime.toISOString()}`}
            >
              <CreateWaitlistReservation
                open={waitlist.open}
                setOpen={waitlist.setOpen}
                slot={waitlist.value}
                doctors={doctors}
                patients={patientOptions}
                initialPatient={patientId ? patientOptions[0] : undefined}
                treatments={treatmentOptions}
                peripheralSets={peripheralSetOptions}
                reservations={reservations}
                onCreateReservation={handleCreateReservation}
                isSaving={isCreatingReservation || treatmentsLoading}
              />
            </CreateWaitlistProvider>
          )}

          <RescheduleReservationDialog
            open={!!rescheduleRequest}
            setOpen={(open) => {
              if (!open) setRescheduleRequest(null);
            }}
            request={rescheduleRequest}
            onConfirm={handleConfirmReschedule}
            isSaving={isReschedulingReservation}
          />
        </TabContent>
        <TabContent value="log" className="py-5 gap-5 flex flex-col flex-1">
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Log History coming soon...
          </div>
        </TabContent>
      </Root>
    </div>
  );
};

export default Reservations;
