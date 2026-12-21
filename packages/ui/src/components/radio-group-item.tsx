import * as RadioGroupPrimitives from '@radix-ui/react-radio-group';
import { cn, focusRing } from '@repo/ui/lib/utils';
import React from 'react';

import { RadioGroupIndicator } from './radio-group-indicator';

type Props = React.ComponentPropsWithoutRef<
  typeof RadioGroupPrimitives.Item
> & {
  ref?: React.Ref<React.ElementRef<typeof RadioGroupPrimitives.Item>>;
};

export const RadioGroupItem: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  return (
    <RadioGroupPrimitives.Item
      ref={ref}
      className={cn(
        'group relative flex size-4 appearance-none items-center justify-center outline-hidden',
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          'flex size-4 shrink-0 items-center justify-center rounded-full border shadow-xs',
          'border-gray-300 dark:border-gray-800',
          'bg-white dark:bg-gray-950',
          'group-data-[state=checked]:border-0 group-data-[state=checked]:border-transparent group-data-[state=checked]:bg-primary-500',
          'group-data-disabled:border',
          'group-data-disabled:border-gray-300 group-data-disabled:bg-gray-100 group-data-disabled:text-gray-400',
          'dark:group-data-disabled:border-gray-700 dark:group-data-disabled:bg-gray-800',
          focusRing,
        )}
      >
        <RadioGroupIndicator />
      </div>
    </RadioGroupPrimitives.Item>
  );
};

RadioGroupItem.displayName = 'RadioGroupItem';
