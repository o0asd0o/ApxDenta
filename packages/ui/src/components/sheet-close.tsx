import * as SheetPrimitive from '@radix-ui/react-dialog';
import type * as React from 'react';

type Props = React.ComponentProps<typeof SheetPrimitive.Close>;

export const SheetClose: React.FC<Props> = (props) => {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
};
