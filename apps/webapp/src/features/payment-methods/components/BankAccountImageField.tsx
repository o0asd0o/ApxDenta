import {
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from '@repo/ui/components';
import type React from 'react';
import type { Control } from 'react-hook-form';

import { AssetUpload } from '@/components/inventory/AssetUpload';

import type { BankAccountPaymentMethod } from '../__types';
import type { BankAccountFormValues } from './bankAccountFormSchema';

type Props = {
  control: Control<BankAccountFormValues>;
  account?: BankAccountPaymentMethod;
  busy: boolean;
  onUploading: (busy: boolean) => void;
};

export const BankAccountImageField: React.FC<Props> = ({
  control,
  account,
  busy,
  onUploading,
}) => {
  return (
    <FormField
      control={control}
      name="imageId"
      render={({ field }) => (
        <FormItem className="space-y-2">
          <FormLabel className="text-sm font-medium">
            Bank logo or QR image{' '}
            <span className="font-normal text-slate-500">(optional)</span>
          </FormLabel>
          <AssetUpload
            initial={account?.image}
            disabled={busy}
            onUploading={onUploading}
            onChange={(nextId) => {
              field.onChange(nextId);
            }}
          />
          <FormDescription className="text-xs text-slate-500">
            Upload a JPG or PNG bank logo or scannable transfer QR code.
          </FormDescription>
        </FormItem>
      )}
    />
  );
};

export default BankAccountImageField;
