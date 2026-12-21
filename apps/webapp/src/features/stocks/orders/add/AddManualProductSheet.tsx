import { zodResolver } from '@hookform/resolvers/zod';
import type { StockCategory } from '@repo/schemas';
import { Form } from '@repo/ui/components';
import React, { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';

import {
  createManualProductFormSchema,
  type ManualProductFormValues,
} from './AddManualProductSheetSchema';
import ManualProductFields from './ManualProductFields';
import type { OrderLine } from './order-line';

export { getManualOrderLineKey } from './AddManualProductSheetSchema';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialName?: string;
  existingKeys?: ReadonlySet<string>;
  onAdd: (line: OrderLine) => void;
};

export const AddManualProductSheet: React.FC<Props> = ({
  open,
  onOpenChange,
  initialName = '',
  existingKeys,
  onAdd,
}) => {
  const schema = useMemo(
    () => createManualProductFormSchema(existingKeys),
    [existingKeys],
  );

  const form = useForm<ManualProductFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(schema),
    defaultValues: {
      stockName: initialName,
      sku: '',
      category: '',
      unit: '',
      quantity: 1,
      unitCost: '0',
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      stockName: initialName,
      sku: '',
      category: '',
      unit: '',
      quantity: 1,
      unitCost: '0',
    });
  }, [open, initialName, form]);

  const quantity = form.watch('quantity') ?? 1;
  const unitCostRaw = form.watch('unitCost') ?? '0';
  const unit = form.watch('unit') ?? '';
  const parsedCost = unitCostRaw.trim() === '' ? 0 : Number(unitCostRaw);

  const lineTotal =
    Number.isFinite(parsedCost) && parsedCost > 0 ? quantity * parsedCost : 0;

  const submit = form.handleSubmit((values) => {
    const unitCost =
      values.unitCost.trim() === '' ? 0 : Number(values.unitCost);

    onAdd({
      id: crypto.randomUUID(),
      stockName: values.stockName,
      sku: values.sku,
      category: values.category as StockCategory,
      unit: values.unit || undefined,
      quantity: values.quantity,
      unitCost,
    });
    onOpenChange(false);
  });

  return (
    <Form {...form}>
      <DialogDrawer
        open={open}
        setOpen={onOpenChange}
        title="Enter product manually"
        onSubmit={(event) => {
          event.stopPropagation();
          void submit(event);
        }}
        footer={
          <SheetFormActions
            submitLabel="Add product"
            submitDisabled={form.formState.isSubmitting}
          />
        }
      >
        <ManualProductFields form={form} unit={unit} lineTotal={lineTotal} />
      </DialogDrawer>
    </Form>
  );
};

export default AddManualProductSheet;
