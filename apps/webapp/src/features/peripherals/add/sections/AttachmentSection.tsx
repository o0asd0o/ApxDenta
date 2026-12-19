import { AssetUpload } from '@/components/inventory/AssetUpload';
import type { ComponentProps } from 'react';

export function AttachmentSection(props: ComponentProps<typeof AssetUpload>) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Attach a product photo, invoice or document in JPG, PNG or PDF format.
      </p>
      <AssetUpload {...props} document />
    </div>
  );
}
