import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<'div'>;

export const Card: React.FC<Props> = ({ className, ...props }) => {
  return (
    <div
      data-slot="card"
      className={cn(
        'bg-white text-card-foreground flex flex-col gap-6 rounded-xl border py-6',
        className,
      )}
      {...props}
    />
  );
};
