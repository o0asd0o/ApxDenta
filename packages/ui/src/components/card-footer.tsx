import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<'div'>;

export const CardFooter: React.FC<Props> = ({ className, ...props }) => {
  return (
    <div
      data-slot="card-footer"
      className={cn('flex items-center px-6 [.border-t]:pt-6', className)}
      {...props}
    />
  );
};
