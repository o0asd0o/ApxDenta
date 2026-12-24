import type { TreatmentFormType } from '@repo/schemas';
import {
  Button,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  RadioCardGroup,
  RadioCardIndicator,
  RadioCardItem,
  Textarea,
} from '@repo/ui/components';
import { Plus, Wrench } from 'lucide-react';
import React from 'react';
import { type UseFormReturn, useFieldArray } from 'react-hook-form';

import Tooth from '@/assets/tooth';
import MedicalComponentSeeder from '@/components/@seeders/MedicalComponentSeeder';
import { useCurrentIndexAction } from '@/components/dialog/stacked/StackProvider';

import MultipleVisitTrigger from '../../components/MultipleVisitTrigger';
import PriceAndDuration from '../../components/PriceAndDuration';
import TreatmentComponentRow from './TreatmentComponentRow';

type Props = {
  form: UseFormReturn<TreatmentFormType>;
};

const TreatmentBaseForm: React.FC<Props> = ({ form }) => {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'components',
  });

  const category = form.watch('category');

  const setCurrentIndex = useCurrentIndexAction('increment');

  return (
    <div className="flex min-w-0 divide-y divide-gray-200 flex-col gap-4">
      <div className="min-w-0 pb-4">
        <h2 className="font-medium mb-3">Basic info</h2>
        <div className="flex gap-5 flex-col">
          <FormField
            control={form.control}
            name="treatmentName"
            render={({ field }) => (
              <FormItem className="flex flex-col w-full">
                <FormLabel>Treatment name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter treatment name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Treatment Category</FormLabel>
                <FormControl>
                  <RadioCardGroup
                    className="grid-cols-2 text-sm"
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <RadioCardItem value="MEDICAL_SERVICE">
                      <div className="flex items-center gap-3">
                        <RadioCardIndicator />
                        <span className="inline-block xs:hidden text-[0.8125rem]">
                          Medical
                        </span>
                        <span className="hidden xs:inline-block">
                          Medical Service
                        </span>
                      </div>
                    </RadioCardItem>
                    <RadioCardItem value="COSMETIC_SERVICE">
                      <div className="flex items-center gap-3">
                        <RadioCardIndicator />
                        <span className="inline-block xs:hidden text-[0.8125rem]">
                          Cosmetic
                        </span>
                        <span className="hidden xs:inline-block">
                          Cosmetic Service
                        </span>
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
            name="description"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="relative">
                  Treatment Description
                  <span className="absolute right-0 top-0 text-xs text-gray-500">
                    {field.value?.length || 0}/300
                  </span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Description"
                    rows={4}
                    {...field}
                    onChange={(e) => {
                      if (e.target.value.length > 300) {
                        e.target.value = e.target.value.slice(0, 300);
                      }

                      field.onChange(e);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <MultipleVisitTrigger
            form={form}
            onClick={() => setCurrentIndex(1)}
          />
        </div>
      </div>
      {!!category && (
        <div className="flex min-w-0 flex-col gap-4 divide-y divide-gray-200">
          <PriceAndDuration form={form} />
          {fields.length > 0 && (
            <div className="flex min-w-0 flex-col gap-6">
              <div className="flex gap-2">
                <div className="relative size-10 shrink-0 p-2 bg-accent rounded-sm text-gray-500">
                  <Tooth />
                  <Wrench
                    strokeWidth={2.5}
                    className="absolute size-3.5 p-px bottom-[7px] right-[5px] transform scale-x-[-1] bg-accent rounded-full"
                  />
                </div>

                <div className="flex min-w-0 flex-col">
                  <h3 className="text-black text-base font-medium">
                    Components used <MedicalComponentSeeder />
                  </h3>
                  <span className="text-gray-500 text-xs">
                    Every part/component used for patient&apos;s treatment
                  </span>
                </div>
              </div>
              <div className="flex min-w-0 flex-col gap-4">
                {fields.map((field, index) => (
                  <TreatmentComponentRow
                    key={field.id}
                    form={form}
                    index={index}
                    canRemove={fields.length > 1}
                    onRemove={() => remove(index)}
                  />
                ))}
                <div>
                  <Button
                    variant="outline"
                    className="gap-2 border-dashed w-full"
                    type="button"
                    onClick={() =>
                      append({ id: '', quantity: 1, free: false, freeUpTo: 0 })
                    }
                  >
                    <Plus className="size-4" />
                    Add Component
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TreatmentBaseForm;
