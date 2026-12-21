import * as RadioGroupPrimitives from '@radix-ui/react-radio-group';
import { cn } from '@repo/ui/lib/utils';
import React from 'react';

type Props = React.ComponentPropsWithoutRef<
  typeof RadioGroupPrimitives.Root
> & {
  ref?: React.Ref<React.ComponentRef<typeof RadioGroupPrimitives.Root>>;
};

export const RadioCardGroup: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  return (
    <RadioGroupPrimitives.Root
      ref={ref}
      className={cn('grid gap-2', className)}
      tremor-id="tremor-raw"
      {...props}
    />
  );
};

RadioCardGroup.displayName = 'RadioCardGroup';
