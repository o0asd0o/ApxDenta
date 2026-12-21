import { FormField } from '@repo/ui/components';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import {
  type AssetFile,
  AssetUpload,
} from '@/components/inventory/AssetUpload';

import type { PeripheralProductFormValues } from '../form-schema';
import { PeripheralTags } from './PeripheralTags';

type Props = {
  form: UseFormReturn<PeripheralProductFormValues>;
  initial?: AssetFile | null;
  onFileChange: (id: string | null) => void;
  onUploading: (busy: boolean) => void;
  disabled?: boolean;
};

export const LeftColumnPanel: React.FC<Props> = ({
  form,
  initial,
  onFileChange,
  onUploading,
  disabled,
}) => {
  return (
    <aside className="flex min-w-0 flex-col gap-6">
      <AssetUpload
        initial={initial}
        onChange={onFileChange}
        disabled={disabled}
        onUploading={onUploading}
      />
      <FormField
        control={form.control}
        name="tags"
        render={({ field }) => (
          <PeripheralTags field={field} disabled={disabled} />
        )}
      />
    </aside>
  );
};

export default LeftColumnPanel;
