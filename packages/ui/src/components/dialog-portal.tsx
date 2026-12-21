'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';

type Props = React.ComponentProps<typeof DialogPrimitive.Portal>;

export const DialogPortal: React.FC<Props> = (props) => {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
};
