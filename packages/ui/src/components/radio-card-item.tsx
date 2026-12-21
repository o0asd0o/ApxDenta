import * as RadioGroupPrimitives from '@radix-ui/react-radio-group';
import { cn, focusInput } from '@repo/ui/lib/utils';
import React from 'react';

type Props = React.ComponentPropsWithoutRef<
  typeof RadioGroupPrimitives.Item
> & {
  ref?: React.Ref<React.ElementRef<typeof RadioGroupPrimitives.Item>>;
};

export const RadioCardItem: React.FC<Props> = ({
  className,
  children,
  ref,
  ...props
}) => {
  return (
    <RadioGroupPrimitives.Item
      ref={ref}
      className={cn(
        'group relative w-full rounded-md border p-2 text-left shadow-xs transition focus:outline-hidden',
        'bg-white dark:bg-gray-950',
        'border-gray-300 dark:border-gray-800',
        'data-[state=checked]:border-primary-500',
        'dark:data-[state=checked]:border-primary-500',
        'data-disabled:border-gray-100 dark:data-disabled:border-gray-800',
        'data-disabled:bg-gray-50 data-disabled:shadow-none dark:data-disabled:bg-gray-900',
        focusInput,
        className,
      )}
      {...props}
    >
      {children}
    </RadioGroupPrimitives.Item>
  );
};

RadioCardItem.displayName = 'RadioCardItem';
