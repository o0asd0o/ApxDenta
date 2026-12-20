import * as DialogPrimitive from '@radix-ui/react-dialog';
import { XIcon } from 'lucide-react';

import { cn } from '@repo/ui/lib/utils';

export function ModalCloseButton({
  className,
  onClose,
}: {
  className: string;
  onClose?: () => void;
}) {
  return (
    <DialogPrimitive.Close
      className={cn(
        'absolute grid size-9 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-gray-500 opacity-70 transition-colors hover:bg-gray-100 hover:opacity-100 focus:outline-0 focus-visible:text-gray-900 focus-visible:opacity-100 disabled:pointer-events-none',
        className,
      )}
      onClick={
        onClose &&
        ((event) => {
          // A nested sheet steps back instead of dismissing the entire dialog.
          event.preventDefault();
          event.stopPropagation();
          onClose();
        })
      }
    >
      <XIcon className="pointer-events-none size-6" />
      <span className="sr-only">Close</span>
    </DialogPrimitive.Close>
  );
}
