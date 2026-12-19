import { cn } from '@/lib/utils';
import { Button } from '@repo/ui/components';
import { useRouter } from '@tanstack/react-router';
import type React from 'react';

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
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-8 py-2 [&_label]:text-xs [&_label]:font-medium [&_label]:text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="min-w-0 break-words text-xl font-semibold tracking-tight">
          {title}
        </h1>
        <div className="ml-auto flex gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={
              onCancel ?? (() => void router.navigate({ to: '/peripherals' }))
            }
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!canSave}
            className="min-w-24 disabled:bg-gray-400"
            isLoading={isSubmitting}
            loadingText="Saving…"
          >
            Save
          </Button>
        </div>
      </header>
      <div className="grid items-start gap-7 md:grid-cols-[10rem_minmax(0,1fr)] lg:gap-12">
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
    </div>
  );
};
