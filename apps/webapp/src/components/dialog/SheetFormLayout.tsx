import { cn } from '@/lib/utils';
import { SheetFooter } from '@repo/ui/components';
import type { FormEventHandler, ReactNode } from 'react';
import {
  SheetFormActions,
  type SheetFormActionsProps,
} from './SheetFormActions';
import { DIALOG_DRAWER_FOOTER_CLASS } from './dialog-drawer-styles';

type BaseProps = {
  onSubmit: FormEventHandler<HTMLFormElement>;
  busy?: boolean;
  noValidate?: boolean;
  className?: string;
  bodyClassName?: string;
  footerClassName?: string;
  children: ReactNode;
};

type CustomFooterProps = BaseProps & {
  footer: ReactNode;
  submitLabel?: never;
};

type DefaultFooterProps = BaseProps &
  SheetFormActionsProps & {
    footer?: never;
  };

type Props = CustomFooterProps | DefaultFooterProps;

export function SheetFormLayout({
  onSubmit,
  busy = false,
  noValidate = true,
  className,
  bodyClassName,
  footerClassName,
  children,
  ...rest
}: Props) {
  const footerContent =
    'footer' in rest && rest.footer !== undefined ? (
      rest.footer
    ) : 'submitLabel' in rest && rest.submitLabel !== undefined ? (
      <SheetFormActions {...rest} busy={busy} />
    ) : null;

  return (
    <form
      noValidate={noValidate}
      className={cn('flex min-h-0 flex-1 flex-col', className)}
      onSubmit={onSubmit}
    >
      <fieldset
        disabled={busy}
        className={cn(
          'min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5',
          bodyClassName,
        )}
      >
        {children}
      </fieldset>
      {footerContent && (
        <SheetFooter
          className={cn(DIALOG_DRAWER_FOOTER_CLASS, footerClassName)}
        >
          {footerContent}
        </SheetFooter>
      )}
    </form>
  );
}
