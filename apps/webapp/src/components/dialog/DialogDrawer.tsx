import {
  Button,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@repo/ui/components';
import type React from 'react';
import type { FormEventHandler } from 'react';

import { cn } from '@/lib/utils';

import {
  DIALOG_DRAWER_CONTENT_CLASS,
  DIALOG_DRAWER_FOOTER_CLASS,
  DIALOG_DRAWER_HEADER_CLASS,
} from './dialog-drawer-styles';
import { useDialogDrawerClose } from './use-dialog-drawer-close';

type Props = {
  className?: string;
  contentClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
  children: React.ReactNode;
  title: React.ReactNode;
  headerAction?: React.ReactNode;
  actionText?: string;
  trigger?: React.ReactElement;
  disabledTooltip?: string;
  mobileIcon?: React.JSX.Element;
  footer?: React.ReactNode;
  open?: boolean;
  setOpen?: (open: boolean) => void;
  onCloseComplete?: () => void;
  busy?: boolean;
  rawBody?: boolean;
  noValidate?: boolean;
  onSubmit?: FormEventHandler<HTMLFormElement>;
};

const DialogDrawer: React.FC<Props> = ({
  open,
  setOpen,
  onCloseComplete,
  className,
  contentClassName,
  bodyClassName,
  footerClassName,
  actionText,
  trigger,
  disabledTooltip,
  mobileIcon,
  title,
  headerAction,
  children,
  footer,
  busy = false,
  rawBody = false,
  noValidate,
  onSubmit,
}) => {
  const { wasOpenRef, fireCloseComplete } = useDialogDrawerClose({
    open,
    onCloseComplete,
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && busy) return;
    setOpen?.(nextOpen);
  };

  const preventCloseWhenBusy = (event: Event) => {
    if (busy) {
      event.preventDefault();
    }
  };

  const innerContent = (
    <>
      <div
        className={cn(
          'grid min-h-0 flex-1 grid-cols-1 content-start gap-4 overflow-y-auto px-6 py-4',
          bodyClassName,
        )}
      >
        {children}
      </div>
      {!!footer && (
        <SheetFooter
          className={cn(DIALOG_DRAWER_FOOTER_CLASS, footerClassName)}
        >
          {footer}
        </SheetFooter>
      )}
    </>
  );

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      {disabledTooltip && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="primary"
              aria-disabled="true"
              aria-label={actionText || 'Open'}
              className={cn(className, 'cursor-not-allowed opacity-50')}
            >
              <span className="hidden sm:inline">{actionText || 'Open'}</span>
              <span className="sm:hidden inline">{mobileIcon}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            align="center"
            className="bg-red-500 text-shadow-gray-800 [&>span>svg]:bg-red-500 [&>span>svg]:fill-red-500"
          >
            {disabledTooltip}
          </TooltipContent>
        </Tooltip>
      )}
      {!disabledTooltip && typeof actionText !== 'undefined' && (
        <SheetTrigger asChild>
          <Button variant="primary" className={className}>
            <span className="hidden sm:inline">{actionText || 'Open'}</span>
            <span className="sm:hidden inline">{mobileIcon}</span>
          </Button>
        </SheetTrigger>
      )}
      <SheetContent
        aria-describedby={undefined}
        onEscapeKeyDown={preventCloseWhenBusy}
        onPointerDownOutside={preventCloseWhenBusy}
        onAnimationEnd={(event) => {
          if (
            !open &&
            wasOpenRef.current &&
            event.target === event.currentTarget
          ) {
            fireCloseComplete();
          }
        }}
        className={cn(DIALOG_DRAWER_CONTENT_CLASS, contentClassName)}
      >
        <SheetHeader className={DIALOG_DRAWER_HEADER_CLASS}>
          <SheetTitle className="truncate text-lg" aria-live="polite">
            {title}
          </SheetTitle>
          {headerAction}
        </SheetHeader>
        {rawBody ? (
          <div className={cn('flex min-h-0 flex-1 flex-col', bodyClassName)}>
            {children}
          </div>
        ) : onSubmit ? (
          <form
            noValidate={noValidate}
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={onSubmit}
          >
            {innerContent}
          </form>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">{innerContent}</div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export { DialogDrawer };

export default DialogDrawer;
