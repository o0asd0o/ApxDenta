'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as React from 'react';

type Props = React.ComponentProps<typeof DialogPrimitive.Root>;

export const Dialog: React.FC<Props> = (props) => {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
};
