import * as SelectPrimitives from '@radix-ui/react-select';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentPropsWithoutRef<
  typeof SelectPrimitives.Separator
> & {
  ref?: React.Ref<React.ElementRef<typeof SelectPrimitives.Separator>>;
};

export const SelectSeparator: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  return (
    <SelectPrimitives.Separator
      ref={ref}
      className={cn(
        '-mx-1 my-1 h-px',
        'bg-gray-300 dark:bg-gray-700',
        className,
      )}
      {...props}
    />
  );
};

SelectSeparator.displayName = 'SelectSeparator';
