import {
  Button,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { Trash2 } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { PeripheralSetSelector } from '../components/PeripheralSetSelector';
import type { PeripheralProductFormValues } from '../form-schema';

type Props = {
  index: number;
  savedSet?: { name: string; isActive: boolean } | null;
  isDuplicate?: boolean;
  disabled?: boolean;
  onRemove?: () => void;
};

export function UnitRow({
  index,
  savedSet,
  isDuplicate,
  disabled,
  onRemove,
}: Props) {
  const form = useFormContext<Pick<PeripheralProductFormValues, 'units'>>();
  const assigned = Boolean(form.watch(`units.${index}.peripheralSetId`));
  return (
    <fieldset className="grid min-w-0 gap-4 md:grid-cols-2 [&+fieldset]:border-t [&+fieldset]:pt-5">
      <legend className="sr-only">Unit {index + 1}</legend>
      {onRemove && (
        <div className="flex items-center justify-between md:col-span-2">
          <h3 className="text-sm font-semibold">Unit {index + 1}</h3>
          <Button
            type="button"
            variant="ghost"
            onClick={onRemove}
            disabled={disabled}
            aria-label={`Remove unit ${index + 1}`}
            className="-mr-2 gap-1.5 px-2 py-1 text-xs text-muted-foreground hover:bg-red-50 hover:text-destructive"
          >
            <Trash2 className="size-3.5" aria-hidden />
            Remove
          </Button>
        </div>
      )}
      <FormField
        control={form.control}
        name={`units.${index}.identifier`}
        render={({ field, fieldState }) => (
          <FormItem className="min-w-0 md:col-span-2">
            <FormLabel>Identifier</FormLabel>
            <FormControl>
              <Input
                {...field}
                disabled={disabled}
                placeholder="Ex DRL-001"
                autoComplete="off"
                hasError={isDuplicate || fieldState.invalid}
              />
            </FormControl>
            <FormMessage>
              {isDuplicate ? 'Use a unique identifier for each unit.' : null}
            </FormMessage>
          </FormItem>
        )}
      />
      {(['serialNumber', 'barcode'] as const).map((key) => (
        <FormField
          key={key}
          control={form.control}
          name={`units.${index}.${key}`}
          render={({ field }) => (
            <FormItem className="min-w-0">
              <FormLabel>
                {key === 'serialNumber' ? 'Serial number' : 'Barcode'}
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ''}
                  disabled={disabled}
                  autoComplete="off"
                  placeholder="Optional"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ))}
      <FormField
        control={form.control}
        name={`units.${index}.peripheralSetId`}
        render={({ field }) => (
          <FormItem className="flex min-w-0 flex-col gap-2 space-y-0">
            <FormLabel>Assign to</FormLabel>
            <FormControl>
              <PeripheralSetSelector
                value={field.value ?? ''}
                savedSet={savedSet}
                onChange={(value) => {
                  field.onChange(value);
                  if (value)
                    form.setValue(`units.${index}.lifecycleStatus`, 'ACTIVE', {
                      shouldDirty: true,
                    });
                }}
                disabled={disabled}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`units.${index}.lifecycleStatus`}
        render={({ field }) => (
          <FormItem className="flex min-w-0 flex-col gap-2 space-y-0">
            <FormLabel>Status</FormLabel>
            <Select
              value={field.value ?? 'ACTIVE'}
              disabled={disabled}
              onValueChange={field.onChange}
            >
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
    </fieldset>
  );
}
