import { Button } from '@repo/ui/components';
import { Download, Printer } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import type { Bill } from './__types';
import { documentFor } from './document';

type Props = { bill: Bill };

const BillDocumentActions: React.FC<Props> = ({ bill }) => {
  const [downloading, setDownloading] = useState(false);
  const paid = bill.status === 'PAID';

  const download = async () => {
    setDownloading(true);

    try {
      await documentFor(bill, 'download');
    } catch {
      toast.error('Unable to download the PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 max-sm:grid max-sm:grid-cols-2 max-[360px]:grid-cols-1">
      <Button
        variant="outline"
        className="gap-2"
        onClick={() => documentFor(bill, 'print')}
      >
        <Printer size={16} />
        Print {paid ? 'receipt' : 'bill'}
      </Button>
      <Button
        variant="outline"
        className="gap-2"
        title="Download PDF"
        isLoading={downloading}
        loadingText="Preparing PDF…"
        onClick={download}
      >
        <Download size={16} />
        Download
      </Button>
    </div>
  );
};

export default BillDocumentActions;
