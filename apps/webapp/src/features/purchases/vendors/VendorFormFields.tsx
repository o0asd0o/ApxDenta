'use client';

import type { CreateVendorInput } from '@repo/schemas';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { Building2, Mail, Phone, Tag, User } from 'lucide-react';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import AddressInput from '@/components/maps/AddressInput';

type Props = {
  form: UseFormReturn<CreateVendorInput>;
};

const VendorFormFields: React.FC<Props> = ({ form }) => {
  return (
    <div className="@container flex flex-col gap-4">
      <div className="grid gap-x-2 gap-y-4 @min-[21rem]:grid-cols-[minmax(0,1fr)_8.5rem]">
        <FormField
          control={form.control}
          name="name"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>Vendor name</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter vendor name"
                  icon={<Building2 className="size-4" />}
                  hasError={fieldState.invalid}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="shortName"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>Short name</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g. MDS"
                  icon={<Tag className="size-4" />}
                  hasError={fieldState.invalid}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="contactPerson"
        render={({ field, fieldState }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Contact person</FormLabel>
            <FormControl>
              <Input
                placeholder="Enter contact person"
                icon={<User className="size-4" />}
                hasError={fieldState.invalid}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="email"
        render={({ field, fieldState }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input
                type="email"
                placeholder="Enter email address"
                icon={<Mail className="size-4" />}
                hasError={fieldState.invalid}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="contactNumber"
        render={({ field, fieldState }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Phone Number</FormLabel>
            <FormControl>
              <Input
                masked
                type="tel"
                placeholder="Enter phone number"
                icon={<Phone className="size-4" />}
                hasError={fieldState.invalid}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="address"
        render={({ field, fieldState }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Address</FormLabel>
            <FormControl>
              <AddressInput
                value={field.value}
                onChange={field.onChange}
                hasError={fieldState.invalid}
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

export default VendorFormFields;
