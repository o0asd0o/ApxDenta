import * as SelectPrimitives from '@radix-ui/react-select';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentPropsWithoutRef<typeof SelectPrimitives.Label> & {
  ref?: React.Ref<React.ElementRef<typeof SelectPrimitives.Label>>;
};

export const SelectGroupLabel: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  return (
    <SelectPrimitives.Label
      ref={ref}
      className={cn(
        'px-3 py-2 text-xs font-medium tracking-wide',
        'text-gray-500 dark:text-gray-500',
        className,
      )}
      {...props}
    />
  );
};

SelectGroupLabel.displayName = 'SelectGroupLabel';
