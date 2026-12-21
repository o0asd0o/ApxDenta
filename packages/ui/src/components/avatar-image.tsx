import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<typeof AvatarPrimitive.Image>;

export const AvatarImage: React.FC<Props> = ({ className, ...props }) => {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn('aspect-square size-full object-cover', className)}
      {...props}
    />
  );
};
