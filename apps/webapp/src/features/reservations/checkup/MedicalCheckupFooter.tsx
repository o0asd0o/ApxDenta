import { Button, SheetFooter } from '@repo/ui/components';
import React from 'react';

import { DIALOG_DRAWER_FOOTER_CLASS } from '@/components/dialog/dialog-drawer-styles';

type Props = {
  draftStatus?: 'idle' | 'pending' | 'success' | 'error';
  error: string;
  busy: boolean;
  index: number;
  page: number;
  onCancel: () => void;
  onRetry: () => void;
  onPrevious: () => void;
  onNext: () => void;
};

const MedicalCheckupFooter: React.FC<Props> = ({
  draftStatus,
  error,
  busy,
  index,
  page,
  onCancel,
  onRetry,
  onPrevious,
  onNext,
}) => {
  return (
    <SheetFooter
      className={`${DIALOG_DRAWER_FOOTER_CLASS} flex-wrap max-sm:px-4 sm:px-5 shadow-[0_-4px_12px_rgb(0_0_0/0.04)]`}
    >
      {draftStatus === 'error' && (
        <div
          role="alert"
          className="flex w-full items-center justify-between text-sm text-red-600"
        >
          Draft not saved.
          <button
            type="button"
            className="underline"
            disabled={busy}
            onClick={onRetry}
          >
            Retry
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="w-full text-sm text-red-600">
          {error}
        </p>
      )}
      <Button
        type="button"
        variant="ghost"
        className="flex-1 px-1"
        disabled={busy}
        onClick={onCancel}
      >
        Cancel
      </Button>
      {index > 0 && (
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          className="flex-1 px-2 border-primary-300 text-primary-700"
          onClick={onPrevious}
        >
          Previous
        </Button>
      )}
      <Button
        type="button"
        className="flex-1 px-2"
        variant="primary"
        disabled={busy}
        isLoading={busy}
        onClick={onNext}
      >
        {page === 5 ? 'Done' : 'Next'}
      </Button>
    </SheetFooter>
  );
};

export { MedicalCheckupFooter };

export default MedicalCheckupFooter;
