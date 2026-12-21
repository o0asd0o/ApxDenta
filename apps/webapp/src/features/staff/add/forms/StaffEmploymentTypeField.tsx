import type { StaffInfoFormType } from '@repo/schemas';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  RadioCardGroup,
  RadioCardIndicator,
  RadioCardItem,
} from '@repo/ui/components';
import React from 'react';
import type { UseFormReturn } from 'react-hook-form';

type Props = {
  form: UseFormReturn<StaffInfoFormType>;
};

const StaffEmploymentTypeField: React.FC<Props> = ({ form }) => {
  return (
    <FormField
      control={form.control}
      name="type"
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>Employment type</FormLabel>
          <FormControl>
            <RadioCardGroup
              className="grid-cols-2 text-sm"
              onValueChange={field.onChange}
              defaultValue={field.value}
            >
              <RadioCardItem value="FULL_TIME">
                <div className="flex items-center gap-3">
                  <RadioCardIndicator />
                  <span>Full Time</span>
                </div>
              </RadioCardItem>
              <RadioCardItem value="PART_TIME">
                <div className="flex items-center gap-3">
                  <RadioCardIndicator />
                  <span>Part Time</span>
                </div>
              </RadioCardItem>
            </RadioCardGroup>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default StaffEmploymentTypeField;
