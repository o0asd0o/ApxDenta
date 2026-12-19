import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@repo/ui/components';
import type { ReactNode } from 'react';

type Props = {
  title: string;
  onClose: () => void;
  busy?: boolean;
  children: ReactNode;
  action?: ReactNode;
};
export function AccountSheet({
  title,
  onClose,
  busy,
  children,
  action,
}: Props) {
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <SheetContent
        aria-describedby={undefined}
        className="inset-y-0 w-full gap-0 border-0 bg-white text-[#233248] sm:inset-y-4 sm:right-4 sm:h-auto sm:max-w-[32rem] sm:rounded-[22px]"
      >
        <SheetHeader className="h-16 shrink-0 flex-row items-center justify-between border-b border-gray-100 px-6 pr-16">
          <SheetTitle
            className="text-lg font-bold text-inherit"
            aria-live="polite"
          >
            {title}
          </SheetTitle>
          {action}
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}
