import { type Button, buttonVariants } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = {
  isActive?: boolean;
} & React.ComponentProps<typeof Button> &
  React.ComponentProps<'a'>;

export const PaginationLink: React.FC<Props> = ({
  className,
  isActive,
  ...props
}) => {
  return (
    <button
      aria-current={isActive ? 'page' : undefined}
      data-slot="pagination-button"
      data-active={isActive}
      className={cn(
        'size-8',
        buttonVariants({ variant: isActive ? 'outline' : 'ghost' }),
        className,
      )}
      {...props}
    />
  );
};
