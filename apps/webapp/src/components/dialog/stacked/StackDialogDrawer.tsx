import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
} from '@repo/ui/components';
import { useIsMobile } from '@repo/ui/hooks/use-mobile';
import React from 'react';

import { cn } from '@/lib/utils';

import {
  DIALOG_DRAWER_CONTENT_CLASS,
  DIALOG_DRAWER_FOOTER_CLASS,
  DIALOG_DRAWER_HEADER_CLASS,
} from '../dialog-drawer-styles';
import { getStackTranslation } from './__helpers';
import StackDialogDrawerTrigger from './StackDialogDrawerTrigger';
import { useCurrentIndex, useCurrentIndexAction } from './StackProvider';

type Props = {
  className?: string;
  stacks: {
    id: string;
    title: React.ReactNode;
    component: React.JSX.Element;
    rawBody?: boolean;
    contentClassName?: string;
    headerClassName?: string;
    returnFocusRef?: React.RefObject<HTMLElement | null>;
  }[];
  actionText?: React.ReactNode;
  disabledTooltip?: string;
  mobileIcon?: React.JSX.Element;
  footer?: React.JSX.Element;
  open?: boolean;
  busy?: boolean;
  dismissTopOnly?: boolean;

  setOpen?: (open: boolean) => void;
  onSubmit?: <T>(event: React.FormEvent<T>, currentIndex: number) => void;
};

export const StackDialogDrawer: React.FC<Props> = ({
  open,
  busy = false,
  dismissTopOnly = false,
  setOpen,
  className,
  actionText,
  disabledTooltip,
  mobileIcon,
  stacks,
  footer,
  onSubmit,
}) => {
  const currentIndex = useCurrentIndex();
  const setIndex = useCurrentIndexAction('set');
  const decrementIndex = useCurrentIndexAction('decrement');
  const Comp = onSubmit ? 'form' : 'div';

  const isMobile = useIsMobile();

  return (
    <Sheet
      open={open}
      onOpenChange={(open) => {
        if (!open && busy) return;

        if (!open && dismissTopOnly && currentIndex > 0)
          return decrementIndex();
        setOpen?.(open);

        if (!open) setIndex(0);
      }}
    >
      <StackDialogDrawerTrigger
        className={className}
        actionText={actionText}
        disabledTooltip={disabledTooltip}
        mobileIcon={mobileIcon}
      />
      <SheetPortal>
        <SheetOverlay />
      </SheetPortal>
      {stacks.map((stack, index) => {
        if (index > currentIndex) return null;

        const content = (
          <SheetContent
            side={index !== 0 ? 'none' : undefined}
            key={stack.id}
            aria-describedby={undefined}
            inert={dismissTopOnly && index < currentIndex}
            onCloseAutoFocus={(event) => {
              if (stack.returnFocusRef?.current) {
                event.preventDefault();
                stack.returnFocusRef.current.focus();
              }
            }}
            className={cn(
              DIALOG_DRAWER_CONTENT_CLASS,
              'transition-transform duration-200 ease-out motion-reduce:transition-none',
              stack.contentClassName,
              currentIndex !== 0 && 'translate-x-[var(--translation)]',
            )}
            overlay={false}
            style={getStackTranslation(currentIndex, index, isMobile)}
            {...(currentIndex === index &&
              index !== 0 && {
                onClose: () => {
                  if (!busy) decrementIndex();
                },
              })}
          >
            <SheetHeader
              className={cn(DIALOG_DRAWER_HEADER_CLASS, stack.headerClassName)}
            >
              <SheetTitle className="truncate text-lg">
                {stack.title}
              </SheetTitle>
            </SheetHeader>
            {stack.rawBody ? (
              stack.component
            ) : (
              <Comp
                className="flex min-h-0 flex-1 flex-col"
                // @ts-ignore
                onSubmit={(e) => onSubmit(e, currentIndex)}
              >
                <div
                  className={cn(
                    'grid min-h-0 flex-1 grid-cols-1 content-start gap-4 overflow-y-auto py-4',
                    !!footer && 'px-6',
                  )}
                >
                  {stack.component}
                </div>
                {!!footer && (
                  <SheetFooter className={DIALOG_DRAWER_FOOTER_CLASS}>
                    {footer}
                  </SheetFooter>
                )}
              </Comp>
            )}
          </SheetContent>
        );

        if (!dismissTopOnly || index === 0) return content;

        return (
          <Sheet
            key={stack.id}
            open={open}
            onOpenChange={(next) => {
              if (!next && !busy) decrementIndex();
            }}
          >
            <SheetPortal>
              <SheetOverlay className="bg-transparent" />
            </SheetPortal>
            {content}
          </Sheet>
        );
      })}
    </Sheet>
  );
};

export default StackDialogDrawer;
