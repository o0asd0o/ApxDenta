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

const OralHygieneHistoryFields: React.FC<Props> = ({ form }) => {
  return (
    <>
      <FormField
        control={form.control}
        name="lastDentalVisit"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel className="text-sm font-semibold">
              1. When was your last dental visit?
            </FormLabel>
            <FormControl>
              <RadioCardGroup
                className="grid-cols-2 text-sm"
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <RadioCardItem value="LESS_THAN_3_MONTHS">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>&lt; 3 months ago</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="LESS_THAN_6_MONTHS">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>&lt; 6 months ago</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="A_YEAR_AGO">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>About a year ago</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="DONT_REMEMBER">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Don't remember</span>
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
        name="dentalCareStart"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel className="text-sm font-semibold">
              2. When did you start dental care?
            </FormLabel>
            <FormControl>
              <RadioCardGroup
                className="grid-cols-2 text-sm"
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <RadioCardItem value="TEENAGER">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>As a teenager</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="ABOUT_20">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Around 20 y/o</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="ABOUT_30">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>Around 30 y/o</span>
                  </div>
                </RadioCardItem>
                <RadioCardItem value="AFTER_30">
                  <div className="flex items-center gap-3">
                    <RadioCardIndicator />
                    <span>After 30 y/o</span>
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

export default OralHygieneHistoryFields;
