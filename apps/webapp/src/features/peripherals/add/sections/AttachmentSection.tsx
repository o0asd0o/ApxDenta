import type React from 'react';
import type { ComponentProps } from 'react';

import { AssetUpload } from '@/components/inventory/AssetUpload';

type Props = ComponentProps<typeof AssetUpload>;

export const AttachmentSection: React.FC<Props> = (props) => {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Attach a product photo, invoice or document in JPG, PNG or PDF format.
      </p>
      <AssetUpload {...props} document />
    </div>
  );
};

export default AttachmentSection;
