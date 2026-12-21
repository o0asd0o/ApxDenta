'use client';

import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as React from 'react';

type Props = React.ComponentProps<typeof PopoverPrimitive.Trigger>;

export const PopoverTrigger: React.FC<Props> = (props) => {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
};
