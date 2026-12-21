import * as RadioGroupPrimitives from '@radix-ui/react-radio-group';
import { cn, focusRing } from '@repo/ui/lib/utils';
import React from 'react';

type Props = React.ComponentPropsWithoutRef<
  typeof RadioGroupPrimitives.Indicator
> & {
  ref?: React.Ref<React.ElementRef<typeof RadioGroupPrimitives.Indicator>>;
};

export const RadioCardIndicator: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  return (
    <div
      className={cn(
        'relative flex size-4 shrink-0 appearance-none items-center justify-center rounded-full border shadow-xs outline-hidden',
        'border-gray-300 dark:border-gray-800',
        'bg-white dark:bg-gray-950',
        'group-data-[state=checked]:border-0 group-data-[state=checked]:border-transparent group-data-[state=checked]:bg-primary-500',
        'group-data-disabled:border-gray-300 group-data-disabled:bg-gray-100 group-data-disabled:text-gray-400',
        'dark:group-data-disabled:border-gray-700 dark:group-data-disabled:bg-gray-800',
        focusRing,
        className,
      )}
    >
      <RadioGroupPrimitives.Indicator
        ref={ref}
        className={cn('flex items-center justify-center')}
        {...props}
      >
        <div
          className={cn(
            'size size-1.5 shrink-0 rounded-full',
            'bg-white',
            'group-data-disabled:bg-gray-400 dark:group-data-disabled:bg-gray-500',
          )}
        />
      </RadioGroupPrimitives.Indicator>
    </div>
  );
};

RadioCardIndicator.displayName = 'RadioCardIndicator';
