import * as SelectPrimitives from '@radix-ui/react-select';
import { RiArrowDownSLine } from '@remixicon/react';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentPropsWithoutRef<
  typeof SelectPrimitives.ScrollDownButton
> & {
  ref?: React.Ref<React.ElementRef<typeof SelectPrimitives.ScrollDownButton>>;
};

export const SelectScrollDownButton: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  return (
    <SelectPrimitives.ScrollDownButton
      ref={ref}
      className={cn(
        'flex cursor-default items-center justify-center py-1',
        className,
      )}
      {...props}
    >
      <RiArrowDownSLine className="size-3 shrink-0" aria-hidden="true" />
    </SelectPrimitives.ScrollDownButton>
  );
};

SelectScrollDownButton.displayName =
  SelectPrimitives.ScrollDownButton.displayName;
