'use client';

import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as React from 'react';

type Props = React.ComponentProps<typeof PopoverPrimitive.Root>;

export const Popover: React.FC<Props> = (props) => {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
};
