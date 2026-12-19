import { SelectField } from '@/components/SelectField';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@repo/ui/components';
import { Armchair } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { useActivePeripheralSetLookup } from '../components/PeripheralSetSelector';
import type { PeripheralProductFormValues } from '../form-schema';

export function InitialUnitFields({
  form,
}: { form: UseFormReturn<PeripheralProductFormValues> }) {
  const { sets } = useActivePeripheralSetLookup();
  const assigned = Boolean(form.watch('units.0.peripheralSetId'));
  return (
    <>
      <FormField
        control={form.control}
        name="units.0.peripheralSetId"
        render={({ field }) => (
          <FormItem className="flex min-w-0 flex-col gap-2 space-y-0">
            <FormLabel>Assign to</FormLabel>
            <FormControl>
              <SelectField
                value={field.value || 'none'}
                onValueChange={(v) => {
                  field.onChange(v === 'none' ? '' : v);
                  if (v !== 'none')
                    form.setValue('status', 'ACTIVE', { shouldDirty: true });
                }}
                icon={
                  <Armchair className="size-4 shrink-0 text-grayish-blue" />
                }
                options={[
                  { value: 'none', label: 'Unassigned' },
                  ...sets.map((set) => ({ value: set.id, label: set.name })),
                ]}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="status"
        render={({ field }) => (
          <FormItem className="flex min-w-0 flex-col gap-2 space-y-0">
            <FormLabel>Status</FormLabel>
            <FormControl>
              <SelectField
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: 'DRAFT', label: 'Draft', disabled: assigned },
                  { value: 'ACTIVE', label: 'Active' },
                ]}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
