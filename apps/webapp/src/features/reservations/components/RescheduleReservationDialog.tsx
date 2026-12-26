import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import React from 'react';

import { SelectField } from '@/components/SelectField';

import type { ReservationRescheduleRequest } from './__types';
import type { Doctor } from './types';

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  request: ReservationRescheduleRequest | null;
  onConfirm: () => void;
  isSaving?: boolean;
  doctors?: Doctor[];
  onDoctorChange?: (doctor: Doctor) => void;
};

const formatTime = (date: Date) => {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

const RescheduleReservationDialog: React.FC<Props> = ({
  open,
  setOpen,
  request,
  onConfirm,
  isSaving = false,
  doctors,
  onDoctorChange,
}) => {
  const patientName = request?.reservation.patient.name;

  const doctorName = request
    ? `Drg ${request.doctor.firstName} ${request.doctor.lastName}`
    : '';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader className="mb-3">
          <DialogTitle>Reschedule Appointment</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <p className="text-sm text-gray-700">
            Move
            {patientName ? (
              <span className="font-semibold text-gray-900">
                {' '}
                {patientName}
              </span>
            ) : (
              ' this appointment'
            )}{' '}
            to <span className="font-semibold text-gray-900">{doctorName}</span>{' '}
            from{' '}
            <span className="font-semibold text-gray-900">
              {request ? formatTime(request.startTime) : ''}
            </span>{' '}
            to{' '}
            <span className="font-semibold text-gray-900">
              {request ? formatTime(request.endTime) : ''}
            </span>
            ? This will update the appointment time in the current calendar.
          </p>
        </div>
        {doctors && request && onDoctorChange && (
          <label className="grid gap-1 text-sm">
            Dentist
            <SelectField
              aria-label="Dentist"
              value={request.doctor.id}
              onValueChange={(value) => {
                const doctor = doctors.find((row) => row.id === value);

                if (doctor) onDoctorChange(doctor);
              }}
              options={doctors.map((doctor) => ({
                label: 'Dr. ' + doctor.firstName + ' ' + doctor.lastName,
                value: doctor.id,
              }))}
            />
          </label>
        )}
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={onConfirm} disabled={isSaving}>
            Reschedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RescheduleReservationDialog;
