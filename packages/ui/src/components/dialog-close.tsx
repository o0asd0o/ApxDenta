'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';

type Props = React.ComponentProps<typeof DialogPrimitive.Close>;

export const DialogClose: React.FC<Props> = (props) => {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
};
