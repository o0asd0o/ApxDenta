import React from 'react';

import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { useDeferredDisclosure } from '@/hooks/use-deferred-disclosure';

import { CreateWaitlistProvider } from './add/context/CreateWaitlistProvider';
import { CreateWaitlistReservation } from './add/CreateWaitlistReservation';
import { ReservationDetail } from './checkup/ReservationDetail';
import CalendarHeader from './components/CalendarHeader';
import DayView from './components/DayView';
import RescheduleReservationDialog from './components/RescheduleReservationDialog';
import ReservationFilterDialog from './components/ReservationFilterDialog';
import type { Reservation } from './components/types';
import WeekView from './components/WeekView';
import ReservationHistory from './history/ReservationHistory';
import ReservationsPatientBanner from './ReservationsPatientBanner';
import { useReservationsCalendar } from './useReservationsCalendar';

const Reservations: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    patientId,
    setPatientId,
    loadingPatient,
    viewMode,
    setViewMode,
    selectedDate,
    setSelectedDate,
    selectedDoctorId,
    setSelectedDoctorId,
    filterOpen,
    setFilterOpen,
    filters,
    setFilters,
    waitlist,
    rescheduleRequest,
    setRescheduleRequest,
    reservationsLoading,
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
  } = useReservationsCalendar();

  const detail = useDeferredDisclosure<Reservation>();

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
            <ReservationsPatientBanner
              loadingPatient={loadingPatient}
              patientName={patientOptions[0]?.name}
              onCancel={() => setPatientId(null)}
            />
          )}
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
          <ReservationFilterDialog
            open={filterOpen}
            setOpen={setFilterOpen}
            defaultFilters={filters}
            treatments={reservations.map(({ treatment }) => treatment)}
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
        <TabContent value="log" className="py-5 flex-1 min-h-0 overflow-auto">
          <ReservationHistory
            doctors={historyDoctors}
            onSelectReservation={detail.show}
          />
        </TabContent>
        {detail.value && (
          <ReservationDetail
            key={detail.value.id}
            reservation={detail.value}
            open={detail.open}
            setOpen={detail.setOpen}
          />
        )}
      </Root>
    </div>
  );
};

export default Reservations;
