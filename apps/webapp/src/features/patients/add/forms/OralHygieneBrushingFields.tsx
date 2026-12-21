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

const OralHygieneBrushingFields: React.FC<Props> = ({ form }) => {
  return (
    <>
      <FormField
        control={form.control}
        name="washTeethFrequency"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel className="text-sm font-semibold">
              3. How often do you brush your teeth daily?
            </FormLabel>
            <FormControl>
              <RadioCardGroup
                className="grid-cols-2 text-sm"
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <RadioCardItem value="NEVER">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Never</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="ONCE">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Once</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="TWICE">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Twice</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="MORE_THAN_THRICE">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>3+ times</span>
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
        name="oralHygieneDuration"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel className="text-sm font-semibold">
              4. How long do you brush your teeth?
            </FormLabel>
            <FormControl>
              <RadioCardGroup
                className="grid-cols-2 text-sm"
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <RadioCardItem value="AROUND_1_MINUTE">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>~1 minute</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="ABOUNT_2_MINUTES">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>~2 minutes</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="MORE_THAN_2_MINUTES">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>&gt; 2 minutes</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="I_DONT_KNOW">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>I don't know</span>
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

export default OralHygieneBrushingFields;
