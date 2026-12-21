import { Slot } from '@radix-ui/react-slot';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'h4'> & { asChild?: boolean };

export const Title: React.FC<Props> = ({
  children,
  className,
  asChild,
  ...props
}) => {
  const Comp = asChild ? Slot : 'h4';

  return (
    <Comp
      date-component="stepper-step-title"
      className={cn('text-base font-medium', className)}
      {...props}
    >
      {children}
    </Comp>
  );
};
