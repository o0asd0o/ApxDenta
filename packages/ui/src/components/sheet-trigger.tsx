import * as SheetPrimitive from '@radix-ui/react-dialog';
import type * as React from 'react';

type Props = React.ComponentProps<typeof SheetPrimitive.Trigger>;

export const SheetTrigger: React.FC<Props> = (props) => {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
};
