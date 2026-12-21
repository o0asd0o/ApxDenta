import { Slot } from '@radix-ui/react-slot';
import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<'a'> & {
  asChild?: boolean;
};

export const BreadcrumbLink: React.FC<Props> = ({
  asChild,
  className,
  ...props
}) => {
  const Comp = asChild ? Slot : 'a';

  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn('hover:text-foreground transition-colors', className)}
      {...props}
    />
  );
};
