import * as SelectPrimitives from '@radix-ui/react-select';
import * as React from 'react';

type Props = React.ComponentProps<typeof SelectPrimitives.Group>;

export const SelectGroup: React.FC<Props> = (props) => {
  return <SelectPrimitives.Group data-slot="select" {...props} />;
};
