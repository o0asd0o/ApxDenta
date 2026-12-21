import { Button, SheetClose } from '@repo/ui/components';
import type React from 'react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type SheetFormActionsProps = {
  submitLabel: ReactNode;
  cancelLabel?: ReactNode;
  onCancel?: () => void;
  hideCancel?: boolean;
  busy?: boolean;
  loadingText?: string;
  submitDisabled?: boolean;
  submitType?: 'submit' | 'button';
  onSubmitClick?: () => void;
  cancelClassName?: string;
  submitClassName?: string;
};

type Props = SheetFormActionsProps;

export const SheetFormActions: React.FC<Props> = ({
  submitLabel,
  cancelLabel = 'Cancel',
  onCancel,
  hideCancel = false,
  busy = false,
  loadingText,
  submitDisabled = false,
  submitType = 'submit',
  onSubmitClick,
  cancelClassName,
  submitClassName,
}: Props) => {
  const cancelButton = (
    <Button
      type="button"
      variant="ghost"
      disabled={busy}
      onClick={onCancel}
      className={cn('min-w-[120px] cursor-pointer', cancelClassName)}
    >
      {cancelLabel}
    </Button>
  );

  return (
    <>
      {!hideCancel &&
        (onCancel ? (
          cancelButton
        ) : (
          <SheetClose asChild>{cancelButton}</SheetClose>
        ))}
      <Button
        type={submitType}
        variant="primary"
        disabled={busy || submitDisabled}
        isLoading={busy}
        loadingText={loadingText}
        onClick={onSubmitClick}
        className={cn('min-w-[120px] cursor-pointer', submitClassName)}
      >
        {submitLabel}
      </Button>
    </>
  );
};

export default SheetFormActions;
