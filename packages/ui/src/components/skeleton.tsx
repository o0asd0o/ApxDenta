import { cn } from '@repo/ui/lib/utils';
import type React from 'react';

type Props = React.ComponentProps<'div'>;

const Skeleton: React.FC<Props> = ({ className, ...props }) => {
  return (
    <div
      data-slot="skeleton"
      className={cn('bg-accent animate-pulse rounded-md', className)}
      {...props}
    />
  );
};

export { Skeleton };
