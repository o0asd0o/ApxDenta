import * as RadioGroupPrimitives from '@radix-ui/react-radio-group';
import { cn } from '@repo/ui/lib/utils';
import React from 'react';

type Props = React.ComponentPropsWithoutRef<
  typeof RadioGroupPrimitives.Indicator
> & {
  ref?: React.Ref<React.ElementRef<typeof RadioGroupPrimitives.Indicator>>;
};

export const RadioGroupIndicator: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  return (
    <RadioGroupPrimitives.Indicator
      ref={ref}
      className={cn('flex items-center justify-center', className)}
      {...props}
    >
      <div
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          'bg-white',
          'group-data-disabled:bg-gray-400 dark:group-data-disabled:bg-gray-500',
        )}
      />
    </RadioGroupPrimitives.Indicator>
  );
};

RadioGroupIndicator.displayName = 'RadioGroupIndicator';
