import * as SelectPrimitives from '@radix-ui/react-select';
import { RiArrowUpSLine } from '@remixicon/react';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentPropsWithoutRef<
  typeof SelectPrimitives.ScrollUpButton
> & {
  ref?: React.Ref<React.ElementRef<typeof SelectPrimitives.ScrollUpButton>>;
};

export const SelectScrollUpButton: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  return (
    <SelectPrimitives.ScrollUpButton
      ref={ref}
      className={cn(
        'flex cursor-default items-center justify-center py-1',
        className,
      )}
      {...props}
    >
      <RiArrowUpSLine className="size-3 shrink-0" aria-hidden="true" />
    </SelectPrimitives.ScrollUpButton>
  );
};

SelectScrollUpButton.displayName = SelectPrimitives.ScrollUpButton.displayName;
