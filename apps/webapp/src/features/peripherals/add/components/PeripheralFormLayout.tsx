import { useRouter } from '@tanstack/react-router';
import type React from 'react';

import { PageFormActions } from '@/components/PageFormActions';
import { cn } from '@/lib/utils';

export const peripheralFieldStyles =
  '[&_input]:rounded-md [&_input]:border-border [&_input]:text-sm [&_textarea]:rounded-md [&_textarea]:border-border [&_button[role=combobox]]:w-full [&_button[role=combobox]]:rounded-md [&_button[role=combobox]]:not-focus:border-border';

type Props = {
  title: string;
  onCancel?: () => void;
  isSubmitting: boolean;
  canSave?: boolean;
  left: React.ReactNode;
  right: React.ReactNode;
};

export const PeripheralFormLayout: React.FC<Props> = ({
  title,
  onCancel,
  isSubmitting,
  canSave = true,
  left,
  right,
}) => {
  const router = useRouter();

  return (
    <div className="mx-auto grid w-full max-w-[960px] grid-cols-[minmax(0,1fr)] gap-x-3 gap-y-8 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:grid-cols-[minmax(0,1fr)_auto] md:pb-2 [&_label]:text-xs [&_label]:font-medium [&_label]:text-foreground">
      <h1 className="col-start-1 row-start-1 min-w-0 break-words text-xl font-semibold tracking-tight md:self-center">
        {title}
      </h1>
      <div className="col-[1/-1] row-start-2 grid items-start gap-7 md:grid-cols-[10rem_minmax(0,1fr)] lg:gap-12">
        {left}
        <div
          className={cn(
            'min-w-0 rounded-lg border p-5 sm:p-6 [&_section_label]:block [&_section+section]:border-t [&_section+section]:pt-7',
            peripheralFieldStyles,
          )}
        >
          {right}
        </div>
      </div>
      <PageFormActions
        className="col-start-1 row-start-3 md:col-start-2 md:row-start-1"
        cancel={{
          onClick:
            onCancel ?? (() => void router.navigate({ to: '/peripherals' })),
          disabled: isSubmitting,
        }}
        submit={{
          disabled: !canSave,
          className: 'disabled:bg-gray-400',
          isLoading: isSubmitting,
          loadingText: 'Saving…',
        }}
      />
    </div>
  );
};

export default PeripheralFormLayout;
