import type { StaffType } from '@repo/domain/db';
import type { StaffInfoFormType } from '@repo/schemas';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { Mail, Phone } from 'lucide-react';
import React from 'react';
import { type UseFormReturn, useWatch } from 'react-hook-form';

import AddressInput from '@/components/maps/AddressInput';
import SpecialistInput from '@/components/SpecialistInput';
import { UploadAvatar } from '@/components/UploadAvatar';

import StaffEmploymentTypeField from './StaffEmploymentTypeField';

type Props = {
  form: UseFormReturn<StaffInfoFormType>;
  isUpdate?: boolean;
  type?: StaffType;
};

const StaffInfoForm: React.FC<Props> = ({
  form,
  isUpdate,
  type = 'DOCTOR',
}) => {
  const [lat, long] = useWatch({
    control: form.control,
    name: ['lat', 'long'],
  });

  return (
    <div className="flex flex-col gap-5">
      <FormField
        control={form.control}
        name="file"
        render={({ field }) => (
          <FormItem className="mb-2">
            <FormControl>
              <UploadAvatar
                name="file"
                value={field.value}
                onChange={field.onChange}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <StaffEmploymentTypeField form={form} />
      <div className="flex gap-2">
        <FormField
          control={form.control}
          name="firstName"
          render={({ field }) => (
            <FormItem className="flex flex-col w-full">
              <FormLabel>First name</FormLabel>
              <FormControl>
                <Input placeholder="Enter first name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="lastName"
          render={({ field }) => (
            <FormItem className="flex flex-col w-full">
              <FormLabel>Last name</FormLabel>
              <FormControl>
                <Input placeholder="Enter last name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      {type === 'DOCTOR' && (
        <FormField
          control={form.control}
          name="specialistId"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Specialist</FormLabel>
              <FormControl>
                <SpecialistInput
                  key={field.name}
                  onChange={field.onChange}
                  value={field.value}
                  placeholder="Select specialty..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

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
      <FormField
        control={form.control}
        name="email"
        disabled={isUpdate}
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
        name="address"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Address</FormLabel>
            <FormControl>
              <AddressInput
                value={field.value}
                lat={lat}
                lng={long}
                onChange={field.onChange}
                onLocationChange={(location) => {
                  form.setValue('lat', location?.lat ?? null, {
                    shouldDirty: true,
                  });
                  form.setValue('long', location?.lng ?? null, {
                    shouldDirty: true,
                  });
                }}
                placeholder="Enter address..."
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default StaffInfoForm;

export { StaffInfoForm };
