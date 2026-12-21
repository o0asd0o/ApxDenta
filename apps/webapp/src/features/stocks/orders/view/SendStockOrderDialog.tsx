import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import { FileText, Mail } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

type Props = {
  orderId: string;
  orderNumber: string;
  email: string;
  sentAt: Date | null;
  disabled: boolean;
  onSent: () => Promise<void>;
};

export const SendStockOrderDialog: React.FC<Props> = ({
  orderId,
  orderNumber,
  email,
  sentAt,
  disabled,
  onSent,
}) => {
  const trpc = useTRPC();
  const [open, setOpen] = useState(false);

  const send = useMutation(
    trpc.stocks.sendStockOrder.mutationOptions({
      retry: false,
      onSuccess: async () => {
        toast.success('Order email sent with PDF attached.');
        await onSent();
        setOpen(false);
      },
    }),
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (send.isPending) return;
        send.reset();
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2 px-5" disabled={disabled}>
          <Mail className="size-4" />
          {sentAt ? 'Resend Email' : 'Send Email'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="pr-7 text-left">
          <DialogTitle>
            {sentAt ? 'Resend stock order?' : 'Send stock order?'}
          </DialogTitle>
          <DialogDescription className="leading-5">
            {sentAt
              ? 'This order was already sent. Send another copy to '
              : 'Send this order to '}
            <strong className="break-all font-medium text-foreground">
              {email}
            </strong>
            ?
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-w-0 items-center gap-2.5 rounded-md border px-3 py-3 text-sm">
          <FileText className="size-4 shrink-0 text-primary" aria-hidden />
          <span className="break-all">{orderNumber}.pdf</span>
        </div>
        {send.error && (
          <p role="alert" className="text-sm text-destructive">
            {send.error.message}
          </p>
        )}
        <DialogFooter className="mt-1">
          <DialogClose asChild>
            <Button variant="ghost" disabled={send.isPending}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            isLoading={send.isPending}
            loadingText="Sending…"
            disabled={disabled}
            onClick={() =>
              send.mutate({
                id: orderId,
                expectedEmail: email,
                expectedSentAt: sentAt ? new Date(sentAt).toISOString() : null,
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              })
            }
          >
            {sentAt ? 'Send again' : 'Send email'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SendStockOrderDialog;
