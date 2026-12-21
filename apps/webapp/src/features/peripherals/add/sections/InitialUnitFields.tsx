import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@repo/ui/components';
import { Armchair } from 'lucide-react';
import type React from 'react';
import { useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { SelectField } from '@/components/SelectField';
import {
  formatPeripheralSetSubtitle,
  formatPeripheralSetTriggerMeta,
  getAmbiguousPeripheralSetIds,
} from '@/lib/peripheral-set-display';

import { useActivePeripheralSetLookup } from '../components/PeripheralSetSelector';
import type { PeripheralProductFormValues } from '../form-schema';

type Props = {
  form: UseFormReturn<PeripheralProductFormValues>;
};

export const InitialUnitFields: React.FC<Props> = ({ form }) => {
  const { sets } = useActivePeripheralSetLookup();

  const ambiguousIds = useMemo(
    () => getAmbiguousPeripheralSetIds(sets),
    [sets],
  );

  const duplicateNames = useMemo(() => {
    const counts = new Map<string, number>();

    for (const set of sets) {
      const key = set.name.trim().toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    return new Set(
      Array.from(counts.entries())
        .filter(([, count]) => count > 1)
        .map(([key]) => key),
    );
  }, [sets]);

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
                  ...sets.map((set) => {
                    const showShortId = ambiguousIds.has(set.id);

                    const hasDuplicateName = duplicateNames.has(
                      set.name.trim().toLowerCase(),
                    );

                    if (hasDuplicateName) {
                      return {
                        value: set.id,
                        label: `${set.name} (${formatPeripheralSetSubtitle(
                          set,
                          {
                            maxUnits: 1,
                            showShortId,
                          },
                        )})`,
                      };
                    }

                    const meta = formatPeripheralSetTriggerMeta(set, {
                      showShortId,
                    });

                    return {
                      value: set.id,
                      label: meta ? `${set.name} (${meta})` : set.name,
                    };
                  }),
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
};

export default InitialUnitFields;
