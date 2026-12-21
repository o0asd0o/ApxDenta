import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Form } from '@repo/ui/components';
import { Plus } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { type UseFormReturn, useForm } from 'react-hook-form';
import type { z } from 'zod';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';
import { cn } from '@/lib/utils';

import { peripheralFieldStyles } from '../components/PeripheralFormLayout';
import { generateIdentifierSuggestions } from '../form-helpers';
import {
  type PeripheralProductEditFormValues,
  type PeripheralProductFormUnit,
  addUnitFormSchema,
} from '../form-schema';
import { UnitRow } from './UnitRow';

type Props = {
  productForm: UseFormReturn<PeripheralProductEditFormValues>;
  savedUnits: ReadonlyArray<{ identifier: string }>;
  disabled?: boolean;
  onAdd: (unit: PeripheralProductFormUnit) => void;
};

export const AddUnitSheet: React.FC<Props> = ({
  productForm,
  savedUnits,
  disabled,
  onAdd,
}) => {
  const [open, setOpen] = useState(false);

  const reserved = new Set(
    [...savedUnits, ...productForm.getValues('units')].map((unit) =>
      unit.identifier.trim().toLowerCase(),
    ),
  );

  const form = useForm<z.input<ReturnType<typeof addUnitFormSchema>>>({
    resolver: zodResolver(addUnitFormSchema(reserved)),
  });

  const handleOpenChange = (next: boolean) => {
    if (next) {
      const identifier = generateIdentifierSuggestions(
        productForm.getValues('sku'),
        reserved.size + 1,
      ).find((candidate) => !reserved.has(candidate.toLowerCase()));

      form.reset({
        units: [
          {
            identifier: identifier ?? '',
            serialNumber: '',
            barcode: '',
            peripheralSetId: '',
            lifecycleStatus: 'ACTIVE',
          },
        ],
      });
    }

    setOpen(next);
  };

  const submit = form.handleSubmit(({ units: [unit] }) => {
    onAdd(unit);
    setOpen(false);
  });

  return (
    <DialogDrawer
      title="Add unit"
      open={open}
      setOpen={handleOpenChange}
      trigger={
        <Button
          type="button"
          variant="outline"
          className="gap-1.5"
          disabled={disabled}
        >
          <Plus className="size-4" aria-hidden />
          Add unit
        </Button>
      }
      onSubmit={(event) => {
        event.stopPropagation();
        void submit(event);
      }}
      footer={
        <SheetFormActions
          submitLabel="Add unit"
          submitDisabled={disabled || form.formState.isSubmitting}
        />
      }
    >
      <Form {...form}>
        <div
          className={cn(
            'flex min-w-0 flex-col gap-5 py-2 [&_label]:block [&_label]:font-medium',
            peripheralFieldStyles,
          )}
        >
          <div className="min-w-0">
            <h3 className="break-words text-base font-semibold">
              {productForm.getValues('name')}
            </h3>
            <p className="break-words text-xs text-muted-foreground">
              {productForm.getValues('sku')}
            </p>
          </div>
          <UnitRow index={0} />
          <p className="text-xs text-muted-foreground">
            Save the product to keep this unit.
          </p>
        </div>
      </Form>
    </DialogDrawer>
  );
};

export default AddUnitSheet;
