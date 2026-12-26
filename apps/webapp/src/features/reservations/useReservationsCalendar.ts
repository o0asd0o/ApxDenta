import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { invalidatePatientsList } from '@/features/patients/__common/queries';
import { useDeferredDisclosure } from '@/hooks/use-deferred-disclosure';
import { useViewer } from '@/hooks/use-viewer';
import { useTRPC } from '@/lib/trpc';

import { invalidateReservationLists } from './__common/queries';
import {
  formatTimeValue,
  getDateAtTime,
  getWeekStart,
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
import type { Doctor, Reservation, ViewMode } from './components/types';

const getCalendarQueryRange = (date: Date, viewMode: ViewMode) => {
  const from = viewMode === 'Day' ? new Date(date) : getWeekStart(date);
  from.setHours(0, 0, 0, 0);
  const to = new Date(from);
  to.setDate(to.getDate() + (viewMode === 'Day' ? 1 : 7));

  return { from, to };
};

export const useReservationsCalendar = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useQueryState('tab', {
    defaultValue: 'calendar',
  });

  const calendarActive = activeTab === 'calendar';
  const [patientId, setPatientId] = useQueryState('patientId');

  const { data: selected, isPending: loadingPatient } = useQuery({
    ...trpc.patients.getPatient.queryOptions({ patientId: patientId ?? '' }),
    enabled: calendarActive && Boolean(patientId),
  });

  const [viewMode, setViewMode] = useState<ViewMode>('Day');
  const viewer = useViewer();
  const [date, setDate] = useQueryState('date');

  const selectedDate = useMemo(
    () =>
      date && /^\d{4}-\d{2}-\d{2}$/.test(date) && dayjs(date).isValid()
        ? dayjs(date).toDate()
        : new Date(),
    [date],
  );

  const setSelectedDate = (next: Date) =>
    void setDate(dayjs(next).format('YYYY-MM-DD'));

  const [reservationId, setReservationId] = useQueryState('reservationId');

  const [resume, setResume] = useQueryState(
    'resume',
    parseAsStringLiteral(['record', 'checkup'] as const),
  );

  const { data: linkedVisit } = useQuery(
    trpc.reservations.getReservation.queryOptions(
      { id: reservationId ?? '' },
      { enabled: !!reservationId, refetchOnMount: 'always' },
    ),
  );

  const detail = useDeferredDisclosure<Reservation>();
  const show = detail.show;
  useEffect(() => {
    if (!reservationId || linkedVisit?.data.id !== reservationId) return;
    const reservation = mapApiReservationToReservation(linkedVisit.data);

    if (reservation) show(reservation);
  }, [reservationId, linkedVisit, show]);

  const closeDetail = (open: boolean) => {
    detail.setOpen(open);

    if (!open && reservationId) {
      void setReservationId(null);
      void setResume(null);
    }
  };

  const [bookingDoctor, setBookingDoctor] = useState<Doctor>();

  const [dentist, setSelectedDoctorId] = useQueryState('doctorId');
  const myId = viewer?.role === 'doctor' ? viewer.staffId : null;
  const selectedDoctorId = dentist || myId || 'all';

  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<ReservationFilterType>({});
  const waitlist = useDeferredDisclosure<ReservationAddSlot>();

  const [rescheduleRequest, setRescheduleRequest] =
    useState<ReservationRescheduleRequest | null>(null);

  const reservationRange = useMemo(
    () => getCalendarQueryRange(selectedDate, viewMode),
    [selectedDate, viewMode],
  );

  const { data: reservationList, isLoading: reservationsLoading } = useQuery(
    trpc.reservations.getAllReservations.queryOptions(reservationRange, {
      enabled: calendarActive,
    }),
  );

  const { data: staffList, isLoading: doctorsLoading } = useQuery(
    trpc.reservations.getBookingDoctors.queryOptions(
      { history: false },
      { enabled: calendarActive },
    ),
  );

  const { data: historyStaffList } = useQuery(
    trpc.reservations.getBookingDoctors.queryOptions(
      { history: true },
      { enabled: !calendarActive },
    ),
  );

  const { data: patientList } = useQuery({
    ...trpc.patients.getAllPatients.queryOptions({ isActive: true }),
    enabled: calendarActive && !patientId,
  });

  const activeSlot =
    waitlist.value && bookingDoctor
      ? { ...waitlist.value, doctor: bookingDoctor }
      : waitlist.value;

  const { data: treatmentList, isLoading: treatmentsLoading } = useQuery({
    ...trpc.treatments.getReservationTreatmentOptions.queryOptions({
      staffId: activeSlot?.doctor.id ?? '',
    }),
    enabled: Boolean(waitlist.value),
  });

  const { data: peripheralSetList } = useQuery({
    ...trpc.reservations.getBookingSets.queryOptions({}),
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
    return (staffList?.data ?? [])
      .map(mapApiDoctorToReservationDoctor)
      .filter((doctor) => doctor.isAvailable);
  }, [staffList?.data]);

  const historyDoctors = useMemo(() => {
    return (historyStaffList?.data ?? []).map(mapApiDoctorToReservationDoctor);
  }, [historyStaffList?.data]);

  const patientOptions = useMemo(() => {
    if (patientId)
      return selected?.data
        ? [mapApiPatientToReservationPatient(selected.data)]
        : [];

    return (patientList?.data ?? []).map(mapApiPatientToReservationPatient);
  }, [patientList?.data, patientId, selected]);

  const treatmentOptions = useMemo(() => {
    const slotDoctorTreatmentIds = activeSlot?.doctor.assignedTreatmentIds;

    const options = (treatmentList?.data ?? []).map(
      mapApiTreatmentToTreatmentOption,
    );

    if (!slotDoctorTreatmentIds?.length) return options;

    return options.filter((treatment) =>
      slotDoctorTreatmentIds.includes(treatment.id),
    );
  }, [treatmentList?.data, activeSlot?.doctor.assignedTreatmentIds]);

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
      invalidateReservationLists(queryClient, trpc),
      queryClient.invalidateQueries({
        queryKey: trpc.patients.getPatientRecord.queryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: trpc.staffs.getStaffAppointments.queryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: trpc.staffs.getStaffOverview.queryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: trpc.staffs.getStaffPatients.queryKey(),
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

  const effectiveDoctorId =
    selectedDoctorId === 'all' ||
    doctors.some((doctor) => doctor.id === selectedDoctorId)
      ? selectedDoctorId
      : 'all';

  const historyDoctorId =
    selectedDoctorId === 'all' ||
    !historyDoctors.length ||
    historyDoctors.some((doctor) => doctor.id === selectedDoctorId)
      ? selectedDoctorId
      : 'all';

  const filteredReservations = useMemo(() => {
    const activeDoctorIds = new Set(doctors.map((doctor) => doctor.id));

    return reservations.filter((reservation) => {
      const matchesDoctor =
        effectiveDoctorId === 'all'
          ? activeDoctorIds.has(reservation.doctor.id)
          : reservation.doctor.id === effectiveDoctorId;

      return matchesDoctor && reservationMatchesFilters(reservation, filters);
    });
  }, [doctors, effectiveDoctorId, filters, reservations]);

  const filteredDoctors = useMemo(() => {
    const visibleDoctors =
      effectiveDoctorId === 'all'
        ? doctors
        : doctors.filter((doctor) => doctor.id === effectiveDoctorId);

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
  }, [effectiveDoctorId, filteredReservations, doctors]);

  const weekStartDate = useMemo(
    () => getWeekStart(selectedDate),
    [selectedDate],
  );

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

  return {
    activeTab,
    setActiveTab,
    patientId,
    setPatientId,
    loadingPatient,
    viewMode,
    setViewMode,
    selectedDate,
    setSelectedDate,
    selectedDoctorId: effectiveDoctorId,
    historyDoctorId,
    setSelectedDoctorId,
    filterOpen,
    setFilterOpen,
    filters,
    setFilters,
    myId,
    detail: { ...detail, setOpen: closeDetail },
    resume:
      viewer?.permissions?.clinicalRecords &&
      (resume === 'record' || resume === 'checkup')
        ? resume
        : undefined,
    waitlist: {
      ...waitlist,
      value: activeSlot,
      show: (slot: ReservationAddSlot) => {
        setBookingDoctor(undefined);
        waitlist.show(slot);
      },
    },
    setBookingDoctor,
    rescheduleRequest,
    setRescheduleRequest,
    reservationsLoading: reservationsLoading || doctorsLoading,
    treatmentsLoading,
    isCreatingReservation,
    isReschedulingReservation,
    reservations,
    doctors,
    historyDoctors,
    patientOptions,
    treatmentOptions,
    peripheralSetOptions,
    filteredReservations,
    filteredDoctors,
    weekStartDate,
    hasActiveFilters,
    showNoFilterResults,
    handleCreateReservation,
    handleConfirmReschedule,
  };
};
