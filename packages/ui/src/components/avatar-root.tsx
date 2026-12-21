import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<typeof AvatarPrimitive.Root>;

export const Avatar: React.FC<Props> = ({ className, ...props }) => {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        'relative flex size-8 shrink-0 overflow-hidden rounded-full',
        className,
      )}
      {...props}
    />
  );
};
