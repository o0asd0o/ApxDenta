import type { SalesInput } from '@repo/schemas';
import { Button } from '@repo/ui/components';
import { Download } from 'lucide-react';
import { useState } from 'react';
import type React from 'react';
import { toast } from 'sonner';

import { useTRPCClient } from '@/lib/trpc';

import { exportSales } from './__helpers';
import type { Sale } from './__types';

type Props = { filters: Omit<SalesInput, 'page' | 'perPage'>; count: number };

const ExportSales: React.FC<Props> = ({ filters, count }) => {
  const client = useTRPCClient();
  const [exporting, setExporting] = useState(false);

  const download = async () => {
    setExporting(true);

    try {
      const rows: Sale[] = [];

      for (let page = 1; page <= Math.ceil(count / 100); page++) {
        const batch = await client.billing.list.query({
          ...filters,
          page,
          perPage: 100,
        });

        rows.push(...batch.data);
      }

      exportSales(rows, filters.received);
    } catch {
      toast.error('Could not export sales.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <Button
      className="gap-2"
      variant="outline"
      disabled={!count || exporting}
      onClick={download}
    >
      <Download size={16} />
      {exporting ? 'Exporting…' : 'Export'}
    </Button>
  );
};

export default ExportSales;
