import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@repo/ui/components';
import React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import type { BasicInformationFormValues } from '../../components/__types';
import type { Patient } from '../../components/types';
import PatientNameInput from '../components/PatientNameInput';

type Props = {
  form: UseFormReturn<BasicInformationFormValues>;
  patients: Patient[];
  onPatientPrefill?: (patient: Patient) => void;
};

const BasicInformationPatientField: React.FC<Props> = ({
  form,
  patients,
  onPatientPrefill,
}) => {
  const selectedPatientId = form.watch('patientId');

  const clearPatientDetails = () => {
    form.setValue('email', '', {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue('phoneNumber', '', {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue('age', undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue('gender', undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <>
      <FormField
        control={form.control}
        name="patientName"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Patient name</FormLabel>
            <FormControl>
              <PatientNameInput
                patients={patients}
                value={field.value}
                selectedPatientId={selectedPatientId}
                onNameChange={(name) => {
                  form.setValue('patientId', '', {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  clearPatientDetails();
                  field.onChange(name);
                }}
                onPatientSelect={(patient) => {
                  form.setValue('patientId', patient.id, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  form.setValue('patientName', patient.name, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  form.setValue('email', patient.email ?? '', {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  form.setValue('phoneNumber', patient.phoneNumber ?? '', {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  form.setValue('age', patient.age, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  form.setValue('gender', patient.gender, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  onPatientPrefill?.(patient);
                }}
                onPatientClear={() => {
                  form.setValue('patientId', '', {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  form.setValue('patientName', '', {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  clearPatientDetails();
                }}
                placeholder="Search or enter patient name"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="patientId"
        render={({ field }) => <input type="hidden" {...field} />}
      />
    </>
  );
};

export default BasicInformationPatientField;
