import React from 'react';

import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import PatientQueue from '@/features/portal/PatientQueue';
import QueueLabel from '@/features/portal/QueueLabel';

import { CreateWaitlistProvider } from './add/context/CreateWaitlistProvider';
import { CreateWaitlistReservation } from './add/CreateWaitlistReservation';
import { ReservationDetail } from './checkup/ReservationDetail';
import CalendarHeader from './components/CalendarHeader';
import DayView from './components/DayView';
import RescheduleReservationDialog from './components/RescheduleReservationDialog';
import ReservationFilterDialog from './components/ReservationFilterDialog';
import WeekView from './components/WeekView';
import ReservationHistory from './history/ReservationHistory';
import ReservationsPatientBanner from './ReservationsPatientBanner';
import { useReservationsCalendar } from './useReservationsCalendar';

const Reservations: React.FC = () => {
  const calendar = useReservationsCalendar();

  const {
    patientId,
    setPatientId,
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
    detail,
    resume,
    rescheduleRequest,
    setRescheduleRequest,
    reservationsLoading,
    isCreatingReservation,
    isReschedulingReservation,
    reservations,
    doctors,
    patientOptions,
    treatmentOptions,
    peripheralSetOptions,
    filteredReservations,
    filteredDoctors,
    weekStartDate,
    handleCreateReservation,
    handleConfirmReschedule,
  } = calendar;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <Root
        key={calendar.activeTab}
        defaultValue={calendar.activeTab ?? 'calendar'}
        onChangeTab={calendar.setActiveTab}
      >
        <List>
          <ListItem value="calendar">Calendar</ListItem>
          <ListItem value="log">Log History</ListItem>
          <ListItem value="requests">
            <QueueLabel />
          </ListItem>
        </List>
        <TabContent value="requests" className="flex-1 min-h-0 overflow-auto">
          <PatientQueue />
        </TabContent>
        <TabContent
          value="calendar"
          className="py-5 gap-5 flex flex-col flex-1 min-h-0 overflow-hidden"
        >
          {patientId && (
            <ReservationsPatientBanner
              loadingPatient={calendar.loadingPatient}
              patientName={patientOptions[0]?.name}
              onCancel={() => setPatientId(null)}
            />
          )}
          <CalendarHeader
            date={selectedDate}
            viewMode={viewMode}
            totalAppointments={filteredReservations.length}
            doctors={doctors}
            myId={calendar.myId}
            selectedDoctorId={selectedDoctorId}
            hasFilters={calendar.hasActiveFilters}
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
            ) : calendar.showNoFilterResults ? (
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
            <CreateWaitlistProvider>
              <CreateWaitlistReservation
                open={waitlist.open}
                setOpen={waitlist.setOpen}
                slot={waitlist.value}
                onDoctorChange={calendar.setBookingDoctor}
                doctors={doctors}
                patients={patientOptions}
                initialPatient={patientId ? patientOptions[0] : undefined}
                treatments={treatmentOptions}
                peripheralSets={peripheralSetOptions}
                reservations={reservations}
                onCreateReservation={handleCreateReservation}
                isSaving={isCreatingReservation || calendar.treatmentsLoading}
              />
            </CreateWaitlistProvider>
          )}
          <RescheduleReservationDialog
            open={!!rescheduleRequest}
            setOpen={(open) => {
              if (!open) setRescheduleRequest(null);
            }}
            request={rescheduleRequest}
            doctors={doctors}
            onDoctorChange={(doctor) =>
              setRescheduleRequest((current) =>
                current ? { ...current, doctor } : null,
              )
            }
            onConfirm={handleConfirmReschedule}
            isSaving={isReschedulingReservation}
          />
        </TabContent>
        <TabContent value="log" className="py-5 flex-1 min-h-0 overflow-auto">
          <ReservationHistory
            doctors={calendar.historyDoctors}
            myId={calendar.myId}
            selectedDoctorId={calendar.historyDoctorId}
            onDoctorChange={(id) => void setSelectedDoctorId(id)}
            onSelectReservation={detail.show}
          />
        </TabContent>
        {detail.value && (
          <ReservationDetail
            key={detail.value.id}
            resume={resume}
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
