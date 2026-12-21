'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';

type Props = React.ComponentProps<typeof DialogPrimitive.Trigger>;

export const DialogTrigger: React.FC<Props> = (props) => {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
};
