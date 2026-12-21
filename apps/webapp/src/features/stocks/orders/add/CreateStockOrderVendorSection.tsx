import { Label } from '@repo/ui/components';
import { Building2 } from 'lucide-react';
import type React from 'react';

import { SelectField } from '@/components/SelectField';

type VendorOption = {
  id: string;
  name: string;
};

type VendorDetails = {
  address?: string | null;
  contactPerson?: string | null;
  contactNumber?: string | null;
  email?: string | null;
};

type Props = {
  vendorId: string;
  vendorOptions: VendorOption[];
  vendor?: VendorDetails | null;
  isError: boolean;
  showEmptyState: boolean;
  onVendorChange: (value: string) => void;
};

const CreateStockOrderVendorSection: React.FC<Props> = ({
  vendorId,
  vendorOptions,
  vendor,
  isError,
  showEmptyState,
  onVendorChange,
}) => {
  return (
    <section className="col-[1/-1] row-start-2 grid gap-4 rounded-lg border px-5 py-4 text-sm sm:grid-cols-[1fr_1fr_1.5fr] sm:divide-x [&>div]:min-w-0 [&>div]:space-y-1 [&>div]:break-words">
      <div className="space-y-1.5 sm:pr-4">
        <Label htmlFor="vendor" className="text-xs text-muted-foreground">
          Vendor
        </Label>
        <SelectField
          id="vendor"
          value={vendorId}
          onValueChange={onVendorChange}
          icon={<Building2 className="size-4 shrink-0 text-grayish-blue" />}
          placeholder="Select vendor"
          options={vendorOptions.map((v) => ({
            value: v.id,
            label: v.name,
          }))}
        />
        {isError && <p role="alert">Unable to load vendors.</p>}
        {showEmptyState && <p>No vendors available.</p>}
      </div>
      <div className="sm:pr-4">
        <p className="text-xs text-muted-foreground">Address</p>
        <p>{vendor?.address || '—'}</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Contact</p>
        <p>{vendor?.contactPerson || '—'}</p>
        <p className="text-xs">
          {[vendor?.contactNumber, vendor?.email].filter(Boolean).join(' · ')}
        </p>
      </div>
    </section>
  );
};

export default CreateStockOrderVendorSection;
