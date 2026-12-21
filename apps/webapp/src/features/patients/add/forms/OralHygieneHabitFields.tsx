import type { PatientOralHygieneFormType } from '@repo/schemas';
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
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

type Props = {
  form: UseFormReturn<PatientOralHygieneFormType, any, any>;
};

const OralHygieneHabitFields: React.FC<Props> = ({ form }) => {
  return (
    <>
      <FormField
        control={form.control}
        name="changeToothBrushFrequency"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel className="text-sm font-semibold">
              5. How often do you change your toothbrush?
            </FormLabel>
            <FormControl>
              <RadioCardGroup
                className="grid-cols-2 text-sm"
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <RadioCardItem value="EVERY_3_MONTHS">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Every 3 months</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="EVERY_6_MONTHS">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Every 6 months</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="EVERY_YEAR">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Every year</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="AS_OCCUR">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>As needed</span>
                  </div>
                </RadioCardItem>
              </RadioCardGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="usingMouthWash"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel className="text-sm font-semibold">
              6. Do you use mouthwash?
            </FormLabel>
            <FormControl>
              <RadioCardGroup
                className="grid-cols-2 text-sm"
                onValueChange={(value) => field.onChange(value === 'YES')}
                defaultValue={field.value ? 'YES' : 'NO'}
              >
                <RadioCardItem value="YES">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Yes</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="NO">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>No</span>
                  </div>
                </RadioCardItem>
              </RadioCardGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="usingDentalFloss"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel className="text-sm font-semibold">
              7. Do you use dental floss?
            </FormLabel>
            <FormControl>
              <RadioCardGroup
                className="grid-cols-2 text-sm"
                onValueChange={(value) => field.onChange(value === 'YES')}
                defaultValue={field.value ? 'YES' : 'NO'}
              >
                <RadioCardItem value="YES">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Yes</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="NO">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>No</span>
                  </div>
                </RadioCardItem>
              </RadioCardGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

export default OralHygieneHabitFields;
