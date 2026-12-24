import { Button } from '@repo/ui/components';
import type React from 'react';

type Props = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

const ReportEmptyState: React.FC<Props> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50/60 px-4 py-8 text-center">
      <p className="text-sm font-medium text-slate-800">{title}</p>
      <p className="mt-1 max-w-md text-xs text-slate-600">{description}</p>
      {actionLabel && onAction && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3 min-h-11 sm:min-h-8 bg-white"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default ReportEmptyState;
