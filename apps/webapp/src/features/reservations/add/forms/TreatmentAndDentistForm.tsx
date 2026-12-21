import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Textarea,
} from '@repo/ui/components';
import React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import PeripheralSetSeeder from '@/components/@seeders/PeripheralSetSeeder';

import { addMinutes, formatTimeValue } from '../../components/__helpers';
import type {
  PeripheralSetOption,
  ReservationAddSlot,
  TreatmentAndDentistFormValues,
  TreatmentOption,
} from '../../components/__types';
import type { Doctor } from '../../components/types';
import AttachedFilesInput from '../components/AttachedFilesInput';
import PeripheralSetInput from '../components/PeripheralSetInput';
import PopularTreatmentList from '../components/PopularTreatmentList';
import ReservationDateTimeFields from '../components/ReservationDateTimeFields';
import ReservationDoctorCard from '../components/ReservationDoctorCard';
import TreatmentInput from '../components/TreatmentInput';

type Props = {
  form: UseFormReturn<TreatmentAndDentistFormValues>;
  slot: ReservationAddSlot;
  doctors: Doctor[];
  treatments: TreatmentOption[];
  peripheralSets: PeripheralSetOption[];
  rangeError?: string;
};

export const TreatmentAndDentistForm: React.FC<Props> = ({
  form,
  slot,
  doctors,
  treatments,
  peripheralSets,
  rangeError,
}) => {
  const selectedTreatmentId = form.watch('treatmentId');
  const selectedStartTime = form.watch('startTime');
  const note = form.watch('note') ?? '';

  const selectedTreatment = React.useMemo(
    () => treatments.find((item) => item.id === selectedTreatmentId),
    [treatments, selectedTreatmentId],
  );

  React.useEffect(() => {
    if (!selectedTreatment) return;

    const [hour = '0', minute = '0'] = selectedStartTime.split(':');
    const selectedStart = new Date(slot.date);
    selectedStart.setHours(Number(hour), Number(minute), 0, 0);

    const newEndTime = formatTimeValue(
      addMinutes(selectedStart, selectedTreatment.duration),
    );

    if (form.getValues('endTime') !== newEndTime) {
      form.setValue('endTime', newEndTime, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  }, [form, selectedStartTime, selectedTreatment, slot.date]);

  const selectedDoctor = doctors.find((doctor) => doctor.id === slot.doctor.id);
  const displayDoctor = selectedDoctor ?? slot.doctor;

  return (
    <div className="flex flex-col gap-5">
      <FormField
        control={form.control}
        name="treatmentId"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Treatment</FormLabel>
            <FormControl>
              <TreatmentInput
                value={field.value}
                onChange={field.onChange}
                treatments={treatments}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {!selectedTreatmentId && (
        <PopularTreatmentList
          treatments={treatments}
          onSelect={(treatmentId) => {
            form.setValue('treatmentId', treatmentId, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
        />
      )}

      <ReservationDoctorCard doctor={displayDoctor} />

      <FormField
        control={form.control}
        name="doctorId"
        render={({ field }) => <input type="hidden" {...field} />}
      />

      <FormField
        control={form.control}
        name="date"
        render={({ field }) => (
          <Input className="hidden" type="hidden" {...field} />
        )}
      />

      <ReservationDateTimeFields form={form} date={slot.date} />

      {selectedTreatment && (
        <FormField
          control={form.control}
          name="peripheralSetId"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <div className="flex items-center gap-2">
                <FormLabel>Peripheral Set</FormLabel>
                <PeripheralSetSeeder />
              </div>
              <FormControl>
                <PeripheralSetInput
                  value={field.value}
                  onChange={field.onChange}
                  peripheralSets={peripheralSets}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {rangeError && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
          {rangeError}
        </div>
      )}

      <FormField
        control={form.control}
        name="note"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <div className="flex items-center justify-between gap-3">
              <FormLabel>
                Quick Note <span className="text-gray-400">(Optional)</span>
              </FormLabel>
              <span className="text-xs text-gray-400">{note.length} / 200</span>
            </div>
            <FormControl>
              <Textarea
                placeholder="Type a message..."
                maxLength={200}
                className="min-h-[96px]"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <AttachedFilesInput form={form} />
    </div>
  );
};

export default TreatmentAndDentistForm;
