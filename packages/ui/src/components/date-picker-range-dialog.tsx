'use client';

import * as DialogPrimitives from '@radix-ui/react-dialog';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

import { Button } from './button';
import { PresetContainer } from './date-picker-preset-container';
import { TriggerButton } from './date-picker-trigger';
import type {
  DateRange,
  DateRangePreset,
  Translations,
} from './date-picker-types';
import { ModalCloseButton } from './modal-close-button';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerProps: React.ComponentProps<typeof TriggerButton>;
  displayRange: string | null;
  presets?: DateRangePreset[];
  range?: DateRange;
  onPresetSelect: (value: Date | DateRange) => void;
  translations?: Translations;
  onCancel: () => void;
  onApply: () => void;
  children: React.ReactNode;
};

export const RangeDatePickerDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  triggerProps,
  displayRange,
  presets,
  range,
  onPresetSelect,
  translations,
  onCancel,
  onApply,
  children,
}) => {
  const titleRef = React.useRef<HTMLHeadingElement>(null);

  return (
    <DialogPrimitives.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitives.Trigger asChild>
        <TriggerButton {...triggerProps}>{displayRange}</TriggerButton>
      </DialogPrimitives.Trigger>
      <DialogPrimitives.Portal>
        <DialogPrimitives.Overlay
          className={cn(
            'fixed inset-0 z-[52] bg-black/50',
            'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          )}
        />
        <DialogPrimitives.Content
          tremor-id="tremor-raw"
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            titleRef.current?.focus();
          }}
          className={cn(
            'pointer-events-auto fixed top-1/2 left-1/2 z-[53] -translate-x-1/2 -translate-y-1/2',
            'flex w-[min(calc(100vw-2rem),22rem)] max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-col overflow-hidden',
            'rounded-xl border border-gray-300 bg-white text-sm shadow-xl dark:border-gray-800 dark:bg-gray-950',
            'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 duration-150',
          )}
        >
          <div className="relative flex shrink-0 items-center border-b border-gray-200 px-4 py-3 pr-12 dark:border-gray-800">
            <DialogPrimitives.Title
              ref={titleRef}
              tabIndex={-1}
              className="text-sm font-semibold text-gray-900 outline-none dark:text-gray-50"
            >
              Select date range
            </DialogPrimitives.Title>
            <ModalCloseButton className="top-1.5 right-2" />
          </div>

          {presets && presets.length > 0 && (
            <div className="shrink-0 overflow-x-auto border-b border-gray-200 px-3 py-2.5 dark:border-gray-800">
              <PresetContainer
                currentValue={range}
                presets={presets}
                orientation="horizontal"
                onSelect={onPresetSelect}
              />
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {children}
          </div>

          <div className="shrink-0 border-t border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-950">
            <p className="text-xs text-gray-900 tabular-nums dark:text-gray-50">
              <span className="text-gray-700 dark:text-gray-300">
                {translations?.range ?? 'Range'}:
              </span>{' '}
              <span className="font-medium">{displayRange}</span>
            </p>
            <div className="mt-2.5 flex items-center gap-x-2">
              <Button
                variant="secondary"
                className="h-10 flex-1"
                type="button"
                onClick={onCancel}
              >
                {translations?.cancel ?? 'Cancel'}
              </Button>
              <Button
                variant="primary"
                className="h-10 flex-1"
                type="button"
                onClick={onApply}
              >
                {translations?.apply ?? 'Apply'}
              </Button>
            </div>
          </div>
        </DialogPrimitives.Content>
      </DialogPrimitives.Portal>
    </DialogPrimitives.Root>
  );
};
