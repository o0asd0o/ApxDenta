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

import type { OralHygieneHabitsFormValues } from '../../components/__types';
import OralHygieneChoiceFields from './OralHygieneChoiceFields';

export { answerOptions } from './oralHygieneAnswerOptions';

type Props = {
  form: UseFormReturn<OralHygieneHabitsFormValues>;
};

const OralHygieneHabitsForm: React.FC<Props> = ({ form }) => {
  return (
    <div className="flex flex-col gap-6">
      <OralHygieneChoiceFields form={form} />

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
    </div>
  );
};

export { OralHygieneHabitsForm };

export default OralHygieneHabitsForm;
