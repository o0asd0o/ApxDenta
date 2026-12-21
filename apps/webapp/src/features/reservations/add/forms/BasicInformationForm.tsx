import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  RadioCardGroup,
  RadioCardIndicator,
  RadioCardItem,
} from '@repo/ui/components';
import { Mail, Phone } from 'lucide-react';
import React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import type { BasicInformationFormValues } from '../../components/__types';
import type { Patient } from '../../components/types';
import BasicInformationPatientField from './BasicInformationPatientField';

type Props = {
  form: UseFormReturn<BasicInformationFormValues>;
  patients: Patient[];
  onPatientPrefill?: (patient: Patient) => void;
};

const BasicInformationForm: React.FC<Props> = ({
  form,
  patients,
  onPatientPrefill,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <BasicInformationPatientField
        form={form}
        patients={patients}
        onPatientPrefill={onPatientPrefill}
      />

      <div className="grid grid-cols-1 gap-3 xs:grid-cols-2">
        <FormField
          control={form.control}
          name="age"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Age</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="Age"
                  {...field}
                  onChange={(event) => {
                    field.onChange(
                      event.target.value
                        ? Number(event.target.value)
                        : undefined,
                    );
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="gender"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Gender</FormLabel>
              <FormControl>
                <RadioCardGroup
                  className="grid-cols-2 text-sm"
                  onValueChange={field.onChange}
                  value={field.value}
                >
                  <RadioCardItem value="MALE">
                    <div className="flex items-center gap-3">
                      <RadioCardIndicator />
                      <span>Male</span>
                    </div>
                  </RadioCardItem>
                  <RadioCardItem value="FEMALE">
                    <div className="flex items-center gap-3">
                      <RadioCardIndicator />
                      <span>Female</span>
                    </div>
                  </RadioCardItem>
                </RadioCardGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="email"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input
                {...field}
                placeholder="youremail@example.com"
                type="email"
                icon={<Mail className="size-4" />}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="phoneNumber"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Phone Number</FormLabel>
            <FormControl>
              <Input
                masked
                type="tel"
                {...field}
                icon={<Phone className="size-4" />}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export { BasicInformationForm };

export default BasicInformationForm;
