import { zodResolver } from '@hookform/resolvers/zod';
import { peripheralSetCreateSchema } from '@repo/schemas';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Textarea,
} from '@repo/ui/components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';
import { cn } from '@/lib/utils';

import { invalidatePeripheralSetActivityQueries } from '../__common/queries';
import type { PeripheralSetDetail, SetUnit } from '../__set-types';
import { peripheralFieldStyles } from '../add/components/PeripheralFormLayout';
import { AssignUnitsSheet } from './AssignUnitsSheet';
import { PeripheralSetUnitAssignment } from './PeripheralSetUnitAssignment';

const fields = peripheralSetCreateSchema.pick({
  name: true,
  description: true,
});

type Props = {
  detail?: PeripheralSetDetail;
  onClose: () => void | Promise<void>;
};

export const PeripheralSetEditor: React.FC<Props> = ({ detail, onClose }) => {
  const trpc = useTRPC();
  const { dismiss, drawerProps } = useSheetDismiss(onClose);
  const [assigning, setAssigning] = useState(false);
  const queryClient = useQueryClient();
  const [original] = useState(() => detail?.assignedUnits ?? []);
  const [units, setUnits] = useState<SetUnit[]>(original);

  const form = useForm({
    mode: 'onChange',
    resolver: zodResolver(fields),
    defaultValues: {
      name: detail?.name ?? '',
      description: detail?.description ?? '',
    },
  });

  const create = useMutation(
    trpc.peripherals.createPeripheralSet.mutationOptions(),
  );

  const update = useMutation(
    trpc.peripherals.updatePeripheralSet.mutationOptions(),
  );

  const busy = form.formState.isSubmitting;
  const ids = new Set(units.map((unit) => unit.id));

  const changed =
    ids.size !== original.length || original.some((unit) => !ids.has(unit.id));

  const submit = form.handleSubmit(async ({ name, description }) => {
    try {
      if (detail) {
        const baseUpdate = {
          id: detail.id,
          name,
          description: description || null,
        };

        await update.mutateAsync(
          changed ? { ...baseUpdate, unitIds: [...ids] } : baseUpdate,
        );
      } else {
        await create.mutateAsync({
          name,
          description: description || undefined,
          unitIds: [...ids],
        });
      }

      await invalidatePeripheralSetActivityQueries(queryClient, trpc);
      toast.success(
        detail ? 'Peripheral set updated' : 'Peripheral set created',
      );
      dismiss();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Could not save this peripheral set.',
      );
    }
  });

  if (assigning) {
    return (
      <AssignUnitsSheet
        selected={ids}
        onClose={() => setAssigning(false)}
        onAdd={(added) => {
          setUnits([...units, ...added]);
          setAssigning(false);
        }}
      />
    );
  }

  return (
    <Form {...form}>
      <DialogDrawer
        {...drawerProps}
        busy={busy}
        title={detail ? 'Edit Peripheral Set' : 'New Peripheral Set'}
        onSubmit={submit}
        footer={
          <SheetFormActions
            submitLabel="Save"
            busy={busy}
            loadingText="Saving…"
            submitDisabled={
              !form.formState.isValid ||
              (!!detail && !form.formState.isDirty && !changed)
            }
          />
        }
      >
        <div
          className={cn(
            'flex min-w-0 flex-col gap-6 py-2 [&_label]:block [&_label]:text-xs [&_label]:font-medium [&_section+section]:border-t [&_section+section]:pt-6',
            peripheralFieldStyles,
          )}
        >
          <section className="flex flex-col gap-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2 space-y-0">
                  <FormLabel>Set name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter a set name"
                      autoComplete="off"
                      disabled={busy}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2 space-y-0">
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      className="min-h-24 resize-y"
                      placeholder="Enter a description"
                      disabled={busy}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </section>
          <PeripheralSetUnitAssignment
            units={units}
            original={original}
            onChange={setUnits}
            onAssign={() => setAssigning(true)}
            disabled={busy}
          />
        </div>
      </DialogDrawer>
    </Form>
  );
};

export default PeripheralSetEditor;
