import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
            <Select
              value={field.value || 'none'}
              onValueChange={(v) => {
                field.onChange(v === 'none' ? '' : v);
                if (v !== 'none')
                  form.setValue('status', 'ACTIVE', { shouldDirty: true });
              }}
            >
              <FormControl>
                <SelectTrigger
                  className="text-left [&>span]:flex-1 [&>svg]:shrink-0"
                  icon={<Armchair className="size-4 text-grayish-blue" />}
                >
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {sets.map((set) => (
                  <SelectItem key={set.id} value={set.id}>
                    {set.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="DRAFT" disabled={assigned}>
                  Draft
                </SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
