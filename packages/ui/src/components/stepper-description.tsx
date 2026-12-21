import { Slot } from '@radix-ui/react-slot';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'p'> & { asChild?: boolean };

export const Description: React.FC<Props> = ({
  children,
  className,
  asChild,
  ...props
}) => {
  const Comp = asChild ? Slot : 'p';

  return (
    <Comp
      date-component="stepper-step-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    >
      {children}
    </Comp>
  );
};
