import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import type { BankAccountPaymentMethod } from '../__types';

type Props = {
  account: BankAccountPaymentMethod;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function DeleteBankAccountDialog({
  account,
  busy,
  onConfirm,
  onClose,
}: Props) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete bank account</DialogTitle>
          <DialogDescription>
            Remove{' '}
            <span className="font-semibold text-[#233248]">
              {account.bankName}
            </span>{' '}
            ({account.accountNumber}) from your clinic&apos;s payment methods?
            This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onClose}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            isLoading={busy}
            disabled={busy}
            onClick={onConfirm}
            className="cursor-pointer"
          >
            Delete bank account
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
