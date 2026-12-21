import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<'div'>;

export const CardTitle: React.FC<Props> = ({ className, ...props }) => {
  return (
    <div
      data-slot="card-title"
      className={cn('leading-none font-medium', className)}
      {...props}
    />
  );
};
