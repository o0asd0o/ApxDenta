'use client';

import * as PopoverPrimitives from '@radix-ui/react-popover';
import { RiCalendar2Fill } from '@remixicon/react';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';
import type { VariantProps } from 'tailwind-variants';

import { triggerStyles } from './date-picker-classes';

type Props = React.ComponentProps<'button'> &
  VariantProps<typeof triggerStyles> & {
    placeholder?: string;
    ref?: React.Ref<HTMLButtonElement>;
  };

export const TriggerButton: React.FC<Props> = ({
  className,
  children,
  placeholder,
  hasError,
  ref,
  ...props
}) => {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(triggerStyles({ hasError }), className)}
      {...props}
    >
      <RiCalendar2Fill className="size-5 shrink-0 text-gray-400 dark:text-gray-600" />
      <span className="flex-1 overflow-hidden text-left text-ellipsis whitespace-nowrap text-gray-900 dark:text-gray-50">
        {children ? (
          children
        ) : placeholder ? (
          <span className="text-gray-400 dark:text-gray-600">
            {placeholder}
          </span>
        ) : null}
      </span>
    </button>
  );
};

TriggerButton.displayName = 'DatePicker.TriggerButton';

export const Trigger: React.FC<Props> = (props) => {
  return (
    <PopoverPrimitives.Trigger asChild>
      <TriggerButton {...props} />
    </PopoverPrimitives.Trigger>
  );
};

Trigger.displayName = 'DatePicker.Trigger';
