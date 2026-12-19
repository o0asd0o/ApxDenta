import { SelectField } from '@/components/SelectField';
import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { zodResolver } from '@hookform/resolvers/zod';
import { type StockCategory, stockCategorySchema } from '@repo/schemas';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  SheetClose,
} from '@repo/ui/components';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { STOCK_CATEGORY_OPTIONS, formatStockCurrency } from '../../__helpers';
import { StockQuantityStepper } from '../../components/StockQuantityStepper';
import type { OrderLine } from './CreateStockOrder';

export const getManualOrderLineKey = (sku: string, stockName: string) =>
  `${sku.trim().toLowerCase()}::${stockName.trim().toLowerCase()}`;

const createManualProductFormSchema = (existingKeys?: ReadonlySet<string>) =>
  z
    .object({
      stockName: z.string().trim().min(1, 'Stock name is required'),
      sku: z.string().trim().min(1, 'SKU is required'),
      category: z
        .string()
        .min(1, 'Category is required')
        .refine(
          (val) => stockCategorySchema.safeParse(val).success,
          'Category is required',
        ),
      unit: z.string().trim(),
      quantity: z.number().int().min(1, 'Quantity must be at least 1'),
      unitCost: z
        .string()
        .trim()
        .refine((val) => {
          if (val === '') return true;
          const n = Number(val);
          return Number.isFinite(n) && n >= 0;
        }, 'Unit cost must be a non-negative number'),
    })
    .superRefine((values, ctx) => {
      const duplicateKey = getManualOrderLineKey(values.sku, values.stockName);
      if (existingKeys?.has(duplicateKey)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sku'],
          message: 'This product name and SKU are already in the order.',
        });
      }
    });

type ManualProductFormValues = z.infer<
  ReturnType<typeof createManualProductFormSchema>
>;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialName?: string;
  existingKeys?: ReadonlySet<string>;
  onAdd: (line: OrderLine) => void;
};

export function AddManualProductSheet({
  open,
  onOpenChange,
  initialName = '',
  existingKeys,
  onAdd,
}: Props) {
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
          // Portal events still bubble to the parent order form in React.
          event.stopPropagation();
          void submit(event);
        }}
        footer={
          <>
            <SheetClose asChild>
              <Button type="button" variant="ghost" className="min-w-24">
                Cancel
              </Button>
            </SheetClose>
            <Button
              type="submit"
              className="min-w-28"
              disabled={form.formState.isSubmitting}
            >
              Add product
            </Button>
          </>
        }
      >
        <div className="flex min-w-0 flex-col gap-5 py-2 [&_input]:rounded-md [&_input]:text-sm [&_input:not(:focus):not([aria-invalid=true])]:border-border [&_label]:text-xs [&_label]:font-medium">
          <p className="text-xs text-muted-foreground">
            Add an item that is not yet listed in your stock inventory.
          </p>

          <FormField
            control={form.control}
            name="stockName"
            render={({ field, fieldState }) => (
              <FormItem className="flex flex-col space-y-2">
                <FormLabel>Product name *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="e.g. Composite Resin A2"
                    autoComplete="off"
                    hasError={fieldState.invalid}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sku"
            render={({ field, fieldState }) => (
              <FormItem className="flex flex-col space-y-2">
                <FormLabel>SKU *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="e.g. CR-A2-001"
                    autoComplete="off"
                    hasError={fieldState.invalid}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem className="flex flex-col space-y-2">
                <FormLabel>Category *</FormLabel>
                <FormControl>
                  <SelectField
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder="Select category"
                    options={STOCK_CATEGORY_OPTIONS}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="unit"
            render={({ field }) => (
              <FormItem className="flex flex-col space-y-2">
                <FormLabel>Unit</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? ''}
                    placeholder="Optional (e.g. pcs, box, ml)"
                    autoComplete="off"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem className="flex flex-col space-y-2">
                  <FormLabel>Order quantity *</FormLabel>
                  <div>
                    <StockQuantityStepper
                      min={1}
                      value={field.value}
                      onChange={field.onChange}
                      unitLabel={unit.trim() || undefined}
                    />
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="unitCost"
              render={({ field, fieldState }) => (
                <FormItem className="flex flex-col space-y-2">
                  <FormLabel>Unit cost *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      min={0}
                      step="0.01"
                      enableStepper={false}
                      icon={<span>$</span>}
                      inputClassName="pl-7"
                      hasError={fieldState.invalid}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {lineTotal > 0 && (
            <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
              <span className="text-muted-foreground">Line subtotal</span>
              <span className="font-semibold tabular-nums">
                {formatStockCurrency(lineTotal)}
              </span>
            </div>
          )}
        </div>
      </DialogDrawer>
    </Form>
  );
}
