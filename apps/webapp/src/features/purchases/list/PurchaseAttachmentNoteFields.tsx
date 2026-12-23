'use client';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Textarea,
} from '@repo/ui/components';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import {
  AssetUpload,
  type AssetFile,
} from '@/components/inventory/AssetUpload';

import type {
  PurchaseFormOutput,
  PurchaseFormValues,
} from './purchase-form-schema';

type Props = {
  form: UseFormReturn<PurchaseFormValues, unknown, PurchaseFormOutput>;
  initialAttachment: AssetFile | null;
  disabled: boolean;
  onUploading: (busy: boolean) => void;
};

const PurchaseAttachmentNoteFields: React.FC<Props> = ({
  form,
  initialAttachment,
  disabled,
  onUploading,
}) => {
  return (
    <>
      <FormField
        control={form.control}
        name="attachmentId"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Receipt / Invoice attachment</FormLabel>
            <FormControl>
              <AssetUpload
                document
                disabled={disabled}
                initial={initialAttachment}
                onChange={field.onChange}
                onUploading={onUploading}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="note"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Note</FormLabel>
            <FormControl>
              <Textarea
                className="min-h-20"
                placeholder="Enter note..."
                value={field.value ?? ''}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

export default PurchaseAttachmentNoteFields;
