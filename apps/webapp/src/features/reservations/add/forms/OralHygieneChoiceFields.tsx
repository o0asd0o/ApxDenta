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
import { answerOptions } from './oralHygieneAnswerOptions';

type Props = {
  form: UseFormReturn<OralHygieneHabitsFormValues>;
};

const OralHygieneChoiceFields: React.FC<Props> = ({ form }) => {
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
                {answerOptions.lastDentalVisit.map(([value, label]) => (
                  <RadioCardItem key={value} value={value}>
                    <div className="flex items-center gap-3">
                      <RadioCardIndicator />
                      <span>{label}</span>
                    </div>
                  </RadioCardItem>
                ))}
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
                {answerOptions.dentalCareStart.map(([value, label]) => (
                  <RadioCardItem key={value} value={value}>
                    <div className="flex items-center gap-3">
                      <RadioCardIndicator />
                      <span>{label}</span>
                    </div>
                  </RadioCardItem>
                ))}
              </RadioCardGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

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
                {answerOptions.washTeethFrequency.map(([value, label]) => (
                  <RadioCardItem key={value} value={value}>
                    <div className="flex items-center gap-3">
                      <RadioCardIndicator />
                      <span>{label}</span>
                    </div>
                  </RadioCardItem>
                ))}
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
                {answerOptions.oralHygieneDuration.map(([value, label]) => (
                  <RadioCardItem key={value} value={value}>
                    <div className="flex items-center gap-3">
                      <RadioCardIndicator />
                      <span>{label}</span>
                    </div>
                  </RadioCardItem>
                ))}
              </RadioCardGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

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
                {answerOptions.changeToothBrushFrequency.map(
                  ([value, label]) => (
                    <RadioCardItem key={value} value={value}>
                      <div className="flex items-center gap-3">
                        <RadioCardIndicator />
                        <span>{label}</span>
                      </div>
                    </RadioCardItem>
                  ),
                )}
              </RadioCardGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

export default OralHygieneChoiceFields;
