import { Copy } from 'lucide-react';
import type React from 'react';
import { toast } from 'sonner';

type Props = { id: string };

const ReservationId: React.FC<Props> = ({ id }) => {
  const label = '#' + id.slice(0, 8).toUpperCase();

  async function copy() {
    try {
      await navigator.clipboard.writeText(label);
      toast.success('Reservation ID copied');
    } catch {
      toast.error(
        'Could not copy. Select the reservation ID to copy it manually.',
      );
    }
  }

  return (
    <span className="inline-flex items-center gap-1 align-middle whitespace-nowrap">
      <span className="select-all" title={id}>
        {label}
      </span>
      <button
        type="button"
        aria-label="Copy reservation ID"
        title="Copy reservation ID"
        onClick={copy}
        className="grid size-8 cursor-pointer place-items-center rounded-lg bg-indigo-50 text-primary hover:bg-indigo-50 hover:text-primary"
      >
        <Copy size={16} />
      </button>
    </span>
  );
};

export default ReservationId;
