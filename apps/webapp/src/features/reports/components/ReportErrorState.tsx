import { Button } from '@repo/ui/components';
import { AlertCircle } from 'lucide-react';
import type React from 'react';

type Props = {
  message: string;
  onRetry: () => void;
};

const ReportErrorState: React.FC<Props> = ({ message, onRetry }) => {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-[#FFF1F2] px-4 py-3.5 text-sm text-[#BE123C]"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="min-h-11 sm:min-h-8 bg-white text-slate-900 border-rose-200 hover:bg-rose-50"
        onClick={onRetry}
      >
        Retry
      </Button>
    </div>
  );
};

export default ReportErrorState;
